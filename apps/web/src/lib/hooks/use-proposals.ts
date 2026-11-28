"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePublicClient, useReadContract } from "wagmi";
import { governorAbi } from "@/generated/abis";
import { contracts, isDeploymentConfigured } from "@/lib/deployment";
import type { Proposal, ProposalWithState } from "@/types/governance";

export function useProposals() {
  const publicClient = usePublicClient();

  const countQuery = useReadContract({
    address: contracts.governor,
    abi: governorAbi,
    functionName: "proposalCount",
    query: {
      enabled: isDeploymentConfigured,
      refetchInterval: 5000,
    },
  });

  const count = Number((countQuery.data as bigint | undefined) ?? 0n);

  const query = useQuery({
    queryKey: ["proposals", contracts.governor, count],
    enabled: Boolean(isDeploymentConfigured && publicClient && count > 0),
    refetchInterval: 4000,
    queryFn: async () => {
      if (!publicClient) throw new Error("No public client");

      const proposals = await Promise.all(
        Array.from({ length: count }, async (_, index) => {
          const id = BigInt(index + 1);
          const [proposal, state] = await Promise.all([
            publicClient.readContract({
              address: contracts.governor,
              abi: governorAbi,
              functionName: "getProposal",
              args: [id],
            }),
            publicClient.readContract({
              address: contracts.governor,
              abi: governorAbi,
              functionName: "state",
              args: [id],
            }),
          ]);

          return {
            ...(proposal as Proposal),
            state: Number(state),
          } satisfies ProposalWithState;
        }),
      );

      return proposals.sort((left, right) => Number(right.id - left.id));
    },
  });

  const proposals = useMemo(() => query.data ?? [], [query.data]);

  const counts = useMemo(() => {
    const result = {
      all: proposals.length,
      active: 0,
      passed: 0,
      defeated: 0,
      queued: 0,
      executed: 0,
    };
    for (const proposal of proposals) {
      if (proposal.state === 0) result.active += 1;
      if (proposal.state === 1) result.defeated += 1;
      if (proposal.state === 2) result.passed += 1;
      if (proposal.state === 3) result.queued += 1;
      if (proposal.state === 4) result.executed += 1;
    }
    return result;
  }, [proposals]);

  return {
    proposals,
    counts,
    count,
    isLoading: countQuery.isLoading || (count > 0 && query.isLoading),
    isError: countQuery.isError || query.isError,
    error: countQuery.error ?? query.error,
    refetch: async () => {
      await Promise.all([countQuery.refetch(), query.refetch()]);
    },
  };
}
