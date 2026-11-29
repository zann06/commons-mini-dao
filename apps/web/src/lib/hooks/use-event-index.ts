"use client";

import { useQuery } from "@tanstack/react-query";
import type { Address } from "viem";
import { usePublicClient } from "wagmi";
import { getEventIndex, type EventIndexSnapshot } from "@/lib/chain/event-index";

/**
 * Subscribes a component to the shared incremental log index.
 *
 * The poll is cheap when nothing happened: one `eth_blockNumber`, no `eth_getLogs`.
 * `version` only changes when logs are appended, which lets consumers skip re-parsing.
 */
export function useEventIndex(
  address: Address | undefined,
  fromBlock: number,
  refetchInterval = 4_000,
) {
  const publicClient = usePublicClient();

  const query = useQuery({
    queryKey: ["event-index", address, fromBlock, publicClient?.chain?.id],
    enabled: Boolean(publicClient && address),
    refetchInterval,
    queryFn: async (): Promise<EventIndexSnapshot> => {
      if (!publicClient || !address) throw new Error("No event index target");
      return getEventIndex(publicClient, address, BigInt(fromBlock)).sync();
    },
  });

  return {
    snapshot: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
