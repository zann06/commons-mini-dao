"use client";

import { useQuery } from "@tanstack/react-query";
import { useBalance, usePublicClient, useReadContract } from "wagmi";
import { treasuryAbi } from "@/generated/abis";
import { contracts, isDeploymentConfigured } from "@/lib/deployment";
import type { Grant } from "@/types/governance";

export function useTreasury() {
  const publicClient = usePublicClient();

  const balanceQuery = useBalance({
    address: contracts.treasury,
    query: {
      enabled: isDeploymentConfigured,
      refetchInterval: 5000,
    },
  });

  const countQuery = useReadContract({
    address: contracts.treasury,
    abi: treasuryAbi,
    functionName: "grantCount",
    query: {
      enabled: isDeploymentConfigured,
      refetchInterval: 5000,
    },
  });

  const count = Number((countQuery.data as bigint | undefined) ?? 0n);

  const grantsQuery = useQuery({
    queryKey: ["treasury-grants", contracts.treasury, count],
    enabled: Boolean(isDeploymentConfigured && publicClient && count > 0),
    refetchInterval: 5000,
    queryFn: async () => {
      if (!publicClient) throw new Error("No public client");
      const grants = await Promise.all(
        Array.from({ length: count }, (_, index) =>
          publicClient.readContract({
            address: contracts.treasury,
            abi: treasuryAbi,
            functionName: "getGrant",
            args: [BigInt(index)],
          }),
        ),
      );

      return (grants as Grant[]).sort((left, right) => Number(right.timestamp - left.timestamp));
    },
  });

  return {
    balance: balanceQuery.data?.value,
    symbol: balanceQuery.data?.symbol ?? "ETH",
    grantCount: count,
    grants: grantsQuery.data ?? [],
    isLoading: balanceQuery.isLoading || countQuery.isLoading || grantsQuery.isLoading,
    isError: balanceQuery.isError || countQuery.isError || grantsQuery.isError,
    refetch: async () => {
      await Promise.all([balanceQuery.refetch(), countQuery.refetch(), grantsQuery.refetch()]);
    },
  };
}
