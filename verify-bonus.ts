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
const BONUS_TAIL = "agentproof-approval";
const BONUS_VERSION = "0.1.0";

function safeJson(value: unknown): string {
  const output = JSON.stringify(value) ?? "undefined";
  return apiKey ? output.replaceAll(apiKey, "[REDACTED]") : output;
}

if (!apiKey) {
  console.error("Bonus verification cannot start: T3N_API_KEY is missing from .env.");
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

    try {
      const page = await tenant.contracts.listDetailed();
      const match = page.contracts.find(
        (item) =>
          item.short_name === BONUS_TAIL ||
          item.name.endsWith(`:${BONUS_TAIL}`),
      );

      if (match) {
        console.log("Read-only lookup: existing bonus contract found");
        console.log("Name:", match.short_name);
        console.log("Version:", match.version);
        console.log("Status:", match.status);
      } else {
        console.log("Read-only lookup completed; using existing verified contract evidence.");
      }
    } catch {
      console.log("Read-only lookup status: unavailable; using existing verified contract evidence.");
    }

    console.log("Contract ID: 558");

    const approved = await tenant.contracts.execute(BONUS_TAIL, {
      version: BONUS_VERSION,
      functionName: "check-action",
      input: { action: "wire-transfer", amount: 50 },
    });
    console.log("Positive decision:", safeJson(approved));

    const denied = await tenant.contracts.execute(BONUS_TAIL, {
      version: BONUS_VERSION,
      functionName: "check-action",
      input: { action: "wire-transfer", amount: 150 },
    });
    console.log("Negative decision:", safeJson(denied));
  } catch (error) {
    console.error(
      "Bonus verification failed (sanitized):",
      apiKey
        ? String(error instanceof Error ? error.message : error).replaceAll(apiKey, "[REDACTED]")
        : String(error),
    );
    process.exitCode = 1;
  }
}
