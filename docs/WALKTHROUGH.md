# T3N Bounty Engineering Checklist

Verified on 2026-08-08 against T3N `testnet`.

| Step | Status | Evidence |
| --- | --- | --- |
| Terminal 3 signup and identity provisioning | PASS | [01-claim-success.png](../screenshots/01-claim-success.png) |
| 20,000 test-credit allocation displayed by signup UI | PASS | [01-claim-success.png](../screenshots/01-claim-success.png) |
| SDK 4.30.0 programmatic balance query | BUG OBSERVED | [07-balance-parsing-bug.png](../screenshots/07-balance-parsing-bug.png) |
| SDK Quickstart handshake and authentication | PASS | [02-quickstart-authenticated.png](../screenshots/02-quickstart-authenticated.png) |
| Session-derived tenant DID | PASS | [02-quickstart-authenticated.png](../screenshots/02-quickstart-authenticated.png) |
| Official `z-tenant-flight` v0.4.1 source/build | PASS | [03-rust-tests-wasm-build.png](../screenshots/03-rust-tests-wasm-build.png) |
| Native Rust tests | PASS — 7 passed, 0 failed | [03-rust-tests-wasm-build.png](../screenshots/03-rust-tests-wasm-build.png) |
| `wasm32-wasip2` release artifact | PASS | [03-rust-tests-wasm-build.png](../screenshots/03-rust-tests-wasm-build.png) |
| `agentproof-flight` registration, contract ID 557 | PASS | [04-reference-contract-557.png](../screenshots/04-reference-contract-557.png) |
| Reference `search-offers` execution | PARTIAL — contract reached; Duffel prerequisite missing | [06-reference-invocation.png](../screenshots/06-reference-invocation.png) |
| Reference `book-offer` validation | PASS — missing `passenger_id` rejected | [06-reference-invocation.png](../screenshots/06-reference-invocation.png) |
| External Duffel flight happy path | BLOCKED — external credential/egress prerequisite | [06-reference-invocation.png](../screenshots/06-reference-invocation.png) |
| Bonus approval-policy registration, contract ID 558 | PASS | [05-agentproof-approval-558.png](../screenshots/05-agentproof-approval-558.png) |
| Bonus positive decision | PASS — `approved: true` | [05-agentproof-approval-558.png](../screenshots/05-agentproof-approval-558.png) |
| Bonus negative decision | PASS — `approved: false` | [05-agentproof-approval-558.png](../screenshots/05-agentproof-approval-558.png) |

## Evidence boundary

The onboarding, authentication, Rust build, contract registration, TEE dispatch, and bonus use case are evidenced by real results. The reference flight contract's external Duffel-dependent happy path is not claimed because its external credential and outbound authorization prerequisites were unavailable.
