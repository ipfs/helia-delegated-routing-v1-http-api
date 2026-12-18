import { generateKeyPair } from '@libp2p/crypto/keys'
import { start, stop } from '@libp2p/interface'
import { defaultLogger } from '@libp2p/logger'
import { peerIdFromPrivateKey, peerIdFromString } from '@libp2p/peer-id'
import { multiaddr } from '@multiformats/multiaddr'
import { expect } from 'aegir/chai'
import { base64 } from 'multiformats/bases/base64'
import { CID } from 'multiformats/cid'
import * as raw from 'multiformats/codecs/raw'
import { sha256 } from 'multiformats/hashes/sha2'
import { delegatedRoutingV1HttpApiClientContentRouting } from '../src/index.ts'
import { PROVIDE_ADVISORY_TTL_MS, addrsForProviderRecord } from '../src/provider-record.ts'
import type { DelegatedRoutingV1HttpApiClientComponents } from '../src/index.ts'
import type { ContentRouting, PrivateKey } from '@libp2p/interface'
import type { Multiaddr } from '@multiformats/multiaddr'

const serverUrl = process.env.ECHO_SERVER

if (serverUrl == null) {
  throw new Error('Echo server not configured correctly')
}

interface ProviderRecord {
  Schema: string
  Protocol: string
  Signature: string
  Payload: {
    Keys: string[]
    Timestamp: number
    AdvisoryTTL: number
    ID: string
    Addrs: string[]
  }
}

async function makeCids (count: number, label: string): Promise<CID[]> {
  return Promise.all(Array.from({ length: count }, async (_, i) => CID.createV1(raw.code, await sha256.digest(new TextEncoder().encode(`${label} ${i}`)))))
}

async function getProviderPuts (): Promise<string[]> {
  const res = await fetch(`${serverUrl}/get-provider-puts`)
  return res.json()
}

function parseRecord (body: string): ProviderRecord {
  const parsed = JSON.parse(body)
  expect(parsed.Providers).to.have.lengthOf(1)
  return parsed.Providers[0]
}

// The Payload exactly as sent, which is what the signature covers
function rawPayload (body: string): string {
  const start = body.indexOf('"Payload":') + '"Payload":'.length
  const end = body.lastIndexOf('}]}')
  return body.slice(start, end)
}

async function verifies (body: string): Promise<boolean> {
  const record = parseRecord(body)
  const publicKey = peerIdFromString(record.Payload.ID).publicKey

  if (publicKey == null) {
    throw new Error('peer id has no public key')
  }

  const digest = await sha256.digest(new TextEncoder().encode(rawPayload(body)))
  return publicKey.verify(digest.digest, base64.decode(record.Signature))
}

