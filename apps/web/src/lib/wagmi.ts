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

export const wagmiConfig = createConfig({
  chains: [anvilChain],
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [anvilChain.id]: http(rpcUrl),
  },
  ssr: true,
  storage: createStorage({ storage: cookieStorage }),
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
