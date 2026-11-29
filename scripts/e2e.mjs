import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { writeFileSync } from "node:fs";
import { resolveAnvilBin, sleep, withFoundryPath } from "./lib/paths.mjs";

const PORT = 8545;
const npm = "npm";
const anvilBin = resolveAnvilBin();
let anvil;
let anvilLogs = "";
let stopping = false;

function portIsFree(port) {
  return new Promise((resolve) => {
    const server = createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => server.close(() => resolve(true)));
    server.listen(port, "127.0.0.1");
  });
}

async function waitForRpc() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const response = await fetch("http://127.0.0.1:8545", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
      });
      const data = await response.json();
      if (data.result === "0x7a69") return;
    } catch {
      // keep waiting
    }
    await sleep(500);
  }
  throw new Error("Anvil did not become ready on port 8545.");
}

function run(label, args, env = withFoundryPath()) {
  console.log(`\n▶ ${label}`);
  // Windows cannot spawn .cmd shims directly (EINVAL), so npm is invoked through
  // the shell as a single command string.
  const command = ["npm", ...args]
    .map((part) => (/[\s"]/.test(part) ? `"${part.replace(/"/g, '\\"')}"` : part))
    .join(" ");
  // `spawn` (async), not `spawnSync`: a synchronous child blocks this process's event
  // loop, and Anvil's stdout/stderr are read here. Anvil writes a line per RPC call, so
  // a blocked parent lets its output pipe fill and then stalls the node mid-test.
  // Keeping the loop free also means `anvilLogs` captures the full run for debugging.
  return new Promise((resolve, reject) => {
    const child = spawn(command, {
      stdio: "inherit",
      env,
      shell: true,
    });
    child.on("error", (error) => {
      reject(new Error(`${label} could not start: ${error.message}`));
    });
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${label} failed with exit code ${code}`));
      }
    });
  });
}

function stopAnvil() {
  if (!anvil || anvil.killed) return;
  stopping = true;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(anvil.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    anvil.kill("SIGTERM");
  }
  anvil = undefined;
}

process.on("SIGINT", () => {
  stopAnvil();
  process.exit(130);
});
process.on("exit", stopAnvil);

async function main() {
  if (!(await portIsFree(PORT))) {
    throw new Error(
      "Port 8545 is already in use. Stop the existing Anvil instance before running the E2E test.",
    );
  }

  console.log(`Starting Anvil: ${anvilBin}`);
  // Auto-mining, not `--block-time 1`.
  //
  // The suite advances the chain clock explicitly with `evm_increaseTime` plus
  // `evm_mine`, so an interval miner is not needed. On GitHub's runners the interval
  // miner was observed to stop producing blocks mid-deploy: transactions were accepted
  // but never confirmed, which failed the seed step before Playwright even started.
  // Mining on demand removes that timer from the path.
  anvil = spawn(anvilBin, ["--chain-id", "31337", "--host", "127.0.0.1", "--port", String(PORT)], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  anvil.stdout.on("data", (chunk) => {
    anvilLogs += chunk.toString();
  });
  anvil.stderr.on("data", (chunk) => {
    anvilLogs += chunk.toString();
  });
  anvil.on("exit", (code) => {
    if (!stopping && code !== 0 && code !== null) {
      console.error(`Anvil exited with code ${code}`);
    }
  });

  await waitForRpc();
  console.log("Anvil ready at http://127.0.0.1:8545");

  await run("Deploy and seed contracts", ["run", "deploy:local"]);
  await run("Run Playwright governance + election lifecycle", ["exec", "--", "playwright", "test"]);

  console.log("\nE2E demo passed.");
}

main()
  .catch((error) => {
    console.error("\nE2E failed:");
    console.error(error.message || error);
    if (anvilLogs) {
      writeFileSync("anvil-e2e.log", anvilLogs);
      console.error("Anvil logs written to anvil-e2e.log");
    }
    process.exitCode = 1;
  })
  .finally(() => {
    stopAnvil();
  });
