import { contentRoutingSymbol, NotFoundError, peerRoutingSymbol } from '@libp2p/interface'
import { peerIdFromCID } from '@libp2p/peer-id'
import first from 'it-first'
import map from 'it-map'
import { digest } from 'multiformats'
import { CID } from 'multiformats/cid'
import * as raw from 'multiformats/codecs/raw'
import * as Digest from 'multiformats/hashes/digest'
import { identity } from 'multiformats/hashes/identity'
import { raceSignal } from 'race-signal'
import { equals as uint8ArrayEquals } from 'uint8arrays/equals'
import { fromString as uint8ArrayFromString } from 'uint8arrays/from-string'
import { PROVIDE_BATCH_SIZE } from './provider-record.ts'
import type { DelegatedRoutingV1HttpApiClient, DelegatedRoutingV1HttpApiClientInit } from './index.ts'
import type { ContentRouting, PeerRouting, AbortOptions, PeerId, PeerInfo, Provider, Startable } from '@libp2p/interface'

const IPNS_PREFIX = uint8ArrayFromString('/ipns/')

function isIPNSKey (key: Uint8Array): boolean {
  return uint8ArrayEquals(key.subarray(0, IPNS_PREFIX.byteLength), IPNS_PREFIX)
}

interface QueuedProvide {
  cid: CID
  sent: PromiseWithResolvers<void>
}

/**
 * Wrapper class to convert [http-routing-v1 content events](https://specs.ipfs.tech/routing/http-routing-v1/#response-body) into returned values
 */
export class DelegatedRoutingV1HttpApiClientContentRouting implements ContentRouting, Startable {
  private readonly client: DelegatedRoutingV1HttpApiClient
  private readonly provideEnabled: boolean
  private provideQueue: QueuedProvide[]
  private provideFlushTimer?: ReturnType<typeof setTimeout>

  constructor (client: DelegatedRoutingV1HttpApiClient, init: Pick<DelegatedRoutingV1HttpApiClientInit, 'provide'> = {}) {
    this.client = client
    this.provideEnabled = init.provide ?? false
    this.provideQueue = []
  }

  get [contentRoutingSymbol] (): ContentRouting {
    return this
  }

  async start (): Promise<void> {
    await this.client.start()
  }

  async stop (): Promise<void> {
    clearTimeout(this.provideFlushTimer)
    this.provideFlushTimer = undefined
    const queued = this.provideQueue
    this.provideQueue = []
    queued.forEach((q) => { q.sent.reject(new Error('The router was stopped before the CID was announced')) })

    await this.client.stop()
  }

  async * findProviders (cid: CID, options: AbortOptions = {}): AsyncIterable<Provider> {
    try {
      yield * map(this.client.getProviders(cid, options), (record) => {
        return {
          id: peerIdFromCID(record.ID),
          multiaddrs: record.Addrs ?? [],
          routing: 'delegated-http-routing-v1'
        }
      })
    } catch (err) {
      // NotFoundError means no providers were found so end the iterator instead
      // of throwing which means there was an error
      if (err instanceof NotFoundError) {
        return
      }

      throw err
    }
  }

  /**
   * Announces this node as a provider of the CID to the router (see
   * `putProviders` on the client). CIDs provided in the same tick share
   * requests of up to 100 CIDs each, and the promise settles when the request
   * carrying this CID has been answered. Does nothing unless the `provide`
   * option is set. Nothing is announced again by itself.
   */
  async provide (cid: CID, options: AbortOptions = {}): Promise<void> {
    if (!this.provideEnabled) {
      return
    }

    options.signal?.throwIfAborted()

    const queued: QueuedProvide = { cid, sent: Promise.withResolvers<void>() }
    // a caller whose signal aborted no longer listens
    queued.sent.promise.catch(() => {})
    this.provideQueue.push(queued)

    if (this.provideQueue.length >= PROVIDE_BATCH_SIZE) {
      this.#flushProvideQueue()
    } else if (this.provideFlushTimer == null) {
      this.provideFlushTimer = setTimeout(() => {
        this.#flushProvideQueue()
      }, 0)
    }

    const onAbort = (): void => {
      // not sent yet: leave it out of the request
      this.provideQueue = this.provideQueue.filter((q) => q !== queued)
    }
    options.signal?.addEventListener('abort', onAbort, { once: true })

    try {
      await raceSignal(queued.sent.promise, options.signal)
    } finally {
      options.signal?.removeEventListener('abort', onAbort)
    }
  }

