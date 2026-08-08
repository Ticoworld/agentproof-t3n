# AgentProof T3N

## Summary

Completed Terminal 3 ADK onboarding and the Rust/WASI TEE workflow on T3N testnet, documented reproducible SDK/integration issues, and went beyond the reference contract with a confidential approval-policy use case that returned both approval and denial decisions.

## Links

- Google Doc: `GOOGLE_DOC_URL`
- GitHub: https://github.com/Ticoworld/agentproof-t3n

## Highlights

- Terminal 3 identity and 20,000 test-credit onboarding completed through the signup UI.
- Quickstart authentication passed with a session-derived `did:t3n` identity.
- `z-tenant-flight` v0.4.1 built and tested: 7/7 native tests passed.
- Official WASM component compiled for `wasm32-wasip2`.
- Reference contract registered as `agentproof-flight`, ID `557`.
- Bonus approval-policy contract registered as ID `558`.
- Positive and negative bonus decisions verified.
- Independently observed SDK/platform issues documented, including the SDK 4.30.0 balance parsing error.

## Limitations

The reference Duffel flight happy path remains dependent on external Duffel credentials and T3N egress requirements and is not claimed as completed.
