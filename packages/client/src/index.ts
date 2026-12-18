/**
 * @packageDocumentation
 *
 * A client implementation of the IPFS [Delegated Routing V1 HTTP API](https://specs.ipfs.tech/routing/http-routing-v1/) that can be used to interact with any compliant server implementation.
 *
 * @example
 *
 * ```typescript
 * import { delegatedRoutingV1HttpApiClient } from '@helia/delegated-routing-v1-http-api-client'
 * import { CID } from 'multiformats/cid'
 * import { defaultLogger } from '@libp2p/logger'
 *
 * const client = delegatedRoutingV1HttpApiClient({
 *   url: 'https://example.org'
 * })({
 *   logger: defaultLogger()
 * })
 *
 * for await (const prov of client.getProviders(CID.parse('QmFoo'))) {
 *   // ...
 * }
 * ```
 *
 * ### How to use with libp2p
 *
 * The client can be configured as a libp2p service, this will enable it as both a {@link https://libp2p.github.io/js-libp2p/interfaces/_libp2p_interface.content_routing.ContentRouting.html | ContentRouting} and a {@link https://libp2p.github.io/js-libp2p/interfaces/_libp2p_interface.peer_routing.PeerRouting.html | PeerRouting} implementation
 *
 * @example
 *
 * ```typescript
 * import { delegatedRoutingV1HttpApiClient } from '@helia/delegated-routing-v1-http-api-client'
 * import { createLibp2p } from 'libp2p'
 * import { peerIdFromString } from '@libp2p/peer-id'
 *
 * const libp2p = await createLibp2p({
 *   // other config here
 *   services: {
 *     delegatedRouting: delegatedRoutingV1HttpApiClient({
 *       url: 'https://example.org'
 *     })
 *   }
 * })
 *
 * // later this will use the configured HTTP gateway
 * await libp2p.peerRouting.findPeer(peerIdFromString('QmFoo'))
 * ```
 *
 * ### Providing
 *
 * Pass `provide: true` to let `contentRouting.provide(cid)` announce the node to
 * the router as a provider of the CID. It is off by default because many routers
 * do not accept provider records (`https://delegated-ipfs.dev` answers 405), and
 * libp2p's `contentRouting.provide` fails when any of its routers fails.
 *
 * It sends the signed records Kubo sends ([IPIP-0526](https://github.com/ipfs/specs/pull/526)):
 * `PUT /routing/v1/providers/`, schema `bitswap`, protocol `transport-bitswap`,
 * AdvisoryTTL 24h, signed with the node's private key. The records carry the
 * node's public addresses, or when it has none its interface addresses with the
 * IP unspecified, for the router to fill in. CIDs provided in the same tick share
 * requests of up to 100 CIDs each.
 *
 * Nothing is announced again by itself: routers keep a record for a limited time
 * (often 24 hours), so call `provide` again before then for content that is still
 * served.
 *
 * @example
 *
 * ```typescript
 * import { delegatedRoutingV1HttpApiClientContentRouting } from '@helia/delegated-routing-v1-http-api-client'
 * import { createLibp2p } from 'libp2p'
 * import { CID } from 'multiformats/cid'
 *
 * const libp2p = await createLibp2p({
 *   // other config here
 *   services: {
 *     delegatedRouting: delegatedRoutingV1HttpApiClientContentRouting({
 *       url: 'https://example.org',
 *       provide: true
 *     })
 *   }
 * })
 *
 * await libp2p.contentRouting.provide(CID.parse('QmFoo'))
 * ```
 *
 * ### Caching
 *
 * By default, the client caches successful (200) delegated routing responses in browser environments (that support the [Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache)) for a duration of 5 minutes. The client does this by adding an `x-cache-expires` header to the response object.
 *
 * If caching is enabled, the client will cache responses for the duration of `cacheTTL` milliseconds.
 * If `cacheTTL` is 0, caching is disabled:
 *
 * @example
 *
 * ```typescript
 * // disable caching
 * const client = delegatedRoutingV1HttpApiClient({
 *   url: 'https://example.org'
 *   cacheTTL: 0
 * })({
 *   logger: defaultLogger()
 * })
 * ```
 *
 * ### Filtering with IPIP-484
 *
 * The client can be configured to pass filter options to the delegated routing server as defined in IPIP-484.
 * The filter options be set globally, by passing them to the client constructor, or on a per-request basis.
 *
 * @see https://github.com/ipfs/specs/pull/484
 *
 * @example
 *
 * ```typescript
 * import { delegatedRoutingV1HttpApiClient } from '@helia/delegated-routing-v1-http-api-client'
 * import { createLibp2p } from 'libp2p'
 * import { peerIdFromString } from '@libp2p/peer-id'
 * import { defaultLogger } from '@libp2p/logger'
 *
 * // globally set filter options
 * const client = delegatedRoutingV1HttpApiClient({
 *   url: 'https://delegated-ipfs.dev',
 *   filterProtocols: ['transport-bitswap', 'unknown', 'transport-ipfs-gateway-http'],
 *   filterAddrs: ['webtransport', 'webrtc-direct', 'wss']
 * })({
 *   logger: defaultLogger()
 * })
 *
 * // per-request filter options
 * for await (const prov of client.getProviders(CID.parse('bafy'), {
 *   filterProtocols: ['transport-ipfs-gateway-http'],
 *   filterAddrs: ['!p2p-circuit']
 * })) {
 *   // ...
 * }
 * ```
 */

