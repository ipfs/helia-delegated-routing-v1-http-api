import { InvalidParametersError, NotFoundError, setMaxListeners } from '@libp2p/interface'
import { peerIdFromPrivateKey } from '@libp2p/peer-id'
import { Queue } from '@libp2p/utils'
import { multiaddr } from '@multiformats/multiaddr'
import { anySignal } from 'any-signal'
import toIt from 'browser-readablestream-to-it'
import { parse as ndjson } from 'it-ndjson'
import { base58btc } from 'multiformats/bases/base58'
import { CID } from 'multiformats/cid'
import * as Digest from 'multiformats/hashes/digest'
import { raceSignal } from 'race-signal'
import { withArrayBuffer } from 'uint8arrays/with-array-buffer'
import { CODE_LIBP2P_KEY } from './constants.ts'
import { BadResponseError, InvalidRequestError } from './errors.ts'
import { PROVIDE_ADVISORY_TTL_MS, PROVIDE_BATCH_SIZE, addrsForProviderRecord, signedProvidersBody } from './provider-record.ts'
import type { DelegatedRoutingV1HttpApiClient as DelegatedRoutingV1HttpApiClientInterface, DelegatedRoutingV1HttpApiClientInit, GetProvidersOptions, GetPeersOptions, GetIPNSOptions, PeerRecord, DelegatedRoutingV1HttpApiClientComponents, GetClosestPeersOptions } from './index.ts'
import type { AbortOptions, Logger, PrivateKey } from '@libp2p/interface'
import type { Multiaddr } from '@multiformats/multiaddr'
import type { MultihashDigest } from 'multiformats/cid'

const defaultValues = {
  concurrentRequests: 4,
  timeout: 30e3,
  cacheTTL: 5 * 60 * 1000, // 5 minutes default as per https://specs.ipfs.tech/routing/http-routing-v1/#response-headers
  cacheName: 'delegated-routing-v1-cache'
}

export class DelegatedRoutingV1HttpApiClient implements DelegatedRoutingV1HttpApiClientInterface {
  public readonly url: URL
  private started: boolean
  private readonly httpQueue: Queue
  private readonly shutDownController: AbortController
  private readonly timeout: number
  private readonly filterAddrs?: string[]
  private readonly filterProtocols?: string[]
  private readonly inFlightRequests: Map<string, Promise<Response>>
  private readonly cacheName: string
  private cache?: Cache
  private readonly cacheTTL: number
  private log: Logger
  private readonly components: DelegatedRoutingV1HttpApiClientComponents

  /**
   * Create a new DelegatedContentRouting instance
   */
  constructor (components: DelegatedRoutingV1HttpApiClientComponents, init: DelegatedRoutingV1HttpApiClientInit & { url: string | URL }) {
    this.log = components.logger.forComponent('helia:delegated-routing-v1-http-api-client')
    this.components = components
    this.started = false
    this.shutDownController = new AbortController()
    setMaxListeners(Infinity, this.shutDownController.signal)
    this.httpQueue = new Queue({
      concurrency: init.concurrentRequests ?? defaultValues.concurrentRequests
    })
    this.inFlightRequests = new Map() // Tracks in-flight requests to avoid duplicate requests
    this.url = init.url instanceof URL ? init.url : new URL(init.url)
    this.timeout = init.timeout ?? defaultValues.timeout
    this.filterAddrs = init.filterAddrs
    this.filterProtocols = init.filterProtocols

    this.cacheName = init.cacheName ?? defaultValues.cacheName
    this.cacheTTL = init.cacheTTL ?? defaultValues.cacheTTL
  }

  isStarted (): boolean {
    return this.started
  }

  async start (): Promise<void> {
    if (this.started) {
      return
    }

    this.started = true

    if (this.cacheTTL > 0) {
      this.cache = await globalThis.caches?.open(this.cacheName)

      if (this.cache != null) {
        this.log('cache enabled with ttl %d', this.cacheTTL)
      }
    }
  }

