"use client";

import { useReadContracts } from "wagmi";
import { tokenAbi } from "@/generated/abis";
import { contracts, isDeploymentConfigured } from "@/lib/deployment";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";

export function useMembers() {
  const query = useReadContracts({
    contracts: DEMO_ACCOUNTS.flatMap((account) => [
      {
        address: contracts.token,
        abi: tokenAbi,
        functionName: "balanceOf" as const,
        args: [account.address] as const,
      },
      {
        address: contracts.token,
        abi: tokenAbi,
        functionName: "getVotes" as const,
        args: [account.address] as const,
      },
    ]),
    query: {
      enabled: isDeploymentConfigured,
      refetchInterval: 6_000,
    },
  });

  const members = DEMO_ACCOUNTS.map((account, index) => {
    const balanceResult = query.data?.[index * 2];
    const votesResult = query.data?.[index * 2 + 1];
    return {
      ...account,
      balance: balanceResult?.status === "success" ? (balanceResult.result as bigint) : undefined,
      votes: votesResult?.status === "success" ? (votesResult.result as bigint) : undefined,
    };
  });

  return { members, isLoading: query.isLoading, isError: query.isError, refetch: query.refetch };
}