import { DelegatedRoutingV1HttpApiClient as DelegatedRoutingV1HttpApiClientClass } from './client.ts'
import { DelegatedRoutingV1HttpApiClientContentRouting, DelegatedRoutingV1HttpApiClientPeerRouting } from './routings.ts'
import type { AbortOptions, ComponentLogger, ContentRouting, PeerRouting, PrivateKey } from '@libp2p/interface'
import type { Multiaddr } from '@multiformats/multiaddr'
import type { CID } from 'multiformats/cid'

/**
 * A peer that conforms to the [Peer Schema](https://specs.ipfs.tech/routing/http-routing-v1/#peer-schema).
 *
 * Note that legacy schemas may be reformatted internally by this module.
 *
 * If `Addrs` is empty, a caller may wish to perform a `findPeer` operation to
 * ascertain the peer's multiaddrs.
 *
 * If `Protocols` is empty, a caller may wish to dial the peer and peform a
 * libp2p identify operation to ascertain the peer's supported protocols.
 */
export interface PeerRecord {
  Schema: 'peer'
  ID: CID
  Addrs: Multiaddr[]
  Protocols: string[]
}

export interface FilterOptions {
  /**
   * List of protocols to filter in the PeerRecords as defined in IPIP-484
   * If undefined, PeerRecords are not filtered by protocol
   *
   * @see https://github.com/ipfs/specs/pull/484
   * @default undefined
   */
  filterProtocols?: string[]

  /**
   * Array of address filters to filter PeerRecords's addresses as defined in IPIP-484
   * If undefined, PeerRecords are not filtered by address
   *
   * @see https://github.com/ipfs/specs/pull/484
   * @default undefined
   */
  filterAddrs?: string[]
}
export interface DelegatedRoutingV1HttpApiClientInit extends FilterOptions {
  /**
   * The endpoint to which requests will be sent
   */
  url: string | URL

  /**
   * A concurrency limit to avoid request flood in web browser (default: 4)
   *
   * @see https://github.com/libp2p/js-libp2p-delegated-content-routing/issues/12
   */
  concurrentRequests?: number

  /**
   * How long a request is allowed to take in ms (default: 30 seconds)
   */
  timeout?: number

  /**
   * How long to cache responses for in ms (default: 5 minutes)
   * If 0, caching is disabled
   */
  cacheTTL?: number

  /**
   * Where a [Cache](https://developer.mozilla.org/en-US/docs/Web/API/Cache) is
   * available in the global scope, we will store request/responses to avoid
   * making duplicate requests.
   *
   * @default 'delegated-routing-v1-cache'
   */
  cacheName?: string

