# Terminal 3 Developer Feedback

This feedback is based only on the 2026-08-08 Windows 11 Pro / T3N `testnet` run with Node 22.14.0, npm 11.7.0, Rust/Cargo 1.97.1 in WSL Ubuntu, and `@terminal3/t3n-sdk` 4.30.0.

## What worked well

- The signup UI displayed the 20,000 test-credit allocation and provisioned a usable testnet identity.
- The SDK's WASM loading, handshake, and authenticated Quickstart worked after the trust-anchor compatibility workaround.
- The session-derived DID could be passed into the tenant client.
- The official Rust/WASI reference contract built successfully in existing WSL Ubuntu and exposed inspectable WIT interfaces.
- Contract registration and real dispatch worked, returning useful contract errors for missing external secrets and invalid input.
- Private KV plus explicit map ACLs enabled a small approval-policy use case without external HTTP.

## Developer friction

- The standalone Windows Rust installation and rustup-managed MSVC toolchain were separate; the native MSVC linker was unavailable. Existing WSL Ubuntu provided a working build path without installing another toolchain.
- `rustup target list --installed` was misleading when Cargo on PATH came from the separate standalone compiler.
- The reference flight contract requires external Duffel credentials and outbound authorization, so its happy path cannot be completed from only the T3N onboarding key.

## Documentation clarity

- The public Quickstart omits the `trustAnchor` required by SDK 4.30.0 types/runtime.
- The setup example shows `tenant.me()`, while the installed SDK exposes `tenant.tenant.me()`.
- The SDK package README and current docs describe environment names inconsistently; the installed SDK and current flow use explicit `testnet`.
- The reference repository README labels itself v0.3.0 while its Cargo metadata and source are v0.4.1.
- The Rust setup documentation would benefit from a Windows note covering separate Rust installations and the MSVC linker requirement.

## SDK behavior

- `fetchTrustedManifest("testnet")` reached a live endpoint that returned `405 Method Not Allowed`; a direct request reported missing trust-manifest provider configuration.
- `t3n.getBalance()` returned `Invalid character` twice after successful authentication, preventing a numeric balance report.
- Published Quickstart examples should be tested against the released package version before publication.

## Contract workflow

- The build → register → invoke sequence is clear once the SDK/runtime mismatches are resolved.
- The reference flight example would be easier to validate in an onboarding bounty with a no-external-credential sample or clearly labeled mock mode.
- Contract errors were useful and distinguishable: missing private secret, missing required input field, and successful bonus decisions all surfaced cleanly.

## Suggested improvements

1. Publish the exact SDK 4.30.0 trust-anchor and `TenantClient` configuration.
2. Repair or document the testnet trust-manifest endpoint configuration.
3. Align `getBalance()` response encoding and SDK decoding, with a tested example.
4. Provide a no-external-credential contract example for first-run onboarding.
5. Keep reference repository README and Cargo version labels synchronized.
