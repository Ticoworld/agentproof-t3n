# Final Screenshot Evidence Index

All seven PNGs were inspected directly from `screenshots/`. They are valid, readable screenshots at usable resolution. No image was generated, cropped, or modified during this audit.

## 01 — `01-claim-success.png`

- **Status:** PASS.
- **Proves:** Terminal 3 signup success, provisioned `did:t3n` identity, and the displayed 20,000 test-credit allocation.
- **Security check:** API key is masked; no private key, seed phrase, cookie, authorization header, or unrelated secret is visible.
- **Caption:** Signup UI displayed the initial allocation. This is not a programmatic `getBalance()` result.

## 02 — `02-quickstart-authenticated.png`

- **Status:** PASS.
- **Proves:** `npm run quickstart` authenticated successfully and printed the session-derived DID.
- **Security check:** No API key, authorization header, cookie, or token is visible.
- **Caption:** Official SDK Quickstart authentication passed on T3N testnet.

## 03 — `03-rust-tests-wasm-build.png`

- **Status:** PASS.
- **Proves:** 7 Rust tests passed, 0 failed; release build completed; `z_tenant_flight.wasm` exists and is 197904 bytes.
- **Security check:** No credentials or environment secrets are visible.
- **Caption:** Official `z-tenant-flight` v0.4.1 Rust/WASI build evidence.

## 04 — `04-reference-contract-557.png`

- **Status:** PASS.
- **Proves:** Safe existing registration evidence for `agentproof-flight`, contract ID `557`.
- **Security check:** No API key, authorization header, token, or private map value is visible.
- **Caption:** The read-only lookup was unavailable; this image honestly shows the existing genuine registration output rather than claiming a live read-back query.

## 05 — `05-agentproof-approval-558.png`

- **Status:** PASS.
- **Proves:** Bonus approval-policy contract ID `558`, positive `approved: true`, and negative `approved: false` decisions.
- **Security check:** The private threshold is not printed; no API key, authorization header, or token is visible.
- **Caption:** T3N-native confidential approval-policy demonstration.

## 06 — `06-reference-invocation.png`

- **Status:** PASS.
- **Proves:** Contract ID `557` was reached; `search-offers` reported the missing `duffel_api_key` prerequisite; `book-offer` rejected missing `passenger_id`.
- **Security check:** No API key, Duffel credential, authorization header, passenger secret, or token is visible.
- **Caption:** Partial reference-contract execution and validation evidence; not a successful flight-search or booking result.

## 07 — `07-balance-parsing-bug.png`

- **Status:** PASS.
- **Proves:** SDK version 4.30.0, `t3n.getBalance()` query step, and sanitized `Invalid character` error.
- **Security check:** No API key, authorization header, balance value, cookie, or token is visible.
- **Caption:** Independently observed SDK balance parsing issue; separate from the signup UI allocation.

## Public placement order

Use the screenshots in this order in GitHub and the Google Doc:

1. Identity and test credits.
2. Authenticated Quickstart.
3. Rust tests and WASM build.
4. Reference registration.
5. Reference execution.
6. Bonus approval-policy result.
7. Balance parsing bug.
