import { cookieStorage, createConfig, createStorage, http } from "wagmi";
import { injected } from "@wagmi/core";
import { defineChain } from "viem";
import { chainId, rpcUrl } from "@/lib/deployment";

export const anvilChain = defineChain({
  id: chainId,
  name: "Anvil Local",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: [rpcUrl] },
    public: { http: [rpcUrl] },
  },
  testnet: true,
});

/**
 * Shared transport options for the local Anvil RPC.
 *
 * The dashboard is read-heavy: several hooks each poll on their own interval, so a single
 * page can fire dozens of small `eth_call`s at once. Browsers cap concurrent connections
 * per host (HTTP/1.1 keeps it at six), so without batching those reads queue behind each
 * other; on a slow or busy machine the queue outlives the request timeout and *every* call
 * aborts with `ERR_ABORTED` even though the node is healthy. `batch: true` sends the calls
 * that happen in the same tick as one JSON-RPC array, which keeps the queue short.
 *
 * `retryCount` is deliberately low: retrying a timed-out call multiplies the load that
 * caused the timeout in the first place. The timeout is kept short enough that a real
 * outage still surfaces in the UI promptly.
 */
export const rpcTransportOptions = {
  batch: true,
  retryCount: 1,
  timeout: 15_000,
};

/**
 * Wallet writes are sequential (estimate, then send), so batching buys nothing there and
 * only widens the surface. They still get the same retry/timeout policy as reads.
 */
export const walletTransportOptions = {
  retryCount: 1,
  timeout: 15_000,
};

export const wagmiConfig = createConfig({
  chains: [anvilChain],
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [anvilChain.id]: http(rpcUrl, rpcTransportOptions),
  },
  ssr: true,
  storage: createStorage({ storage: cookieStorage }),
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