  /**
   * Whether `contentRouting.provide` announces this node to the router as a
   * provider of the CID. The router has to accept signed provider records
   * (IPIP-0526); many do not. When false it does nothing. Only used by
   * `delegatedRoutingV1HttpApiClientContentRouting`.
   *
   * @default false
   */
  provide?: boolean
}

export interface DelegatedRoutingV1HttpApiClientComponents {
  logger: ComponentLogger

  /**
   * Signs provider records. libp2p passes it when the client runs as a libp2p
   * service; without it, {@link DelegatedRoutingV1HttpApiClient.putProviders}
   * throws.
   */
  privateKey?: PrivateKey

  /**
   * Where the addresses in provider records come from. libp2p passes it when
   * the client runs as a libp2p service.
   */
  addressManager?: {
    getAddresses(): Multiaddr[]
  }
}

export type GetIPNSOptions = AbortOptions
export type GetProvidersOptions = FilterOptions & AbortOptions
export type GetPeersOptions = FilterOptions & AbortOptions
export type GetClosestPeersOptions = FilterOptions & AbortOptions

export interface DelegatedRoutingV1HttpApiClient {
  /**
   * The URL that requests are sent to
   */
  url: URL

  /**
   * Returns an async generator of {@link PeerRecord}s that can provide the
   * content for the passed {@link CID}
   */
  getProviders(cid: CID, options?: GetProvidersOptions): AsyncGenerator<PeerRecord>

  /**
   * Returns an async generator of {@link PeerRecord}s for the provided
   * {@link CID}
   */
  getPeers(cid: CID, options?: GetPeersOptions): AsyncGenerator<PeerRecord>

  /**
   * Returns an async generator of {@link PeerRecord}s of the closest peers to
   * the supplied key
   */
  getClosestPeers (cid: CID, options?: GetClosestPeersOptions): AsyncGenerator<PeerRecord>

  /**
   * Returns a promise of a serialized IPNS record for passed CID
   */
  getIPNS(cid: CID, options?: GetIPNSOptions): Promise<Uint8Array<ArrayBuffer>>

  /**
   * Publishes a serialized IPNS record for the passed CID
   */
  putIPNS(cid: CID, record: Uint8Array, options?: AbortOptions): Promise<void>

  /**
   * Announces this node as a provider of the passed CIDs, the way Kubo does:
   * `PUT /routing/v1/providers/` with signed `bitswap` records (protocol
   * `transport-bitswap`, AdvisoryTTL 24h), at most 100 CIDs per request, one
   * request after the other. The records are signed with the node's private
   * key and carry its public addresses (when it has none, its interface
   * addresses with the IP unspecified, for the router to fill in).
   *
   * Needs the `privateKey` component, which libp2p passes when the client runs
   * as a libp2p service. Rejects with the first request that fails.
   */
  putProviders(cids: CID[], options?: AbortOptions): Promise<void>

  /**
   * Create the request/response cache used to ensure duplicate requests aren't
   * made for the same data
   */
  start(): Promise<void>

  /**
   * Shut down any currently running HTTP requests and clear up any resources
   * that are in use
   */
  stop(): Promise<void>
}

/**
 * Create and return a client to use with a Routing V1 HTTP API server
 */
export function delegatedRoutingV1HttpApiClient (init: DelegatedRoutingV1HttpApiClientInit): (components: DelegatedRoutingV1HttpApiClientComponents) => DelegatedRoutingV1HttpApiClient {
  return (components) => new DelegatedRoutingV1HttpApiClientClass(components, init)
}

export function delegatedRoutingV1HttpApiClientContentRouting (init: DelegatedRoutingV1HttpApiClientInit): (components: DelegatedRoutingV1HttpApiClientComponents) => ContentRouting {
  return (components) => new DelegatedRoutingV1HttpApiClientContentRouting(delegatedRoutingV1HttpApiClient(init)(components), init)
}

export function delegatedRoutingV1HttpApiClientPeerRouting (init: DelegatedRoutingV1HttpApiClientInit): (components: DelegatedRoutingV1HttpApiClientComponents) => PeerRouting {
  return (components) => new DelegatedRoutingV1HttpApiClientPeerRouting(delegatedRoutingV1HttpApiClient(init)(components))
}
