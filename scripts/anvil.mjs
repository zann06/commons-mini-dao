import { spawn } from "node:child_process";
import { resolveAnvilBin } from "./lib/paths.mjs";

const anvilBin = resolveAnvilBin();
const args = process.argv.slice(2);

const child = spawn(anvilBin, args, { stdio: "inherit" });

child.on("error", (error) => {
  console.error(`Could not start Anvil: ${error.message}`);
  console.error("Install Foundry (https://book.getfoundry.sh) or set ANVIL_BIN.");
  process.exit(1);
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    child.kill(signal);
  });
}
