# Terminal 3 ADK Testnet Submission

## Summary

AgentProof completed Terminal 3 T3N testnet onboarding, authenticated the official SDK Quickstart, built the official Rust/WASI reference contract, registered it, and reached it through real contract execution. The submission also documents independently reproduced SDK/platform friction, including the balance parsing issue.

The reference flight contract's external Duffel-dependent happy path remains **PARTIAL** because the required external credential and outbound authorization were unavailable. A separate T3N-native approval-policy contract completed the bonus use case with verified approval and denial decisions while the private threshold remained absent from normal output.

## Completion Matrix

| Area | Result | Evidence |
| --- | --- | --- |
| Terminal 3 signup and identity | PASS | [01-claim-success.png](../screenshots/01-claim-success.png) |
| Test-credit allocation | PASS via signup UI; 20,000 displayed | [01-claim-success.png](../screenshots/01-claim-success.png) |
| Programmatic balance lookup | BUG OBSERVED: `Invalid character` | [07-balance-parsing-bug.png](../screenshots/07-balance-parsing-bug.png) |
| Quickstart authentication | PASS | [02-quickstart-authenticated.png](../screenshots/02-quickstart-authenticated.png) |
| Rust tests | PASS, 7/7 | [03-rust-tests-wasm-build.png](../screenshots/03-rust-tests-wasm-build.png) |
| WASM build | PASS, `wasm32-wasip2` | [03-rust-tests-wasm-build.png](../screenshots/03-rust-tests-wasm-build.png) |
| Reference registration | PASS, ID 557 | [04-reference-contract-557.png](../screenshots/04-reference-contract-557.png) |
| Reference flight happy path | PARTIAL / external credential and egress blocked | [06-reference-invocation.png](../screenshots/06-reference-invocation.png) |
| Bonus approval-policy contract | PASS, ID 558 | [05-agentproof-approval-558.png](../screenshots/05-agentproof-approval-558.png) |

## 1. Onboarding and Identity

![Terminal 3 claim success](../screenshots/01-claim-success.png)

The Terminal 3 signup/claim UI displayed the provisioned `did:t3n` identity and 20,000 test credits. The API key is masked in the screenshot and is not part of this repository.

This allocation is UI evidence. It must not be described as a successful SDK `getBalance()` lookup; the separate balance query produced the observed `Invalid character` error described in section 7.

## 2. Quickstart Authentication

![Quickstart authentication](../screenshots/02-quickstart-authenticated.png)

The official Quickstart authenticated against T3N `testnet` using `@terminal3/t3n-sdk` 4.30.0 and printed:

```text
Connected as: did:t3n:657e1bace6879b075dee6d8fd4723bc177232ae6
```

The DID was returned by authentication and is not an API secret.

## 3. Rust TEE Contract

![Rust tests and WASM build](../screenshots/03-rust-tests-wasm-build.png)

The official [Terminal-3/z-tenant-flight](https://github.com/Terminal-3/z-tenant-flight) reference contract, version 0.4.1, was built in the existing WSL Ubuntu environment.

- Native Rust tests: 7 passed, 0 failed.
- Target: `wasm32-wasip2`.
- Artifact: `z_tenant_flight.wasm`.
- Artifact size: 197,904 bytes.

## 4. Contract Registration

![Reference contract registration](../screenshots/04-reference-contract-557.png)

The official artifact was registered as:

- Name: `agentproof-flight`.
- Contract ID: `557`.
- Version: `0.4.1`.

The screenshot preserves the genuine existing registration output. The attempted read-only lookup was unavailable, so it is not presented as a live read-back query.

## 5. Reference Contract Testing

![Reference contract invocation](../screenshots/06-reference-invocation.png)

The existing contract was reached through real T3N invocation:

- `search-offers` reached the contract and reported that `duffel_api_key` was missing from the private `secrets` map.
- `book-offer` reached contract-side validation and rejected missing `passenger_id`.

This result is **PARTIAL**. No Duffel API credential was provided or obtained, no egress control was bypassed, and no successful flight search or booking is claimed. The missing Duffel credential and egress grant are external prerequisites, not classified as platform bugs.

## 6. Bonus Use Case

![Bonus approval-policy contract](../screenshots/05-agentproof-approval-558.png)

### AgentProof Confidential Approval Policy

The separate T3N-native approval-policy contract was registered as contract ID `558`. An agent submits an action and amount; the protected execution flow evaluates the request against a private policy and returns only the decision needed to continue.

Verified results:

- Positive action: `{"approved":true,"action":"wire-transfer"}`.
- Negative action: `{"approved":false,"action":"wire-transfer"}`.

The private threshold was not printed or returned in normal output. This is a testnet demonstration of T3N's documented protected/private-map behavior, not a production-readiness claim or a stronger confidentiality guarantee than Terminal 3 documents.

## 7. Bugs Found

![Balance parsing bug](../screenshots/07-balance-parsing-bug.png)

The independently reproduced balance issue is:

- SDK: `@terminal3/t3n-sdk` 4.30.0.
- Call: `t3n.getBalance()`.
- Observed error: `Invalid character`.
- Classification: **BUG OBSERVED — SDK/live-response parsing mismatch**.

The full reproductions, diagnostics, workarounds, and suggested improvements are in [BUGS.md](BUGS.md). The claim-page allocation and programmatic balance result are deliberately reported as separate facts.

## 8. Developer Feedback

[FEEDBACK.md](FEEDBACK.md) records what worked, Windows/Rust friction, documentation mismatches, SDK behavior, contract workflow observations, and actionable improvements for Terminal 3.

## 9. Security

- `.env` is ignored and untracked.
- The private API key is never included in source, documentation, screenshots, or logs committed to the repository.
- No authorization header or token is shown in the evidence images.
- The private approval threshold is not printed by the demonstrated use case.
- All network operations used T3N `testnet`; no production network was selected.
- No real-money action was performed.

## 10. Limitations

- No Duffel API credentials were provided or obtained.
- The reference external flight-search/booking happy path is not claimed.
- Corresponding T3N outbound egress authorization was not available and was not bypassed.
- SDK 4.30.0 programmatic balance parsing failed with `Invalid character`.
- The signup UI separately displayed the 20,000 test-credit allocation.
- The approval-policy example is a testnet demonstration, not a production-readiness claim.

## 11. Public GitHub Repository

`PUBLIC_GITHUB_URL`

Replace this placeholder only after the repository is intentionally made public and the URL has been verified.

## 12. Evidence Index

1. `01-claim-success.png` — signup success, DID, and displayed 20,000 test credits.
2. `02-quickstart-authenticated.png` — authenticated Quickstart and session-derived DID.
3. `03-rust-tests-wasm-build.png` — 7/7 Rust tests, WASM release build, filename, and size.
4. `04-reference-contract-557.png` — existing registration evidence for contract ID 557.
5. `05-agentproof-approval-558.png` — bonus contract ID 558 with positive and negative decisions.
6. `06-reference-invocation.png` — real reference-contract prerequisite and validation results.
7. `07-balance-parsing-bug.png` — SDK 4.30.0 balance parsing issue.

## Google Doc assembly instructions

- Copy this document into Google Docs.
- Insert each screenshot at the indicated section.
- Use Heading 1 for the title and Heading 2 for numbered sections.
- Keep commands and output in monospace where practical.
- Put the verified public GitHub link near the top once available.
- Set sharing to **Anyone with the link / Viewer**.
- Verify the Google Doc link in a private/incognito window before submission.
- Do not upload `.env`, API keys, authorization headers, or unredacted browser data.
