# Reproduced Bugs and Integration Issues

All entries were reproduced on 2026-08-08 in Windows 11 Pro with Node 22.14.0, npm 11.7.0, `@terminal3/t3n-sdk` 4.30.0, and T3N `testnet`. The private API key, authorization headers, and private map values are intentionally omitted.

## B-001 — Current Quickstart omits a required SDK 4.30.0 trust anchor

- **Severity/impact:** High for first-run onboarding; the published Quickstart fails before authentication with the installed SDK unless an undocumented configuration is added.
- **Environment:** Windows 11 Pro; Node 22.14.0; npm 11.7.0; T3N `testnet`.
- **SDK version:** `@terminal3/t3n-sdk` 4.30.0.
- **Steps to reproduce:** Install SDK 4.30.0; follow the public Quickstart connect/authenticate example; select `testnet`; omit `trustAnchor`; run the ESM/tsx script with a valid local key.
- **Expected:** Handshake and authentication return a `did:t3n:...` value.
- **Actual:** Runtime fails before a usable session is returned.
- **Sanitized error:** `Cannot read properties of undefined (reading 'unsafe_trust_server')`.
- **Reproduction rate:** 1/1 initial reproduction with the unmodified public Quickstart pattern.
- **Diagnostics attempted:** Verified package version and exports; inspected the installed `T3nClientConfig` declaration; confirmed the runtime reads `unsafe_trust_server` from `trustAnchor;` checked local key presence without printing it.
- **Workaround:** Use the explicit `{ unsafe_trust_server: true }` opt-out on `testnet` only. Authentication then succeeds.
- **Classification:** **BUG OBSERVED — documentation/SDK compatibility mismatch.**
- **Suggested improvement:** Publish the exact `T3nClient` configuration required by the released SDK and provide a secure trust-manifest configuration path.

## B-002 — Testnet trust-manifest retrieval is unavailable or method-mismatched

- **Severity/impact:** High for normal attestation verification; the trust-manifest path could not be used on the testnet node during this run.
- **Environment:** Windows 11 Pro; Node 22.14.0; npm 11.7.0; T3N `testnet`.
- **SDK version:** `@terminal3/t3n-sdk` 4.30.0.
- **Steps to reproduce:** Import `fetchTrustedManifest`; call `fetchTrustedManifest("testnet")`; separately inspect the endpoint behavior with a direct request containing no private values.
- **Expected:** A trusted testnet manifest is returned for secure handshake verification.
- **Actual:** The SDK request failed with HTTP 405; the direct POST reported missing provider configuration.
- **Sanitized error:** `Trust manifest request .../api/trust-manifest failed: 405 Method Not Allowed`; direct POST: `Provider config not found for: trust-manifest`.
- **Reproduction rate:** 1/1 SDK call and 1/1 direct endpoint check.
- **Diagnostics attempted:** Inspected the endpoint response method behavior; compared SDK helper behavior with the direct request; confirmed the failure occurred before contract registration and was independent of contract WASM.
- **Workaround:** Use the explicit testnet-only trust opt-out in the runner. No production workaround is claimed.
- **Classification:** **BUG OBSERVED — testnet trust-provider/configuration or SDK endpoint-method mismatch.**
- **Suggested improvement:** Provision and document the testnet trust-manifest provider, or make the SDK's expected method and endpoint contract explicit.

## B-003 — Published setup example names an unavailable `TenantClient.me()` method

- **Severity/impact:** Medium developer friction; the published tenant setup snippet fails at the tenant-information step with the installed SDK.
- **Environment:** Windows 11 Pro; Node 22.14.0; npm 11.7.0; authenticated T3N `testnet` session.
- **SDK version:** `@terminal3/t3n-sdk` 4.30.0.
- **Steps to reproduce:** Construct `TenantClient` after authentication; follow the published setup example and call `await tenant.me()`; inspect the installed runtime prototype and declarations.
- **Expected:** The documented `tenant.me()` call returns tenant session information.
- **Actual:** `TenantClient.prototype` has no `me` method; the installed working path is `await tenant.tenant.me()`.
- **Sanitized error/observation:** `TypeError: tenant.me is not a function`; installed namespace exposes `tenant.tenant.me()`.
- **Reproduction rate:** 1/1 runtime/API-surface inspection.
- **Diagnostics attempted:** Inspected the runtime prototype and TypeScript declarations; used `tenant.tenant.me()` and confirmed the tenant status call succeeded.
- **Workaround:** Use `await tenant.tenant.me()` with SDK 4.30.0.
- **Classification:** **BUG OBSERVED — documentation/SDK API-surface mismatch, not an external-prerequisite failure.**
- **Suggested improvement:** Align the setup documentation with the published SDK's actual method surface and add a versioned compatibility note.

## B-004 — `getBalance()` returns an SDK parse error after authentication

- **Severity/impact:** Medium; the signup UI allocation can be shown, but a numeric balance cannot be independently reported through SDK 4.30.0.
- **Environment:** Windows 11 Pro; Node 22.14.0; npm 11.7.0; T3N `testnet`; authenticated session.
- **SDK version:** `@terminal3/t3n-sdk` 4.30.0.
- **Call:** `t3n.getBalance()`.
- **Steps to reproduce:** Authenticate with the Quickstart; call `t3n.getBalance()`; repeat in a second deployment attempt. The evidence-only reproduction is `npm run verify-balance`.
- **Expected:** A balance object returns available/reserved credit fields.
- **Actual:** The SDK rejects the live response before a numeric balance can be read.
- **Sanitized error:** `Invalid character`.
- **Reproduction rate:** 2/2 deployment attempts; the evidence-only balance helper reproduced the same error.
- **Diagnostics attempted:** Confirmed authentication and tenant setup immediately before the call; inspected installed balance declarations; suppressed all key, header, raw-response, and balance-value output.
- **Workaround:** Catch the error and report the claim-page allocation separately. The signup UI displayed 20,000 test credits; this does not prove a programmatic balance lookup.
- **Classification:** **BUG OBSERVED — SDK/live-response encoding or parsing mismatch.**
- **Suggested improvement:** Align the live balance response encoding with SDK 4.30.0 decoding and add a minimal testnet balance example.

## External prerequisites and expected behavior, not bugs

- `search-offers` returning `duffel_api_key not found` is expected contract behavior when the private `secrets` map lacks a Duffel credential. No credential was obtained or fabricated.
- A corresponding T3N egress/user grant for `api.duffel.com` is an external prerequisite for the reference contract's outbound path. Its absence is not classified as an SDK/platform bug.
- `book-offer` rejecting missing `passenger_id` is expected contract validation behavior, not a bug.
- The absent native Windows MSVC linker was local setup friction; the official build succeeded in existing WSL Ubuntu.
