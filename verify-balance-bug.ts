import "dotenv/config";

import { readFile } from "node:fs/promises";

import {
  T3nClient,
  createEthAuthInput,
  eth_get_address,
  loadWasmComponent,
  metamask_sign,
  setEnvironment,
} from "@terminal3/t3n-sdk";

setEnvironment("testnet");

const apiKey = process.env.T3N_API_KEY;

if (!apiKey) {
  console.error("Balance bug reproduction cannot start: T3N_API_KEY is missing from .env.");
  process.exitCode = 1;
} else {
  try {
    const lockfile = JSON.parse(await readFile("package-lock.json", "utf8")) as {
      packages?: Record<string, { version?: string }>;
    };
    const sdkVersion = lockfile.packages?.["node_modules/@terminal3/t3n-sdk"]?.version ?? "unknown";
    console.log("SDK version:", sdkVersion);
    console.log("Balance-query step: t3n.getBalance()");

    const wasmComponent = await loadWasmComponent();
    const address = eth_get_address(apiKey);
    const t3n = new T3nClient({
      wasmComponent,
      trustAnchor: { unsafe_trust_server: true },
      handlers: { EthSign: metamask_sign(address, undefined, apiKey) },
    });

    await t3n.handshake();
    await t3n.authenticate(createEthAuthInput(address));

    try {
      await t3n.getBalance();
      console.log("Balance query returned successfully; balance values withheld.");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.log(
        "Sanitized error:",
        message.includes("Invalid character") ? "Invalid character" : "SDK balance-query error (details withheld)",
      );
    }
  } catch {
    console.error("Balance bug reproduction failed before the balance-query result; details withheld.");
    process.exitCode = 1;
  }
}