describe('content-routing provide', () => {
  let routing: ContentRouting
  let privateKey: PrivateKey
  let peerId: string
  let addresses: Multiaddr[]

  function createRouting (components: Partial<DelegatedRoutingV1HttpApiClientComponents> = {}, url: string = serverUrl ?? '', provide?: boolean): ContentRouting {
    return delegatedRoutingV1HttpApiClientContentRouting({
      url: new URL(url),
      cacheTTL: 0,
      provide: provide ?? true
    })({
      logger: defaultLogger(),
      privateKey,
      addressManager: {
        getAddresses: () => addresses
      },
      ...components
    })
  }

  beforeEach(async () => {
    privateKey = await generateKeyPair('Ed25519')
    peerId = peerIdFromPrivateKey(privateKey).toString()
    addresses = [
      multiaddr(`/ip4/41.41.41.41/tcp/4001/p2p/${peerId}`),
      multiaddr(`/ip4/127.0.0.1/tcp/4001/p2p/${peerId}`),
      multiaddr(`/dns4/abc.libp2p.direct/tcp/4002/tls/ws/p2p/${peerId}`)
    ]
    routing = createRouting()
    await start(routing)
  })

  afterEach(async () => {
    await stop(routing)
    await (await fetch(`${serverUrl}/reset-provider-puts`)).text()
    await (await fetch(`${serverUrl}/reset-call-count`)).text()
  })

  it('sends the record Kubo sends: bitswap schema, transport-bitswap protocol, AdvisoryTTL in nanoseconds', async () => {
    const [cid] = await makeCids(1, 'wire format')
    const before = Date.now()
    await routing.provide(cid)

    const puts = await getProviderPuts()
    expect(puts).to.have.lengthOf(1)
    const record = parseRecord(puts[0])
    expect(record.Schema).to.equal('bitswap')
    expect(record.Protocol).to.equal('transport-bitswap')
    expect(record.Signature.startsWith('m')).to.be.true()
    expect(record.Payload.Keys).to.deep.equal([cid.toString()])
    expect(record.Payload.ID).to.equal(peerId)
    expect(record.Payload.AdvisoryTTL).to.equal(PROVIDE_ADVISORY_TTL_MS * 1_000_000)
    expect(record.Payload.Timestamp).to.be.within(before, Date.now())
    // public and DNS addresses only, without the /p2p suffix
    expect(record.Payload.Addrs).to.deep.equal(['/ip4/41.41.41.41/tcp/4001', '/dns4/abc.libp2p.direct/tcp/4002/tls/ws'])
  })

  it('signs sha256 of the exact payload bytes with the peer key', async () => {
    const [cid] = await makeCids(1, 'signature')
    await routing.provide(cid)

    const [body] = await getProviderPuts()
    expect(await verifies(body)).to.be.true()
    expect(await verifies(body.replace('abc.libp2p.direct', 'xyz.libp2p.direct'))).to.be.false()
  })

  it('sends cids provided in the same tick at most 100 per request, each request signed', async () => {
    const cids = await makeCids(250, 'batching')
    await Promise.all(cids.map(async (cid) => routing.provide(cid)))

    const puts = await getProviderPuts()
    expect(puts.map((body) => parseRecord(body).Payload.Keys.length).sort((a, b) => b - a)).to.deep.equal([100, 100, 50])
    expect(puts.flatMap((body) => parseRecord(body).Payload.Keys).sort()).to.deep.equal(cids.map((cid) => cid.toString()).sort())
    for (const body of puts) {
      expect(await verifies(body)).to.be.true()
    }
  })

  it('sends nothing unless provide is called', async () => {
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(await getProviderPuts()).to.deep.equal([])
  })

  it('does nothing without the provide option', async () => {
    const [cid] = await makeCids(1, 'not enabled')
    // a router that would refuse the record
    const disabled = createRouting({}, `${serverUrl}/no-such-router/`, false)
    await start(disabled)

    try {
      await expect(disabled.provide(cid)).to.eventually.be.undefined()
      expect(await getProviderPuts()).to.deep.equal([])
    } finally {
      await stop(disabled)
    }
  })

  it('rejects when the router answers with an error', async () => {
    const failing = createRouting({}, `${serverUrl}/no-such-router/`)
    await start(failing)
    const [cid] = await makeCids(1, 'error')

    try {
      await expect(failing.provide(cid)).to.eventually.be.rejected.with.property('name', 'BadResponseError')
    } finally {
      await stop(failing)
    }
  })

  it('rejects without a private key to sign with', async () => {
    const unsigned = createRouting({ privateKey: undefined })
    await start(unsigned)
    const [cid] = await makeCids(1, 'no key')

    try {
      await expect(unsigned.provide(cid)).to.eventually.be.rejected.with.property('name', 'InvalidParametersError')
      expect(await getProviderPuts()).to.deep.equal([])
    } finally {
      await stop(unsigned)
    }
  })

  it('leaves a cid whose signal aborted before sending out of the request', async () => {
    const [kept, aborted] = await makeCids(2, 'abort')
    const controller = new AbortController()
    const keptProvide = routing.provide(kept)
    const abortedProvide = routing.provide(aborted, { signal: controller.signal })
    controller.abort()

    await expect(abortedProvide).to.eventually.be.rejected()
    await keptProvide
    const puts = await getProviderPuts()
    expect(puts.map((body) => parseRecord(body).Payload.Keys)).to.deep.equal([[kept.toString()]])
  })
})

describe('addrsForProviderRecord', () => {
  const peerId = '12D3KooWPrharWa46De82HhYjB55E4LyvfbXVjqaEDyu7yetHE6J'

  it('keeps public and DNS addresses when there are any, and drops the /p2p suffix', () => {
    expect(addrsForProviderRecord([
      `/ip4/192.168.1.5/tcp/4001/p2p/${peerId}`,
      `/ip4/41.41.41.41/tcp/4001/p2p/${peerId}`,
      '/ip6/2001:db8::1/tcp/4001',
      '/dns4/abc.libp2p.direct/tcp/4002/tls/ws'
    ], peerId)).to.deep.equal(['/ip4/41.41.41.41/tcp/4001', '/ip6/2001:db8::1/tcp/4001', '/dns4/abc.libp2p.direct/tcp/4002/tls/ws'])
  })

  it('turns private interface addresses into unspecified-address sentinels when nothing public is known', () => {
    expect(addrsForProviderRecord([
      '/ip4/192.168.1.5/tcp/4001',
      '/ip4/127.0.0.1/tcp/4001',
      '/ip6/fe80::1/tcp/4001'
    ], peerId)).to.deep.equal(['/ip4/0.0.0.0/tcp/4001', '/ip6/::/tcp/4001'])
  })

  it('announces loopback addresses when that is all the node listens on', () => {
    expect(addrsForProviderRecord(['/ip4/127.0.0.1/tcp/4001', '/ip6/::1/tcp/4001'], peerId)).to.deep.equal(['/ip4/127.0.0.1/tcp/4001', '/ip6/::1/tcp/4001'])
  })
})