  async stop (): Promise<void> {
    this.httpQueue.clear()
    this.shutDownController.abort()

    // Clear the cache when stopping
    await globalThis.caches?.delete(this.cacheName)

    this.started = false
  }

  async * getProviders (cid: CID, options: GetProvidersOptions = {}): AsyncGenerator<PeerRecord> {
    this.log('getProviders starts: %c', cid)

    const timeoutSignal = AbortSignal.timeout(this.timeout)
    const signal = anySignal([this.shutDownController.signal, timeoutSignal, options.signal])
    setMaxListeners(Infinity, timeoutSignal, signal)
    const onStart = Promise.withResolvers<void>()
    const onFinish = Promise.withResolvers<void>()
    let found = 0

    void this.httpQueue.add(async () => {
      onStart.resolve()
      return onFinish.promise
    })

    try {
      await raceSignal(onStart.promise, signal)

      // https://specs.ipfs.tech/routing/http-routing-v1/
      const url = new URL(`${this.url}routing/v1/providers/${cid}`)
      this.#addFilterParams(url, options.filterAddrs, options.filterProtocols)

      const res = await this.#makeRequest(url.toString(), {
        headers: {
          accept: 'application/x-ndjson, application/json;q=0.8'
        },
        signal
      })

      if (!res.ok) {
        // Per IPIP-0513: Handle 404 as empty results (not an error)
        // Old servers return 404, new servers return 200 with empty array
        // Both should result in an empty iterator, not an error
        if (res.status === 404) {
          // Return empty iterator
          return
        }

        if (res.status === 422) {
        // https://specs.ipfs.tech/routing/http-routing-v1/#response-status-codes
        // 422 (Unprocessable Entity): request does not conform to schema or semantic constraints
          throw new InvalidRequestError('Request does not conform to schema or semantic constraints')
        }

        throw new BadResponseError(`Unexpected status code: ${res.status}`)
      }

      const contentType = res.headers.get('Content-Type')

      if (contentType == null) {
        throw new BadResponseError('No Content-Type header received')
      }

      if (res.body == null) {
        if (contentType !== 'application/x-ndjson') {
          throw new BadResponseError('Routing response had no body')
        }

        // cached ndjson responses have no body property if the gateway returned
        // no results
        return
      }

