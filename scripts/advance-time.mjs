import { createPublicClient, http } from "viem";
import { defineChain } from "viem";
import { RPC_URL, CHAIN_ID } from "./lib/paths.mjs";

const seconds = Number(process.argv[2] ?? 120);
if (!Number.isFinite(seconds) || seconds <= 0) {
  console.error("Usage: npm run demo:advance -- [seconds]");
  process.exit(1);
}

const chain = defineChain({
  id: CHAIN_ID,
  name: "Anvil Local",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
  testnet: true,
});

const client = createPublicClient({ chain, transport: http(RPC_URL) });

try {
  const chainId = await client.getChainId();
  if (chainId !== CHAIN_ID) {
    throw new Error(`Connected chain ${chainId}; this command only advances local Anvil.`);
  }
  const before = await client.getBlock();
  await client.request({ method: "evm_increaseTime", params: [seconds] });
  await client.request({ method: "evm_mine", params: [] });
  const after = await client.getBlock();
  console.log(
    `Advanced local Anvil time by ${seconds}s: block ${before.number} -> ${after.number}, timestamp ${before.timestamp} -> ${after.timestamp}.`,
  );
} catch (error) {
  console.error(error.shortMessage || error.message || error);
  process.exitCode = 1;
}
