import "dotenv/config";

import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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

const phase = process.argv[2] ?? "quickstart";
const T3N_API_KEY = process.env.T3N_API_KEY;
const projectRoot = dirname(fileURLToPath(import.meta.url));
const CONTRACT_TAIL = "agentproof-flight";
const CONTRACT_VERSION = process.env.T3N_CONTRACT_VERSION ?? "0.4.1";
const WASM_PATH = resolve(
  projectRoot,
  "../z-tenant-flight/target/wasm32-wasip2/release/z_tenant_flight.wasm",
);
const BONUS_WASM_PATH = resolve(
  projectRoot,
  "../agentproof-approval/target/wasm32-wasip2/release/agentproof_approval.wasm",
);
const BONUS_TAIL = "agentproof-approval";
const BONUS_VERSION = "0.1.0";

function sanitize(value: string): string {
  return T3N_API_KEY ? value.replaceAll(T3N_API_KEY, "[REDACTED]") : value;
}

function safeJson(value: unknown): string {
  return sanitize(JSON.stringify(value) ?? "undefined");
}

function printPublic(label: string, value: unknown): void {
  console.log(`${label}:`, safeJson(value));
}

async function printBalance(label: string, t3n: T3nClient): Promise<void> {
  try {
    const balance = await t3n.getBalance();
    const available = balance.available as unknown;
    const reserved = balance.reserved as unknown;
    printPublic(label, {
      available_base_units: available,
      available_type: typeof available,
      reserved_base_units: reserved,
      reserved_type: typeof reserved,
      credit_exhausted: balance.credit_exhausted,
    });
  } catch (error) {
    console.log(
      `${label} unavailable (sanitized SDK response error):`,
      sanitize(error instanceof Error ? error.message : String(error)),
    );
  }
}

if (!T3N_API_KEY) {
  console.error("Quickstart cannot start: T3N_API_KEY is missing from .env or the environment.");
  process.exitCode = 1;
} else if (!["quickstart", "deploy", "bonus"].includes(phase)) {
  console.error("Unknown phase. Use `quickstart`, `deploy`, or `bonus`.");
  process.exitCode = 1;
} else {
  try {
    const wasmComponent = await loadWasmComponent();
    const address = eth_get_address(T3N_API_KEY);

    const t3n = new T3nClient({
      wasmComponent,
      // SDK 4.30.0 requires this field, but the current public testnet
      // trust-manifest endpoint is not provisioned. Keep the explicit
      // development-only opt-out scoped to testnet; never use it in production.
      trustAnchor: { unsafe_trust_server: true },
      handlers: { EthSign: metamask_sign(address, undefined, T3N_API_KEY) },
    });

    await t3n.handshake();
    const did = await t3n.authenticate(createEthAuthInput(address));
    const tenantDid = did.value;

    console.log("Connected as:", tenantDid);

    if (phase === "deploy" || phase === "bonus") {
      const tenant = new TenantClient({
        t3n,
        baseUrl: getNodeUrl(),
        tenantDid,
      });

      if (phase === "bonus") {
        const bonusWasmBytes = await readFile(BONUS_WASM_PATH);
        const bonusRegistration = await tenant.contracts.register({
          tail: BONUS_TAIL,
          version: BONUS_VERSION,
          wasm: bonusWasmBytes,
        });
        printPublic("Bonus contract registration", {
          name: (bonusRegistration as { name?: unknown }).name,
          contract_id: (bonusRegistration as { contract_id?: unknown }).contract_id,
          version: BONUS_VERSION,
          wasm_path: BONUS_WASM_PATH,
          wasm_bytes: bonusWasmBytes.byteLength,
        });

        const bonusContractId = (bonusRegistration as { contract_id: number }).contract_id;
        try {
          await tenant.maps.create({
            tail: "approval-policy",
            visibility: "private",
            writers: { only: [bonusContractId] },
            readers: { only: [bonusContractId] },
          });
        } catch (error) {
          const message = sanitize(error instanceof Error ? error.message : String(error));
          if (!message.toLowerCase().includes("map already exists")) {
            throw error;
          }
        }

        // This private policy value is intentionally never printed or returned.
        await tenant.maps.entrySet("approval-policy", "max_amount", "100");
        console.log("Bonus policy: private threshold seeded into approval-policy.");

        const approved = await tenant.contracts.execute(BONUS_TAIL, {
          version: BONUS_VERSION,
          functionName: "check-action",
          input: { action: "wire-transfer", amount: 50 },
        });
        printPublic("Bonus positive invocation", approved);

        const denied = await tenant.contracts.execute(BONUS_TAIL, {
          version: BONUS_VERSION,
          functionName: "check-action",
          input: { action: "wire-transfer", amount: 150 },
        });
        printPublic("Bonus negative invocation", denied);
        console.log("Bonus output contains decision/action only; private threshold was not logged.");
      } else {

      const tenantInfo = await tenant.tenant.me();
      printPublic("Tenant session", {
        tenant: (tenantInfo as { tenant?: unknown }).tenant,
        status: (tenantInfo as { status?: unknown }).status,
      });
      console.log("TenantClient ready.");

      await printBalance("Testnet balance before deployment", t3n);

      const wasmBytes = await readFile(WASM_PATH);
      const registration = await tenant.contracts.register({
        tail: CONTRACT_TAIL,
        version: CONTRACT_VERSION,
        wasm: wasmBytes,
      });
      printPublic("Contract registration", {
        name: (registration as { name?: unknown }).name,
        contract_id: (registration as { contract_id?: unknown }).contract_id,
        version: CONTRACT_VERSION,
        wasm_path: WASM_PATH,
        wasm_bytes: wasmBytes.byteLength,
      });

      const contractId = (registration as { contract_id: number }).contract_id;
      try {
        await tenant.maps.create({
          tail: "secrets",
          visibility: "private",
          writers: { only: [contractId] },
          readers: { only: [contractId] },
        });
        console.log("Secrets map: created with explicit contract reader/writer ACLs.");
      } catch (error) {
        const message = sanitize(error instanceof Error ? error.message : String(error));
        if (message.toLowerCase().includes("map already exists")) {
          console.log("Secrets map: already exists.");
        } else {
          throw error;
        }
      }

      try {
        const searchResult = await tenant.contracts.execute(CONTRACT_TAIL, {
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
        printPublic("Search invocation", searchResult);
      } catch (error) {
        console.log(
          "Search invocation result (sanitized failure):",
          sanitize(error instanceof Error ? error.message : String(error)),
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
          "Book-offer validation result (expected rejection):",
          sanitize(error instanceof Error ? error.message : String(error)),
        );
      }

      await printBalance("Testnet balance after deployment", t3n);
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Quickstart failed:", sanitize(message));
    process.exitCode = 1;
  }
}