      if (contentType.startsWith('application/json')) {
        const body = await raceSignal(res.json(), signal)
        // Handle null/undefined Providers from servers (both old and new may return empty arrays)
        const providers = body.Providers ?? []

        for (const provider of providers) {
          const record = this.#conformToPeerSchema(provider)
          if (record != null) {
            found++
            yield record
          }
        }
      } else if (contentType.includes('application/x-ndjson')) {
        for await (const provider of ndjson(toIt(res.body))) {
          signal.throwIfAborted()

          const record = this.#conformToPeerSchema(provider)
          if (record != null) {
            found++
            yield record
          }
        }
      } else {
        throw new BadResponseError(`Unsupported Content-Type: ${contentType}`)
      }
    } finally {
      signal.clear()
      onFinish.resolve()
      this.log('getProviders finished found %d providers for %c', found, cid)
    }
  }

  async * getPeers (cid: CID, options: GetPeersOptions = {}): AsyncGenerator<PeerRecord> {
    this.log('getPeers starts: %c', cid)

    const timeoutSignal = AbortSignal.timeout(this.timeout)
    const signal = anySignal([this.shutDownController.signal, timeoutSignal, options.signal])
    setMaxListeners(Infinity, timeoutSignal, signal)
    const onStart = Promise.withResolvers<void>()
    const onFinish = Promise.withResolvers<void>()

    void this.httpQueue.add(async () => {
      onStart.resolve()
      return onFinish.promise
    })

    try {
      await raceSignal(onStart.promise, signal)

      // https://specs.ipfs.tech/routing/http-routing-v1/
      const url = new URL(`${this.url}routing/v1/peers/${cid}`)
      this.#addFilterParams(url, options.filterAddrs, options.filterProtocols)

      const res = await this.#makeRequest(url.toString(), {
        headers: {
          Accept: 'application/x-ndjson'
        },
        signal
      })

      // Per IPIP-0513: Handle 404 as empty results (not an error)
      // Old servers return 404, new servers return 200 with empty array
      // Both should result in an empty iterator, not an error
      if (res.status === 404) {
        return // Return empty iterator
      }

      if (res.status === 422) {
        // https://specs.ipfs.tech/routing/http-routing-v1/#response-status-codes
        // 422 (Unprocessable Entity): request does not conform to schema or semantic constraints
        throw new InvalidRequestError('Request does not conform to schema or semantic constraints')
      }

      if (res.body == null) {
        throw new BadResponseError('Routing response had no body')
      }

      const contentType = res.headers.get('Content-Type')
      if (contentType?.startsWith('application/json')) {
        const body = await raceSignal(res.json(), signal)
        // Handle null/undefined Peers from servers (both old and new may return empty arrays)
        const peers = body.Peers ?? []

        for (const peer of peers) {
          const record = this.#conformToPeerSchema(peer)
          if (record != null) {
            yield record
          }
        }
      } else {
        for await (const peer of ndjson(toIt(res.body))) {
          signal.throwIfAborted()

          const record = this.#conformToPeerSchema(peer)
          if (record != null) {
            yield record
          }
        }
      }
    } catch (err) {
      this.log.error('getPeers errored - %e', err)
    } finally {
      signal.clear()
      onFinish.resolve()
      this.log('getPeers finished: %c', cid)
    }
  }

  async * getClosestPeers (key: CID, options: GetClosestPeersOptions = {}): AsyncGenerator<PeerRecord> {
    let target: string

    if (CID.asCID(key) === key || key instanceof CID) {
      target = key.toV1().toString()
    } else {
      throw new InvalidParametersError('Key must be CID')
    }

    this.log('getClosestPeers starts: %s', target)

    const timeoutSignal = AbortSignal.timeout(this.timeout)
    const signal = anySignal([this.shutDownController.signal, timeoutSignal, options.signal])
    setMaxListeners(Infinity, timeoutSignal, signal)
    const onStart = Promise.withResolvers<void>()
    const onFinish = Promise.withResolvers<void>()

    void this.httpQueue.add(async () => {
      onStart.resolve()
      return onFinish.promise
    })

    try {
      await raceSignal(onStart.promise, signal)

      // https://specs.ipfs.tech/routing/http-routing-v1/
      const url = new URL(`${this.url}routing/v1/dht/closest/peers/${target}`)
      this.#addFilterParams(url, options.filterAddrs, options.filterProtocols)

      const res = await this.#makeRequest(url.toString(), {
        headers: {
          Accept: 'application/x-ndjson'
        },
        signal
      })

      // Per IPIP-0513: Handle 404 as empty results (not an error)
      // Old servers return 404, new servers return 200 with empty array
      // Both should result in an empty iterator, not an error
      if (res.status === 404) {
        return // Return empty iterator
      }

      if (res.status === 422) {
        // https://specs.ipfs.tech/routing/http-routing-v1/#response-status-codes
        // 422 (Unprocessable Entity): request does not conform to schema or semantic constraints
        throw new InvalidRequestError('Request does not conform to schema or semantic constraints')
      }

      if (res.body == null) {
        throw new BadResponseError('Routing response had no body')
      }

      const contentType = res.headers.get('Content-Type')
      if (contentType?.startsWith('application/json')) {
        const body = await raceSignal(res.json(), signal)
        // Handle null/undefined Peers from servers (both old and new may return empty arrays)
        const peers = body.Peers ?? []

        for (const peer of peers) {
          const record = this.#conformToPeerSchema(peer)
          if (record != null) {
            yield record
          }
        }
      } else {
        for await (const peer of ndjson(toIt(res.body))) {
          signal.throwIfAborted()

          const record = this.#conformToPeerSchema(peer)
          if (record != null) {
            yield record
          }
        }
      }
    } catch (err) {
      this.log.error('getClosestPeers errored - %e', err)
    } finally {
      signal.clear()
      onFinish.resolve()
      this.log('getClosestPeers finished: %s', target)
    }
  }

  async getIPNS (cid: CID, options: GetIPNSOptions = {}): Promise<Uint8Array<ArrayBuffer>> {
    this.log('getIPNS starts: %c', cid)

    const timeoutSignal = AbortSignal.timeout(this.timeout)
    const signal = anySignal([this.shutDownController.signal, timeoutSignal, options.signal])
    setMaxListeners(Infinity, timeoutSignal, signal)
    const onStart = Promise.withResolvers<void>()
    const onFinish = Promise.withResolvers<void>()

    void this.httpQueue.add(async () => {
      onStart.resolve()
      return onFinish.promise
    })

    // https://specs.ipfs.tech/routing/http-routing-v1/
    const resource = `${this.url}routing/v1/ipns/${cid}`

    try {
      await raceSignal(onStart.promise, signal)

      const res = await this.#makeRequest(resource, {
        headers: {
          Accept: 'application/vnd.ipfs.ipns-record'
        },
        signal
      })

      this.log('getIPNS GET %s %d', resource, res.status)

      // Per IPIP-0513: Handle 404 as "no record found" for backward compatibility
      // IPNS is different - we still throw NotFoundError for 404 (backward compat)
      // and also for 200 with non-IPNS content type (new behavior)
      if (res.status === 404) {
        throw new NotFoundError('No matching records found')
      }

      if (res.status === 422) {
        // https://specs.ipfs.tech/routing/http-routing-v1/#response-status-codes
        // 422 (Unprocessable Entity): request does not conform to schema or semantic constraints
        throw new InvalidRequestError('Request does not conform to schema or semantic constraints')
      }

      if (!res.ok) {
        throw new BadResponseError(`Unexpected status code: ${res.status}`)
      }

      // Per IPIP-0513: Only Content-Type: application/vnd.ipfs.ipns-record indicates a valid record
      // ANY other content type (or missing content-type) means no record found
      const contentType = res.headers.get('Content-Type')
      if (contentType == null || !contentType.includes('application/vnd.ipfs.ipns-record')) {
        throw new NotFoundError('No matching records found')
      }

      if (res.body == null) {
        throw new BadResponseError('GET ipns response had no body')
      }

      const buf = await raceSignal(res.arrayBuffer(), signal)

      return new Uint8Array(buf, 0, buf.byteLength)
    } catch (err: any) {
      this.log.error('getIPNS GET %s error - %e', resource, err)

      throw err
    } finally {
      signal.clear()
      onFinish.resolve()
      this.log('getIPNS finished: %c', cid)
    }
  }

  async putIPNS (libp2pKey: CID, record: Uint8Array, options: AbortOptions = {}): Promise<void> {
    this.log('putIPNS starts: %c', libp2pKey)

    const timeoutSignal = AbortSignal.timeout(this.timeout)
    const signal = anySignal([this.shutDownController.signal, timeoutSignal, options.signal])
    setMaxListeners(Infinity, timeoutSignal, signal)
    const onStart = Promise.withResolvers<void>()
    const onFinish = Promise.withResolvers<void>()

    void this.httpQueue.add(async () => {
      onStart.resolve()
      return onFinish.promise
    })

    // https://specs.ipfs.tech/routing/http-routing-v1/
    const resource = `${this.url}routing/v1/ipns/${libp2pKey}`

    try {
      await raceSignal(onStart.promise, signal)

      const res = await this.#makeRequest(resource, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/vnd.ipfs.ipns-record'
        },
        body: withArrayBuffer(record),
        signal
      })

      this.log('putIPNS PUT %s %d', resource, res.status)

      if (res.status !== 200) {
        throw new BadResponseError('PUT ipns response had status other than 200')
      }
    } catch (err: any) {
      this.log.error('putIPNS PUT %s error - %e', resource, err.stack)

      throw err
    } finally {
      signal.clear()
      onFinish.resolve()
      this.log('putIPNS finished: %c', libp2pKey)
    }
  }

  async putProviders (cids: CID[], options: AbortOptions = {}): Promise<void> {
    const keys = [...new Set(cids.map((cid) => cid.toString()))]

    if (keys.length === 0) {
      return
    }

    // read when sending and not when constructed: libp2p sets its components
    // after creating its services, and the node's addresses change
    const privateKey = this.#getPrivateKey()
    const peerId = peerIdFromPrivateKey(privateKey).toString()

    for (let i = 0; i < keys.length; i += PROVIDE_BATCH_SIZE) {
      // read for every request: the addresses can change while an earlier one is in flight
      const addrs = addrsForProviderRecord(this.components.addressManager?.getAddresses().map((ma) => ma.toString()) ?? [], peerId)
      const body = await signedProvidersBody({
        peerId,
        addrs,
        keys: keys.slice(i, i + PROVIDE_BATCH_SIZE),
        timestampMs: Date.now(),
        advisoryTtlMs: PROVIDE_ADVISORY_TTL_MS
      }, privateKey)

      await this.#putProvidersBody(body, options)
    }
  }

  #getPrivateKey (): PrivateKey {
    const privateKey = this.components.privateKey

    if (privateKey == null) {
      throw new InvalidParametersError('Provider records are signed with the node\'s private key, which is only available when the client is created as a libp2p service')
    }

    return privateKey
  }

  async #putProvidersBody (body: string, options: AbortOptions): Promise<void> {
    const timeoutSignal = AbortSignal.timeout(this.timeout)
    const signal = anySignal([this.shutDownController.signal, timeoutSignal, options.signal])
    setMaxListeners(Infinity, timeoutSignal, signal)
    const onStart = Promise.withResolvers<void>()
    const onFinish = Promise.withResolvers<void>()

    void this.httpQueue.add(async () => {
      onStart.resolve()
      return onFinish.promise
    })

    // https://specs.ipfs.tech/routing/http-routing-v1/
    const resource = `${this.url}routing/v1/providers/`

    try {
      await raceSignal(onStart.promise, signal)

      const init: RequestInit = {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body,
        signal
      }

      // not through #makeRequest: every record goes to the same URL with a
      // different body, so two of them in flight must not be merged into one
      this.log('outgoing request:')
      this.logRequest(resource, init)
      const res = await raceSignal(fetch(resource, init), signal)
      this.log('incoming response:')
      this.logResponse(res)
      this.log('putProviders PUT %s %d', resource, res.status)

      // drained so the connection can be reused; a body that cannot be read
      // only costs the error message its text, but an abort or timeout while
      // reading it still fails the call
      const text = await raceSignal(res.text(), signal).catch((err: unknown) => {
        if (signal.aborted) {
          throw err
        }

        return ''
      })

      if (!res.ok) {
        throw new BadResponseError(`PUT providers response had status ${res.status}: ${text.slice(0, 200)}`)
      }
    } catch (err: any) {
      this.log.error('putProviders PUT %s error - %e', resource, err.stack)

      throw err
    } finally {
      signal.clear()
      onFinish.resolve()
    }
  }

  #conformToPeerSchema (record: any): PeerRecord | undefined {
    try {
      const protocols: string[] = []
      const multiaddrs: Multiaddr[] = record.Addrs?.map(multiaddr) ?? []

      if (record.Protocols != null) {
        protocols.push(...record.Protocols)
      }

      if (record.Protocol != null) {
        protocols.push(record.Protocol)
        delete record.Protocol
      }

      return {
        ...record,
        Schema: 'peer',
        ID: CID.createV1(CODE_LIBP2P_KEY, parseMultihash(record.ID)),
        Addrs: multiaddrs,
        Protocols: protocols
      }
    } catch (err) {
      this.log.error('could not conform record to peer schema - %e', err)
    }
  }

  #addFilterParams (url: URL, filterAddrs?: string[], filterProtocols?: string[]): void {
    // IPIP-484 filtering. local options filter precedence over global filter
    if (filterAddrs != null || this.filterAddrs != null) {
      const adressFilter = filterAddrs?.join(',') ?? this.filterAddrs?.join(',') ?? ''
      if (adressFilter !== '') {
        url.searchParams.set('filter-addrs', adressFilter)
      }
    }
    if (filterProtocols != null || this.filterProtocols != null) {
      const protocolFilter = filterProtocols?.join(',') ?? this.filterProtocols?.join(',') ?? ''
      if (protocolFilter !== '') {
        url.searchParams.set('filter-protocols', protocolFilter)
      }
    }
  }

  /**
   * makeRequest has two features:
   * - Ensures only one concurrent request is made for the same URL
   * - Caches GET requests if the Cache API is available
   */
  async #makeRequest (url: string, options: RequestInit): Promise<Response> {
    const requestMethod = options.method ?? 'GET'
    const key = `${requestMethod}-${url}`

    // Only try to use cache for GET requests
    if (requestMethod === 'GET') {
      const cachedResponse = await raceSignal(this.cache?.match(url), options.signal)

      if (cachedResponse != null) {
        // Check if the cached response has expired
        const expires = parseInt(cachedResponse.headers.get('x-cache-expires') ?? '0', 10)
        if (expires > Date.now()) {
          this.log('returning cached response for %s', key)
          this.logResponse(cachedResponse)

          return cachedResponse
        } else {
          this.log('evicting cached response for %s', key)

          // Remove expired response from cache
          await raceSignal(this.cache?.delete(url), options.signal)
        }
      } else if (this.cache != null) {
        this.log('cache miss for %s', key)
      }
    }

    // Check if there's already an in-flight request for this URL
    const existingRequest = this.inFlightRequests.get(key)
    if (existingRequest != null) {
      const response = await raceSignal(existingRequest, options.signal)
      this.log('deduplicating outgoing request for %s', key)
      return response.clone()
    }

    this.log('outgoing request:')
    this.logRequest(url, options)

    // Create new request and track it
    const requestPromise = fetch(url, options).then(async response => {
      this.log('incoming response:')
      this.logResponse(response)

      // Only cache successful GET requests
      if (this.cache != null && response.ok && requestMethod === 'GET') {
        const expires = Date.now() + this.cacheTTL
        const headers = new Headers(response.headers)
        headers.set('x-cache-expires', expires.toString())

        // Create a new response with expiration header
        const cachedResponse = new Response(response.clone().body, {
          status: response.status,
          statusText: response.statusText,
          headers
        })

        await raceSignal(this.cache.put(url, cachedResponse), options.signal)
      }
      return response
    }).finally(() => {
      // Clean up the tracked request when it completes
      this.inFlightRequests.delete(key)
    })

    this.inFlightRequests.set(key, requestPromise)
    const response = await raceSignal(requestPromise, options.signal)
    return response
  }

  toString (): string {
    return `DefaultDelegatedRoutingV1HttpApiClient(${this.url})`
  }

  private logRequest (url: string, init: RequestInit): void {
    const headers = new Headers(init.headers)
    this.log('%s %s HTTP/1.1', init.method ?? 'GET', url)

    for (const [key, value] of headers.entries()) {
      this.log('%s: %s', key, value)
    }
  }

  private logResponse (response: Response): void {
    this.log('HTTP/1.1 %d %s', response.status, response.statusText)

    for (const [key, value] of response.headers.entries()) {
      this.log('%s: %s', key, value)
    }
  }
}

function parseMultihash (str: string): MultihashDigest {
  const buf = base58btc.baseDecode(str)

  return Digest.decode(buf)
}
