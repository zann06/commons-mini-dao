import { spawnSync } from "node:child_process";
import { resolveForgeBin, withFoundryPath } from "./lib/paths.mjs";

const args = process.argv.slice(2);
const result = spawnSync(resolveForgeBin(), args, {
  stdio: "inherit",
  env: withFoundryPath(),
});

if (result.error) {
  console.error(`Could not start forge: ${result.error.message}`);
  console.error("Install Foundry (https://book.getfoundry.sh) or set FORGE_BIN.");
  process.exit(1);
}

process.exit(result.status ?? 1);
