"use client";

import { useReadContract } from "wagmi";
import { tokenAbi } from "@/generated/abis";
import { contracts, isDeploymentConfigured } from "@/lib/deployment";
import type { HexAddress } from "@/types/governance";

export function useWalletToken(address: HexAddress | undefined) {
  const balanceQuery = useReadContract({
    address: contracts.token,
    abi: tokenAbi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && isDeploymentConfigured),
      refetchInterval: 5000,
    },
  });

  const votesQuery = useReadContract({
    address: contracts.token,
    abi: tokenAbi,
    functionName: "getVotes",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && isDeploymentConfigured),
      refetchInterval: 5000,
    },
  });

  return {
    balance: balanceQuery.data as bigint | undefined,
    votes: votesQuery.data as bigint | undefined,
    isLoading: balanceQuery.isLoading || votesQuery.isLoading,
    refetch: async () => {
      await Promise.all([balanceQuery.refetch(), votesQuery.refetch()]);
    },
  };
}
