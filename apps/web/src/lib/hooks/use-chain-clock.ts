"use client";

import { useQuery } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { isDeploymentConfigured } from "@/lib/deployment";

/**
 * Reads the latest block timestamp. Proposal deadlines are enforced in chain time,
 * which can differ from wall-clock time after local time travel.
 */
export function useChainClock() {
  const publicClient = usePublicClient();

  const query = useQuery({
    queryKey: ["chain-clock"],
    enabled: Boolean(publicClient && isDeploymentConfigured),
    refetchInterval: 3_000,
    queryFn: async () => {
      if (!publicClient) throw new Error("No public client");
      const block = await publicClient.getBlock({ blockTag: "latest" });
      return { timestamp: Number(block.timestamp), number: Number(block.number) };
    },
  });

  return {
    now: query.data?.timestamp,
    blockNumber: query.data?.number,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
