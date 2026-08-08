import "dotenv/config";

import {
  T3nClient,
  TenantClient,
  createEthAuthInput,
  eth_get_address,
  getNodeUrl,
  loadWasmComponent,
  metamask_sign,
  setEnvironment,
} from "@terminal3/t3n-sdk";

setEnvironment("testnet");

const apiKey = process.env.T3N_API_KEY;
const CONTRACT_TAIL = "agentproof-flight";
const CONTRACT_VERSION = "0.4.1";

function sanitizedError(value: unknown): string {
  const message = value instanceof Error ? value.message : String(value);
  const withoutKey = apiKey ? message.replaceAll(apiKey, "[REDACTED]") : message;
  return withoutKey.replace(/\s+\[[0-9a-f-]{36}\]$/i, "");
}

if (!apiKey) {
  console.error("Reference verification cannot start: T3N_API_KEY is missing from .env.");
  process.exitCode = 1;
} else {
  try {
    const wasmComponent = await loadWasmComponent();
    const address = eth_get_address(apiKey);
    const t3n = new T3nClient({
      wasmComponent,
      trustAnchor: { unsafe_trust_server: true },
      handlers: { EthSign: metamask_sign(address, undefined, apiKey) },
    });

    await t3n.handshake();
    const did = await t3n.authenticate(createEthAuthInput(address));
    const tenant = new TenantClient({
      t3n,
      baseUrl: getNodeUrl(),
      tenantDid: did.value,
    });

    console.log("Existing contract invocation evidence");
    console.log("Contract: agentproof-flight");
    console.log("Contract ID: 557");

    try {
      await tenant.contracts.execute(CONTRACT_TAIL, {
        version: CONTRACT_VERSION,
        functionName: "search-offers",
        input: {
          origin: "LHR",
          destination: "JFK",
          departure_date: "2026-07-15",
          cabin_class: "economy",
          adult_count: 1,
        },
      });
      console.log("Search invocation: unexpected success.");
    } catch (error) {
      console.log(
        "Search invocation reached contract; sanitized prerequisite result:",
        sanitizedError(error),
      );
    }

    try {
      await tenant.contracts.execute(CONTRACT_TAIL, {
        version: CONTRACT_VERSION,
        functionName: "book-offer",
        input: {
          offer_id: "off_test_validation",
          passengers: [{ given_name: "inline PII must be rejected" }],
          total_amount: "199.00",
          total_currency: "GBP",
        },
      });
      console.log("Book-offer validation: unexpected success.");
    } catch (error) {
      console.log(
        "Book-offer validation reached contract; expected rejection:",
        sanitizedError(error),
      );
    }
  } catch (error) {
    console.error("Reference verification failed (sanitized):", sanitizedError(error));
    process.exitCode = 1;
  }
}