  #flushProvideQueue (): void {
    clearTimeout(this.provideFlushTimer)
    this.provideFlushTimer = undefined

    while (this.provideQueue.length > 0) {
      const batch = this.provideQueue.splice(0, PROVIDE_BATCH_SIZE)

      this.client.putProviders(batch.map((q) => q.cid))
        .then(() => {
          batch.forEach((q) => { q.sent.resolve() })
        }, (err: unknown) => {
          batch.forEach((q) => { q.sent.reject(err) })
        })
    }
  }

  async cancelReprovide (): Promise<void> {
    // noop
  }

  async put (key: Uint8Array, value: Uint8Array, options?: AbortOptions): Promise<void> {
    if (!isIPNSKey(key)) {
      return
    }

    const digest = Digest.decode(key.slice(IPNS_PREFIX.length))
    const cid = CID.createV1(0x72, digest)

    await this.client.putIPNS(cid, value, options)
  }

  async get (key: Uint8Array, options?: AbortOptions): Promise<Uint8Array> {
    if (!isIPNSKey(key)) {
      throw new NotFoundError('Not found')
    }

    const digest = Digest.decode(key.slice(IPNS_PREFIX.length))
    const cid = CID.createV1(0x72, digest)

    try {
      return await this.client.getIPNS(cid, options)
    } catch (err: any) {
      // BadResponseError is thrown when the response had no body, which means
      // the record couldn't be found
      if (err.name === 'BadResponseError') {
        throw new NotFoundError('Not found')
      }

      throw err
    }
  }

  toString (): string {
    return `DelegatedRoutingV1HttpApiClientContentRouting(${this.client.url})`
  }
}

/**
 * Wrapper class to convert [http-routing-v1](https://specs.ipfs.tech/routing/http-routing-v1/#response-body-0) events into expected libp2p values
 */
export class DelegatedRoutingV1HttpApiClientPeerRouting implements PeerRouting, Startable {
  private readonly client: DelegatedRoutingV1HttpApiClient

  constructor (client: DelegatedRoutingV1HttpApiClient) {
    this.client = client
  }

  get [peerRoutingSymbol] (): PeerRouting {
    return this
  }

  async start (): Promise<void> {
    await this.client.start()
  }

  async stop (): Promise<void> {
    await this.client.stop()
  }

  async findPeer (peerId: PeerId, options: AbortOptions = {}): Promise<PeerInfo> {
    const peer = await first(this.client.getPeers(peerId.toCID(), options))

    if (peer != null) {
      return {
        id: peerIdFromCID(peer.ID),
        multiaddrs: peer.Addrs ?? []
      }
    }

    throw new NotFoundError('Not found')
  }

  async * getClosestPeers (key: Uint8Array, options: AbortOptions = {}): AsyncIterable<PeerInfo> {
    let cid: CID

    try {
      cid = CID.decode(key)
    } catch {
      try {
        cid = CID.createV1(0x72, digest.decode(key))
      } catch {
        cid = CID.createV1(raw.code, identity.digest(key))
      }
    }

    for await (const peer of this.client.getClosestPeers(cid, options)) {
      yield {
        id: peerIdFromCID(peer.ID),
        multiaddrs: peer.Addrs ?? []
      }
    }
  }

  toString (): string {
    return `DelegatedRoutingV1HttpApiClientPeerRouting(${this.client.url})`
  }
}
