"use client";

import { useReadContracts } from "wagmi";
import { tokenAbi } from "@/generated/abis";
import { contracts, isDeploymentConfigured } from "@/lib/deployment";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import type { HexAddress } from "@/types/governance";

export function useDemoBalances() {
  const query = useReadContracts({
    contracts: DEMO_ACCOUNTS.map((account) => ({
      address: contracts.token,
      abi: tokenAbi,
      functionName: "balanceOf" as const,
      args: [account.address] as const,
    })),
    query: {
      enabled: isDeploymentConfigured,
      refetchInterval: 5_000,
    },
  });

  const balances = new Map<HexAddress, bigint>();
  query.data?.forEach((result, index) => {
    if (result.status === "success") {
      balances.set(DEMO_ACCOUNTS[index].address, result.result as bigint);
    }
  });

  return { balances, isLoading: query.isLoading, refetch: query.refetch };
}
