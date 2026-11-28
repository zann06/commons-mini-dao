"use client";

import { useQuery } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { contracts, isDeploymentConfigured } from "@/lib/deployment";

export function useChainStatus() {
  const publicClient = usePublicClient();

  const query = useQuery({
    queryKey: ["chain-status", contracts.governor],
    enabled: Boolean(publicClient && isDeploymentConfigured),
    retry: 1,
    refetchInterval: 6000,
    queryFn: async () => {
      if (!publicClient) throw new Error("No public client");
      const [chainId, code] = await Promise.all([
        publicClient.getChainId(),
        publicClient.getCode({ address: contracts.governor }),
      ]);
      return {
        chainId,
        contractsReady: Boolean(code && code !== "0x"),
      };
    },
  });

  return {
    online: isDeploymentConfigured ? query.isSuccess : false,
    contractsReady: isDeploymentConfigured ? (query.data?.contractsReady ?? false) : false,
    chainId: query.data?.chainId,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
