import { base64 } from 'multiformats/bases/base64'
import { sha256 } from 'multiformats/hashes/sha2'
import type { PrivateKey } from '@libp2p/interface'

/**
 * How many keys go in one provider record, Kubo's default: "servers might not
 * accept more than 100"
 */
export const PROVIDE_BATCH_SIZE = 100

/**
 * The AdvisoryTTL Kubo announces (boxo contentrouter: 24h)
 */
export const PROVIDE_ADVISORY_TTL_MS = 24 * 60 * 60 * 1000

export interface ProviderRecordInput {
  peerId: string
  addrs: string[]
  keys: string[]
  timestampMs: number
  advisoryTtlMs: number
}

/**
 * The request body of `PUT /routing/v1/providers/` as the exact string to send,
 * with what Kubo (boxo routing/http/client, ProvideBitswap) sends: one
 * `bitswap` record with the `transport-bitswap` protocol, signed with the
 * peer's key over sha256 of the exact Payload bytes, multibase base64.
 *
 * A string and not an object: a verifying router locates the Payload's bytes in
 * the raw body and verifies those, so the payload is serialized once and
 * spliced into the body unchanged.
 */
export async function signedProvidersBody (record: ProviderRecordInput, privateKey: PrivateKey): Promise<string> {
  // Key order is boxo's struct order. Go marshals a time.Duration as
  // nanoseconds; ms * 1e6 stays exact below 2^53 for anything under ~104 days
  const payload = JSON.stringify({
    Keys: record.keys,
    Timestamp: record.timestampMs,
    AdvisoryTTL: record.advisoryTtlMs * 1_000_000,
    ID: record.peerId,
    Addrs: record.addrs
  })
  const digest = await sha256.digest(new TextEncoder().encode(payload))
  const signature = base64.encode(await privateKey.sign(digest.digest))

  return `{"Providers":[{"Schema":"bitswap","Protocol":"transport-bitswap","Signature":${JSON.stringify(signature)},"Payload":${payload}}]}`
}

const UNSPECIFIED_IP4 = '0.0.0.0'
const UNSPECIFIED_IP6 = '::'

function isPrivateIp4 (ip: string): boolean {
  const parts = ip.split('.').map(Number)

  if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) {
    return true
  }

  const [a, b] = parts

  return (
    a === 0 || // "this network" (the exact unspecified address is handled by the callers)
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b < 128) || // CGNAT
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b < 32) ||
    (a === 192 && b === 168)
  )
}

function isPrivateIp6 (ip: string): boolean {
  const lower = ip.toLowerCase()

  if (lower === UNSPECIFIED_IP6 || lower === '::1') {
    return true
  }

  return /^fe[89ab]/.test(lower) || /^f[cd]/.test(lower) // link-local, unique-local
}

/**
 * Public /ip4 and /ip6 addresses, DNS addresses, and exactly-unspecified
 * addresses, which a router may rewrite to the IP it saw the request come from
 */
export function announceableAddrs (addrs: string[]): string[] {
  return addrs.filter((addr) => {
    const [, proto, value] = addr.split('/')

    if (proto == null || value == null) {
      return false
    }

    if (proto === 'dns4' || proto === 'dns6' || proto === 'dnsaddr' || proto === 'dns') {
      return true
    }

    if (proto === 'ip4') {
      return value === UNSPECIFIED_IP4 || !isPrivateIp4(value)
    }

    if (proto === 'ip6') {
      return value.toLowerCase() === UNSPECIFIED_IP6 || !isPrivateIp6(value)
    }

    return false
  })
}

/**
 * For a node with no announceable address: its non-loopback interface
 * addresses with the IP swapped for the unspecified address of its family, so
 * the router fills in the IP it observed. libp2p never reports a wildcard
 * itself, and withholds a public interface address until AutoNAT confirms it.
 */
export function sentinelAddrs (addrs: string[]): string[] {
  const sentinels = new Set<string>()

  for (const addr of addrs) {
    const parts = addr.split('/')
    const [, proto, value] = parts

    if (proto == null || value == null) {
      continue
    }

    if (proto === 'ip4' && value !== UNSPECIFIED_IP4 && value.split('.')[0] !== '127') {
      sentinels.add(['', proto, UNSPECIFIED_IP4, ...parts.slice(3)].join('/'))
    } else if (proto === 'ip6' && ![UNSPECIFIED_IP6, '::1'].includes(value.toLowerCase())) {
      sentinels.add(['', proto, UNSPECIFIED_IP6, ...parts.slice(3)].join('/'))
    }
  }

  return [...sentinels]
}

/**
 * The addresses that go in a provider record: public ones when there are any,
 * as Kubo does; else the rewrite sentinels; else every address (a node
 * listening on loopback only, as in tests, where the router is local too).
 * Without the `/p2p/<peer id>` suffix, since the record carries the ID.
 */
export function addrsForProviderRecord (addrs: string[], peerId: string): string[] {
  const suffix = `/p2p/${peerId}`
  const withoutPeerId = [...new Set(addrs.map((addr) => addr.endsWith(suffix) ? addr.slice(0, -suffix.length) : addr))]
  const announceable = announceableAddrs(withoutPeerId)

  if (announceable.length > 0) {
    return announceable
  }

  const sentinels = sentinelAddrs(withoutPeerId)

  if (sentinels.length > 0) {
    return sentinels
  }

  return withoutPeerId
}
