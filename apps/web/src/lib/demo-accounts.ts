import type { HexAddress } from "@/types/governance";

/**
 * PUBLIC deterministic Anvil development keys.
 *
 * These are the default accounts printed by Anvil. They are intentionally public and
 * only work against the local Anvil chain started by this repository. Never use them
 * on a public network or send real funds to these addresses.
 */
export type DemoAccount = {
  key: string;
  label: string;
  address: HexAddress;
  privateKey: `0x${string}`;
  seededTokens: string;
  description: string;
};

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    key: "alice",
    label: "Alice",
    address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    privateKey: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
    seededTokens: "100",
    description: "Proposer · 100 CMNS",
  },
  {
    key: "bob",
    label: "Bob",
    address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    privateKey: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",
    seededTokens: "60",
    description: "Member · 60 CMNS",
  },
  {
    key: "charlie",
    label: "Charlie",
    address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    privateKey: "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a",
    seededTokens: "40",
    description: "Member · 40 CMNS",
  },
  {
    key: "dave",
    label: "Dave",
    address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    privateKey: "0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6",
    seededTokens: "0",
    description: "Observer · 0 CMNS",
  },
];

export const DEMO_ACCOUNT_STORAGE_KEY = "commons.demoAccount";

export function findDemoAccount(key: string | null | undefined): DemoAccount | undefined {
  return DEMO_ACCOUNTS.find((account) => account.key === key);
}
