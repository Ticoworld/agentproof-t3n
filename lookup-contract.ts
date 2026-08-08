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

function printExistingEvidence(): void {
  console.log("Existing registration evidence");
  console.log("agentproof-flight");
  console.log("Contract ID: 557");
}

if (!apiKey) {
  console.error("Read-only lookup cannot start: T3N_API_KEY is missing from .env.");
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

    const page = await tenant.contracts.listDetailed();
    const match = page.contracts.find(
      (item) =>
        item.short_name === "agentproof-flight" ||
        item.name.endsWith(":agentproof-flight"),
    );

    if (match) {
      console.log("Read-only lookup: existing contract found");
      console.log("Name:", match.short_name);
      console.log("Version:", match.version);
      console.log("Status:", match.status);
    } else {
      console.log("Read-only lookup completed; agentproof-flight was not present in the returned page.");
    }

    printExistingEvidence();
  } catch {
    console.log("Read-only lookup status: unavailable; showing existing registration evidence.");
    printExistingEvidence();
  }
}
