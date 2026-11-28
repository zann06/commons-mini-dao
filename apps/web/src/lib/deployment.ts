import { isAddress, zeroAddress } from "viem";
import raw from "@/generated/deployment.json";
import type { HexAddress } from "@/types/governance";

export type Deployment = {
  configured: boolean;
  network: string;
  chainId: number;
  chainName: string;
  rpcUrl: string;
  deployedAt: string | null;
  deploymentBlock: number;
  contracts: {
    token: HexAddress;
    governor: HexAddress;
    treasury: HexAddress;
    election?: HexAddress;
  };
  governance: {
    quorumBps: number;
    approvalThresholdBps: number;
    executionDelaySeconds: number;
    minVotingDurationSeconds: number;
    maxVotingDurationSeconds: number;
  };
  demoAccounts: Array<{
    key: string;
    label: string;
    address: HexAddress;
    seededTokens: string;
  }>;
  seed: {
    alice: string;
    bob: string;
    charlie: string;
    totalSupply: string;
    treasuryEth: string;
  };
  notes: string;
};

export const deployment = raw as unknown as Deployment;

export const isDeploymentConfigured =
  deployment.configured &&
  isAddress(deployment.contracts.governor) &&
  deployment.contracts.governor !== zeroAddress &&
  isAddress(deployment.contracts.token) &&
  deployment.contracts.token !== zeroAddress;

export const contracts = deployment.contracts;

export const isElectionConfigured = Boolean(
  deployment.contracts.election && isAddress(deployment.contracts.election),
);
export const chainId = deployment.chainId;
export const rpcUrl =
  process.env.NEXT_PUBLIC_RPC_URL || deployment.rpcUrl || "http://127.0.0.1:8545";

export const explorerBaseUrl = process.env.NEXT_PUBLIC_EXPLORER_URL?.replace(/\/$/, "");

export function explorerTxUrl(hash: string): string | null {
  return explorerBaseUrl ? `${explorerBaseUrl}/tx/${hash}` : null;
}

export function explorerAddressUrl(address: string): string | null {
  return explorerBaseUrl ? `${explorerBaseUrl}/address/${address}` : null;
}
