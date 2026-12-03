## [@helia/delegated-routing-v1-http-api-client-v9.0.3](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-9.0.2...@helia/delegated-routing-v1-http-api-client-9.0.3) (2026-12-03)

### Bug Fixes

* do not cancel a locked response body on abort ([#210](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/210)) ([73e0320](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/73e0320aeadf630ca767a5ec257be0d4878928a9)), closes [#209](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/209)

## [@helia/delegated-routing-v1-http-api-client-v9.0.2](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-9.0.1...@helia/delegated-routing-v1-http-api-client-9.0.2) (2026-08-16)

### Bug Fixes

* abort in-flight requests ([#206](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/206)) ([65e9ca5](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/65e9ca564b189d0c0fe53b83b8033935d0971550)), closes [#198](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/198)

## [@helia/delegated-routing-v1-http-api-client-v9.0.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-9.0.0...@helia/delegated-routing-v1-http-api-client-9.0.1) (2026-08-16)

### Bug Fixes

* remove legacy ipns module ([#205](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/205)) ([82874ac](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/82874aca195ee8ec2d17cdd1afb556f9987069e6))

## [@helia/delegated-routing-v1-http-api-client-v9.0.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-8.0.1...@helia/delegated-routing-v1-http-api-client-9.0.0) (2026-07-02)

### ⚠ BREAKING CHANGES

* bump the interplanetary-deps group with 3 updates (#202)

### Dependencies

* bump the interplanetary-deps group with 3 updates ([#202](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/202)) ([9110ab4](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/9110ab44e38dc0e57141cba5c2ba3bf2fc53db3b))

## [@helia/delegated-routing-v1-http-api-client-v8.0.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-8.0.0...@helia/delegated-routing-v1-http-api-client-8.0.1) (2026-06-12)

### Bug Fixes

* use Queue from @libp2p/utils ([#201](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/201)) ([8e6524c](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/8e6524ca928babfde194a58e474864f01df470a7))

## [@helia/delegated-routing-v1-http-api-client-v8.0.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-7.0.1...@helia/delegated-routing-v1-http-api-client-8.0.0) (2026-06-12)

### ⚠ BREAKING CHANGES

* Providers and peer info now contains any PeerIds as CIDs with the libp2p-key codec

### Bug Fixes

* return PeerIds as CIDs ([#200](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/200)) ([b97f76c](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/b97f76ce5e409eb0abd91ef587e3f1e2811dca2d))

## [@helia/delegated-routing-v1-http-api-client-v7.0.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-7.0.0...@helia/delegated-routing-v1-http-api-client-7.0.1) (2026-05-22)

### Bug Fixes

* update sibling deps ([3c82dfb](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/3c82dfbfd6e67a2268ca3a684b4ee73062fab950))

## [@helia/delegated-routing-v1-http-api-client-v7.0.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-6.0.1...@helia/delegated-routing-v1-http-api-client-7.0.0) (2026-05-22)

### ⚠ BREAKING CHANGES

* IPNS records are now accepted/returned in their serialized form

### Bug Fixes

* remove ipns dependency, upgrade multiformats ([#195](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/195)) ([ea2570e](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/ea2570ea9617f3727157d1d4a528b486dfc738f3))

## [@helia/delegated-routing-v1-http-api-client-v6.0.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-6.0.0...@helia/delegated-routing-v1-http-api-client-6.0.1) (2026-01-16)

### Bug Fixes

* where routing key is not peer id or cid, use a raw CID ([#189](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/189)) ([2123838](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/2123838be94a5976c65c4729b5720a114178abfd))

## [@helia/delegated-routing-v1-http-api-client-v6.0.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-5.2.1...@helia/delegated-routing-v1-http-api-client-6.0.0) (2026-01-16)

### ⚠ BREAKING CHANGES

* use `delegatedRoutingV1HttpApiClient` factory

### Bug Fixes

* remove deprecated factory function ([#188](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/188)) ([24f1cd8](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/24f1cd894f7817ac88f561844daa1dddf71850e4))

## [@helia/delegated-routing-v1-http-api-client-v5.2.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-5.2.0...@helia/delegated-routing-v1-http-api-client-5.2.1) (2026-01-15)

### Documentation

* repair links to api docs ([#181](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/181)) ([8040a44](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/8040a442066cb3371d2807c7782b8b4f878b779e))

## [@helia/delegated-routing-v1-http-api-client-v5.2.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-5.1.4...@helia/delegated-routing-v1-http-api-client-5.2.0) (2026-01-15)

### Features

* add get closest peers (IPIP-476) ([#187](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/187)) ([58d7bb0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/58d7bb02f4b4648e1c66ae24350e23250329214e))

## [@helia/delegated-routing-v1-http-api-client-v5.1.4](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-5.1.3...@helia/delegated-routing-v1-http-api-client-5.1.4) (2025-12-03)

### Bug Fixes

* add q factor to json in accept header ([#186](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/186)) ([04fea57](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/04fea57ffd29c8ddd21d7c6245648a2f29b81b26))
* fix log message ([9c2591d](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/9c2591dcb315a05d522e378e1292bc128a41ee1d))

## [@helia/delegated-routing-v1-http-api-client-v5.1.3](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-5.1.2...@helia/delegated-routing-v1-http-api-client-5.1.3) (2025-12-03)

### Bug Fixes

* cached response body can be undefined ([#185](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/185)) ([7e3c88a](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/7e3c88a7188b5c85c26f731a01c252fedb27ab74))

## [@helia/delegated-routing-v1-http-api-client-v5.1.2](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-5.1.1...@helia/delegated-routing-v1-http-api-client-5.1.2) (2025-11-13)

### Bug Fixes

* use passed logger ([#183](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/183)) ([dacc999](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/dacc9997e2451b3bda0c96c352df44c4997d14f5))

## [@helia/delegated-routing-v1-http-api-client-v5.1.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-5.1.0...@helia/delegated-routing-v1-http-api-client-5.1.1) (2025-10-29)

### Bug Fixes

* add routing field to providers ([#180](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/180)) ([c988cd7](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/c988cd7eabfebbffb25e6a530af5df104355e8e7))

## [@helia/delegated-routing-v1-http-api-client-v5.1.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-5.0.1...@helia/delegated-routing-v1-http-api-client-5.1.0) (2025-10-27)

### Features

* **routing/http:** return 200 for empty results per IPIP-513 ([#174](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/174)) ([a0aebb7](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/a0aebb7a68d446ae8d966f500bfbdc8c5f0c582c))

## [@helia/delegated-routing-v1-http-api-client-v5.0.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-5.0.0...@helia/delegated-routing-v1-http-api-client-5.0.1) (2025-10-27)

### Bug Fixes

* do not throw when routing fails to find providers ([#178](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/178)) ([6d7b7c0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/6d7b7c004b9dbed1b94cd6f218bfbf87274c8ea5))

## [@helia/delegated-routing-v1-http-api-client-v5.0.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.2.5...@helia/delegated-routing-v1-http-api-client-5.0.0) (2025-10-13)

### ⚠ BREAKING CHANGES

* update helia to 6.x.x (#177)

### Dependencies

* **dev:** bump aegir from 46.0.5 to 47.0.10 ([#171](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/171)) ([cfb0ef3](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/cfb0ef33c11cb980f8558df4de4de4cdbcb3a018))
* update helia to 6.x.x ([#177](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/177)) ([ae6f2c6](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/ae6f2c66ea789a5f1a27cf3f4c68d2c4a0b2e12d))

## [@helia/delegated-routing-v1-http-api-client-v4.2.5](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.2.4...@helia/delegated-routing-v1-http-api-client-4.2.5) (2025-05-08)

### Dependencies

* update deps ([#169](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/169)) ([3b13ba8](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/3b13ba8f8edeaaf5ff8eabccec8d60daedf77dbc))

## [@helia/delegated-routing-v1-http-api-client-v4.2.4](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.2.3...@helia/delegated-routing-v1-http-api-client-4.2.4) (2025-05-08)

### Dependencies

* **dev:** bump aegir from 45.2.1 to 46.0.0 ([#168](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/168)) ([d118915](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/d1189151595d5e10881b82a6e3957dfc4b6e95c2))

## [@helia/delegated-routing-v1-http-api-client-v4.2.3](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.2.2...@helia/delegated-routing-v1-http-api-client-4.2.3) (2025-04-29)

### Bug Fixes

* client bubbles up errors ([#166](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/166)) ([35308b4](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/35308b495e903b4bbc788eac5803c50cc83f50f1))

## [@helia/delegated-routing-v1-http-api-client-v4.2.2](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.2.1...@helia/delegated-routing-v1-http-api-client-4.2.2) (2025-02-11)

### Bug Fixes

* getProviders recognizes application/json accept header ([#155](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/155)) ([8fd603b](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/8fd603b7384973192e6d94fa031c73464315347d))

## [@helia/delegated-routing-v1-http-api-client-v4.2.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.2.0...@helia/delegated-routing-v1-http-api-client-4.2.1) (2024-11-19)

### Bug Fixes

* fixes cache leak and unhandled promise rejection ([#152](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/152)) ([1c54723](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/1c54723de57042ca86a6c8c50171a20a047010fe))

## [@helia/delegated-routing-v1-http-api-client-v4.2.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.1.2...@helia/delegated-routing-v1-http-api-client-4.2.0) (2024-11-11)

### Features

* request deduplication and caching in client ([#151](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/151)) ([98105ae](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/98105ae6de1f4a771a6d7bb0d1cb51862b264710)), closes [#148](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/148)

## [@helia/delegated-routing-v1-http-api-client-v4.1.2](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.1.1...@helia/delegated-routing-v1-http-api-client-4.1.2) (2024-11-01)

### Bug Fixes

* add cancelReprovide as a noop, bump @libp2p/interface ([#150](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/150)) ([997b27d](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/997b27d782cddd7b38d859c55a0ef0587022a1d1))

### Dependencies

* **dev:** bump aegir from 44.1.4 to 45.0.1 ([#149](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/149)) ([31cf591](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/31cf5919579b5cad960448e85146935a965139c7))

## [@helia/delegated-routing-v1-http-api-client-v4.1.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.1.0...@helia/delegated-routing-v1-http-api-client-4.1.1) (2024-10-24)

### Documentation

* add example showing ipip-484 client filtering ([#147](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/147)) ([b54f84f](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/b54f84f7023b51e9db035d5e76fcaa8c7961fc41))

## [@helia/delegated-routing-v1-http-api-client-v4.1.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.0.1...@helia/delegated-routing-v1-http-api-client-4.1.0) (2024-10-08)

### Features

* add addr and protocol filtering to client ([#144](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/144)) ([3e919e1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/3e919e128c54bae79ce3c8af2a81076de248eb4b))

## [@helia/delegated-routing-v1-http-api-client-v4.0.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-4.0.0...@helia/delegated-routing-v1-http-api-client-4.0.1) (2024-09-17)

### Bug Fixes

* update import to use multiformats ([8f92779](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/8f927793e0eb0b6d24d506a01f67e5cd4943321c))

## [@helia/delegated-routing-v1-http-api-client-v4.0.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-3.0.2...@helia/delegated-routing-v1-http-api-client-4.0.0) (2024-09-15)

### ⚠ BREAKING CHANGES

* upgrade to Helia 5.x.x and libp2p 2.x.x

### Dependencies

* upgrade to Helia 5.x.x and libp2p 2.x.x ([27101f3](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/27101f309a66244d1790c926be4c54225534e361))

## @helia/delegated-routing-v1-http-api-client [3.0.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-3.0.0...@helia/delegated-routing-v1-http-api-client-3.0.1) (2024-04-13)


### Bug Fixes

* increase listeners to silence node warnings ([#112](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/112)) ([13f4084](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/13f408422422e132f8c00f02108f87cf9ea01bb1))

## @helia/delegated-routing-v1-http-api-client [3.0.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-2.1.0...@helia/delegated-routing-v1-http-api-client-3.0.0) (2024-01-18)


### ⚠ BREAKING CHANGES

* returns IPNS objects are from ipns@9.x.x

### Dependencies

* update ipns to v9 ([#102](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/102)) ([1097cb6](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/1097cb6bd90741bf55d46f9c3e07bfa9f01f362b))

## @helia/delegated-routing-v1-http-api-client [2.1.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-2.0.3...@helia/delegated-routing-v1-http-api-client-2.1.0) (2024-01-18)


### Features

* allow skipping IPNS record validation ([#101](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/101)) ([ec0ba89](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/ec0ba898cbe6e839eda7ffc03c672cbaf7fcc4f6))

## @helia/delegated-routing-v1-http-api-client [2.0.3](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-2.0.2...@helia/delegated-routing-v1-http-api-client-2.0.3) (2024-01-16)


### Bug Fixes

* mark package as side-effect free ([551e0f2](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/551e0f230d0d53fece38c4bc652dbb827a67c87f))

## @helia/delegated-routing-v1-http-api-client [2.0.2](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-2.0.1...@helia/delegated-routing-v1-http-api-client-2.0.2) (2024-01-16)


### Bug Fixes

* conform to peer schema ([35f47da](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/35f47da0fc9e1db440894a5f213a6d5365716383))

## @helia/delegated-routing-v1-http-api-client [2.0.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-2.0.0...@helia/delegated-routing-v1-http-api-client-2.0.1) (2024-01-15)


### Dependencies

* bump @libp2p/interface from 0.1.6 to 1.1.1 ([#91](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/91)) ([50e4864](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/50e4864df6584dae794b8720c4f9516ee74790ff))

## @helia/delegated-routing-v1-http-api-client [2.0.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-v1.1.2...@helia/delegated-routing-v1-http-api-client-2.0.0) (2024-01-15)


### ⚠ BREAKING CHANGES

* bump multiformats from 12.1.3 to 13.0.0 (#75)

### Trivial Changes

* update aegir ([c7c81b5](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/c7c81b5004efae54a57dd513ed1b5d0520658238))
* update project config ([29bf459](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/29bf459aa63e15c4a0b20c202416b3c1a22fbd7b))
* update project config ([#100](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/100)) ([0bc6284](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/0bc628408563039b65010f76a9ffc2f4f3c5e270))


### Dependencies

* bump multiformats from 12.1.3 to 13.0.0 ([#75](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/75)) ([1dabe16](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/1dabe16d06944e73015ef4289fb36353f74f1768))
* bump p-queue from 7.4.1 to 8.0.1 ([#73](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/73)) ([d575f73](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/d575f7374c64504940d5951c120551826b0a87e7))
* bump uint8arrays from 4.0.10 to 5.0.1 ([#77](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/77)) ([e966c99](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/e966c99fa1b369cae526e47523a4071a70627917))
* **dev:** bump aegir from 41.3.5 to 42.1.1 ([#94](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/94)) ([e34a142](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/e34a142f4aff8a9a5899f47a31b898f21a3c4b39))

## [@helia/delegated-routing-v1-http-api-client-v1.1.2](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-v1.1.1...@helia/delegated-routing-v1-http-api-client-v1.1.2) (2023-12-05)


### Bug Fixes

* increase shutdown controller signal listeners ([#62](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/62)) ([ab7afa7](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/ab7afa7933eaed61dec9c82d8ac056ee11911436))

## [@helia/delegated-routing-v1-http-api-client-v1.1.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-v1.1.0...@helia/delegated-routing-v1-http-api-client-v1.1.1) (2023-12-03)


### Trivial Changes

* update sibling dependencies ([0c21765](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/0c21765fffe7315ba74de75254b2ed43aded342b))
* update sibling dependencies ([85cc65e](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/85cc65ec5fcf64b7e28fa6ae5d7c785457991a60))


### Documentation

* update readme examples to import correct symbols ([#58](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/58)) ([bcfc785](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/bcfc78563b8bfb549fdb070da3df36bfb601b7c7))

## [@helia/delegated-routing-v1-http-api-client-v1.1.0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-v1.0.1...@helia/delegated-routing-v1-http-api-client-v1.1.0) (2023-10-30)


### Features

* add support for libp2p ContentRouting and PeerRouting ([#44](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/44)) ([ddfff1b](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/ddfff1b0e9c5d58042841bdf3ba78ddef00dbcaf))


### Documentation

* update project config and readmes ([#47](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/47)) ([31eb6f7](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/31eb6f77c66a7e0e0e8f9a0b828dfbd70fbf5929))

## [@helia/delegated-routing-v1-http-api-client-v1.0.1](https://github.com/ipfs/helia-delegated-routing-v1-http-api/compare/@helia/delegated-routing-v1-http-api-client-v1.0.0...@helia/delegated-routing-v1-http-api-client-v1.0.1) (2023-10-26)


### Bug Fixes

* PeerRecord Addrs and Protocols do not need to be optional ([#43](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/43)) ([ec62768](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/ec62768fac9e556314219cc66432aae9624fb5f1))

## @helia/delegated-routing-v1-http-api-client-v1.0.0 (2023-10-25)


### ⚠ BREAKING CHANGES

* method signatures have changed to be closer to the delegated http routing v1 API spec

### Features

* initial import ([d49fff6](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/d49fff63e425917854b81ec0b7dda45c190db753))


### Bug Fixes

* conform to Delegated Routing V1 HTTP spec ([#41](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/41)) ([41e7902](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/41e790273f568d0ac939f97d4ff1b1a877345930))


### Trivial Changes

* add project field to eslint config ([#40](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/40)) ([7dac713](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/7dac7133c3f6d3dcaf918080281c87d5c6fe9dd1))
* fix deps ([9aa177d](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/9aa177d038cc30bb6949624c8cc9266cc77364db))
* **release:** 1.0.0 [skip ci] ([867feb8](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/867feb8d9d1531076740daf4271f29a198686796))
* **release:** 1.0.1 [skip ci] ([7d3d708](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/7d3d708b7e053049996404403e13357f0af8cf7e)), closes [#26](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/26) [#8](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/8)
* **release:** 1.0.2 [skip ci] ([8760907](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/87609076cbddb21591e845c5847593a2add95a7d)), closes [#39](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/39)


### Documentation

* update readmes and package descriptions ([11934bc](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/11934bc9c482b87e8303ea4393c49c7f1c029bd9))


### Dependencies

* bump helia from 1.3.12 to 2.0.1 ([#26](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/26)) ([9160281](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/9160281a11058a36ff03962fb89d575a88ac901c))
* **dev:** bump aegir from 39.0.13 to 40.0.8 ([#8](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/8)) ([127bcc0](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/127bcc0ff509b57ee972ac949d48b579b7fe7f07))
* **dev:** bump aegir from 40.0.13 to 41.0.0 ([#39](https://github.com/ipfs/helia-delegated-routing-v1-http-api/issues/39)) ([c01a33e](https://github.com/ipfs/helia-delegated-routing-v1-http-api/commit/c01a33eecf137c6773cf9b34ca05c12f18d04b09))

## [@helia/routing-v1-http-api-client-v1.0.2](https://github.com/ipfs/helia-routing-v1-http-api/compare/@helia/routing-v1-http-api-client-v1.0.1...@helia/routing-v1-http-api-client-v1.0.2) (2023-10-07)


### Dependencies

* **dev:** bump aegir from 40.0.13 to 41.0.0 ([#39](https://github.com/ipfs/helia-routing-v1-http-api/issues/39)) ([c01a33e](https://github.com/ipfs/helia-routing-v1-http-api/commit/c01a33eecf137c6773cf9b34ca05c12f18d04b09))

## [@helia/routing-v1-http-api-client-v1.0.1](https://github.com/ipfs/helia-routing-v1-http-api/compare/@helia/routing-v1-http-api-client-v1.0.0...@helia/routing-v1-http-api-client-v1.0.1) (2023-09-14)


### Dependencies

* bump helia from 1.3.12 to 2.0.1 ([#26](https://github.com/ipfs/helia-routing-v1-http-api/issues/26)) ([9160281](https://github.com/ipfs/helia-routing-v1-http-api/commit/9160281a11058a36ff03962fb89d575a88ac901c))
* **dev:** bump aegir from 39.0.13 to 40.0.8 ([#8](https://github.com/ipfs/helia-routing-v1-http-api/issues/8)) ([127bcc0](https://github.com/ipfs/helia-routing-v1-http-api/commit/127bcc0ff509b57ee972ac949d48b579b7fe7f07))

## @helia/routing-v1-http-api-client-v1.0.0 (2023-06-01)


### Documentation

* update readmes and package descriptions ([11934bc](https://github.com/ipfs/helia-routing-v1-http-api/commit/11934bc9c482b87e8303ea4393c49c7f1c029bd9))


### Trivial Changes

* fix deps ([9aa177d](https://github.com/ipfs/helia-routing-v1-http-api/commit/9aa177d038cc30bb6949624c8cc9266cc77364db))
