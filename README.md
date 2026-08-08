# AgentProof T3N

A Terminal 3 T3N testnet implementation covering authenticated agent onboarding, Rust/WASI TEE contract deployment, real contract execution, integration feedback, and a confidential approval-policy use case.

## Results

| Requirement | Result | Evidence |
| --- | --- | --- |
| Terminal 3 signup | PASS | [01-claim-success.png](screenshots/01-claim-success.png) |
| Quickstart authentication | PASS | [02-quickstart-authenticated.png](screenshots/02-quickstart-authenticated.png) |
| Test-credit allocation | PASS via signup UI; 20,000 displayed | [01-claim-success.png](screenshots/01-claim-success.png) |
| Programmatic balance lookup | BUG OBSERVED: `Invalid character` | [07-balance-parsing-bug.png](screenshots/07-balance-parsing-bug.png), [docs/BUGS.md](docs/BUGS.md) |
| Rust tests | PASS, 7/7 | [03-rust-tests-wasm-build.png](screenshots/03-rust-tests-wasm-build.png) |
| `wasm32-wasip2` build | PASS | [03-rust-tests-wasm-build.png](screenshots/03-rust-tests-wasm-build.png) |
| Reference contract registration | PASS, ID 557 | [04-reference-contract-557.png](screenshots/04-reference-contract-557.png) |
| Reference external flight happy path | PARTIAL: Duffel credential/egress prerequisite | [06-reference-invocation.png](screenshots/06-reference-invocation.png) |
| Bonus approval-policy contract | PASS, ID 558 | [05-agentproof-approval-558.png](screenshots/05-agentproof-approval-558.png) |
| Bonus positive case | PASS | [05-agentproof-approval-558.png](screenshots/05-agentproof-approval-558.png) |
| Bonus negative case | PASS | [05-agentproof-approval-558.png](screenshots/05-agentproof-approval-558.png) |

The public submission narrative is in [docs/SUBMISSION.md](docs/SUBMISSION.md). Engineering details are in [docs/WALKTHROUGH.md](docs/WALKTHROUGH.md), reproduced issues are in [docs/BUGS.md](docs/BUGS.md), and developer feedback is in [docs/FEEDBACK.md](docs/FEEDBACK.md).

## Evidence

### 1. Identity and test credits

![Terminal 3 claim](screenshots/01-claim-success.png)

The Terminal 3 claim page displayed the provisioned `did:t3n` identity and 20,000 test credits. The API key is masked in the image.

### 2. Authenticated Quickstart

![Authenticated Quickstart](screenshots/02-quickstart-authenticated.png)

The official SDK Quickstart authenticated successfully and printed the session-derived DID.

### 3. Rust tests and WASM build

![Rust tests and WASM build](screenshots/03-rust-tests-wasm-build.png)

The official Rust contract passed 7 native tests and produced the 197,904-byte `z_tenant_flight.wasm` component.

### 4. Reference contract registration

![Reference contract 557](screenshots/04-reference-contract-557.png)

This image preserves the genuine existing registration evidence for `agentproof-flight`, contract ID 557. The attempted read-only lookup was unavailable; the image does not misrepresent it as a live read-back query.

### 5. Reference contract execution

![Reference invocation](screenshots/06-reference-invocation.png)

The registered contract was reached. `search-offers` reported the missing `duffel_api_key` prerequisite, while `book-offer` rejected missing `passenger_id`. This is partial execution evidence, not a successful flight search or booking.

### 6. Bonus approval-policy use case

![Bonus approval-policy contract 558](screenshots/05-agentproof-approval-558.png)

Contract 558 returned both `approved: true` and `approved: false` decisions. The private threshold was not printed.

### 7. SDK balance parsing issue

![Balance parsing bug](screenshots/07-balance-parsing-bug.png)

SDK 4.30.0's `t3n.getBalance()` path reproduced the sanitized `Invalid character` error. This does not contradict the separate claim-page allocation evidence.

## Architecture

```text
Terminal 3 signup
    ↓
did:t3n identity
    ↓
@terminal3/t3n-sdk
    ↓
T3N testnet
    ↓
Rust/WASI TEE contracts
```

Reference contract: `Terminal-3/z-tenant-flight`, `agentproof-flight`, ID `557`.

Bonus contract: `agentproof-approval`, approval-policy, ID `558`.

## Quickstart

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
npm install
npm run quickstart
```

Set only your own value in `.env`:

```text
T3N_API_KEY=<your own Terminal 3 testnet key>
```

Never publish `.env` or paste the key into screenshots. The runner selects `testnet`, authenticates, and prints only the session-derived DID. SDK 4.30.0 required a testnet-only trust-anchor workaround because the public Quickstart and live trust-manifest configuration did not align; see [docs/BUGS.md](docs/BUGS.md).

Useful evidence-only commands, which do not register contracts:

```powershell
npm run lookup
npm run verify-reference
npm run verify-bonus
npm run verify-balance
```

`npm run deploy` is the registration flow and should not be rerun merely to reproduce screenshots.

## Reference Contract

The official sibling repository is [Terminal-3/z-tenant-flight](https://github.com/Terminal-3/z-tenant-flight), version 0.4.1. It was built as a Rust `wasm32-wasip2` component; 7 native tests passed and the artifact is 197,904 bytes.

The reference contract registered successfully as `agentproof-flight`, ID 557. Real calls reached the contract. The external flight happy path is **PARTIAL** because no Duffel credential or corresponding outbound egress authorization was provided or obtained. Successful flight search and booking are not claimed.

## Bonus Use Case

The approval-policy contract gives an agent a practical authorization boundary: the agent requests an action and receives only an approval decision, while the private threshold remains inside the protected execution flow and is not printed in normal output.

The real testnet evidence shows:

- Contract ID 558.
- Positive `wire-transfer` decision: `approved: true`.
- Negative `wire-transfer` decision: `approved: false`.

This is a testnet demonstration using T3N's documented protected/private-map behavior. It is not a production-readiness claim or a stronger confidentiality guarantee than Terminal 3 documents.

## Bugs and Developer Feedback

See [docs/BUGS.md](docs/BUGS.md) for independently reproduced issues with environments, reproduction steps, errors, workarounds, classifications, and impacts. See [docs/FEEDBACK.md](docs/FEEDBACK.md) for actionable Terminal 3 developer feedback.

## Reproduction

```powershell
npm install
npm run quickstart
npm run verify-reference
npm run verify-bonus
npm run verify-balance
```

Build the official sibling contract in the existing WSL environment:

```bash
cd /mnt/c/Users/timot/Desktop/2026/CONTRACTS/z-tenant-flight
cargo test --lib --target x86_64-unknown-linux-gnu --offline
cargo build --target wasm32-wasip2 --release --offline
```

## Security

- `.env` is excluded and never committed.
- The API key is loaded at runtime and never logged.
- No production network was used.
- No real-money action was performed.
- No private approval threshold was printed by the demonstrated use case.
- The screenshots were visually audited for keys, headers, tokens, and private values.

## Limitations

- No Duffel API credentials were provided or obtained.
- The reference external flight-search/booking happy path is therefore not claimed.
- SDK 4.30.0 programmatic balance parsing failed with `Invalid character`.
- The Terminal 3 signup UI separately displayed the 20,000 test-credit allocation.
