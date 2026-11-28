import { existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

export const ROOT = process.cwd();
export const WEB_DIR = join(ROOT, "apps", "web");
export const CONTRACTS_DIR = join(ROOT, "packages", "contracts");
export const OUT_DIR = join(CONTRACTS_DIR, "out");
export const DEPLOYMENTS_DIR = join(CONTRACTS_DIR, "deployments");
export const WEB_GENERATED_DIR = join(WEB_DIR, "src", "generated");
export const WEB_DEPLOYMENT_FILE = join(WEB_GENERATED_DIR, "deployment.json");
export const WEB_ABIS_FILE = join(WEB_GENERATED_DIR, "abis.ts");
export const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
export const CHAIN_ID = 31337;

export function resolveAnvilBin() {
  if (process.env.ANVIL_BIN) return process.env.ANVIL_BIN;
  const local = join(
    homedir(),
    ".foundry",
    "bin",
    process.platform === "win32" ? "anvil.exe" : "anvil",
  );
  return existsSync(local) ? local : "anvil";
}

export function resolveForgeBin() {
  if (process.env.FORGE_BIN) return process.env.FORGE_BIN;
  const local = join(
    homedir(),
    ".foundry",
    "bin",
    process.platform === "win32" ? "forge.exe" : "forge",
  );
  return existsSync(local) ? local : "forge";
}

/**
 * npm scripts call `forge` by name, so the Foundry bin directory must be on PATH.
 * Foundry installs to ~/.foundry/bin, which is not always present in a fresh shell.
 */
export function withFoundryPath(env = process.env) {
  const binDir = join(homedir(), ".foundry", "bin");
  if (!existsSync(binDir)) return env;
  const key = Object.keys(env).find((name) => name.toUpperCase() === "PATH") ?? "PATH";
  const current = env[key] ?? "";
  const parts = current.split(process.platform === "win32" ? ";" : ":");
  if (parts.some((part) => part.toLowerCase() === binDir.toLowerCase())) return env;
  return {
    ...env,
    [key]: [binDir, current].filter(Boolean).join(process.platform === "win32" ? ";" : ":"),
  };
}

export function artifactPath(fileName, contractName) {
  return join(OUT_DIR, `${fileName}.sol`, `${contractName}.json`);
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
