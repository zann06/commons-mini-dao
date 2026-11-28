"use client";

import { useReadContract } from "wagmi";
import { governorAbi, tokenAbi } from "@/generated/abis";
import { contracts, isDeploymentConfigured } from "@/lib/deployment";
import type { HexAddress, Proposal, ProposalOutcome, VoteReceipt } from "@/types/governance";

export function useProposal(id: string | number, voter: HexAddress | undefined) {
  const numericId = Number(id);
  const proposalId = Number.isFinite(numericId) && numericId > 0 ? BigInt(numericId) : undefined;

  const proposalQuery = useReadContract({
    address: contracts.governor,
    abi: governorAbi,
    functionName: "getProposal",
    args: proposalId ? [proposalId] : undefined,
    query: {
      enabled: Boolean(isDeploymentConfigured && proposalId),
      refetchInterval: 4000,
    },
  });

  const proposal = proposalQuery.data as Proposal | undefined;

  const stateQuery = useReadContract({
    address: contracts.governor,
    abi: governorAbi,
    functionName: "state",
    args: proposalId ? [proposalId] : undefined,
    query: {
      enabled: Boolean(isDeploymentConfigured && proposalId),
      refetchInterval: 4000,
    },
  });

  const outcomeQuery = useReadContract({
    address: contracts.governor,
    abi: governorAbi,
    functionName: "proposalOutcome",
    args: proposalId ? [proposalId] : undefined,
    query: {
      enabled: Boolean(isDeploymentConfigured && proposalId),
      refetchInterval: 4000,
    },
  });

  const receiptQuery = useReadContract({
    address: contracts.governor,
    abi: governorAbi,
    functionName: "getVoteReceipt",
    args: proposalId && voter ? [proposalId, voter] : undefined,
    query: {
      enabled: Boolean(isDeploymentConfigured && proposalId && voter),
      refetchInterval: 4000,
    },
  });

  const snapshotPowerQuery = useReadContract({
    address: contracts.token,
    abi: tokenAbi,
    functionName: "getPastVotes",
    args: voter && proposal ? [voter, proposal.snapshotBlock] : undefined,
    query: {
      enabled: Boolean(isDeploymentConfigured && voter && proposal),
      refetchInterval: 6000,
    },
  });

  const rawOutcome = outcomeQuery.data as readonly unknown[] | undefined;
  const outcome: ProposalOutcome | undefined = rawOutcome
    ? {
        quorumReached: Boolean(rawOutcome[0]),
        approvalReached: Boolean(rawOutcome[1]),
        participation: rawOutcome[2] as bigint,
        approvalBps: rawOutcome[3] as bigint,
        quorumRequired: rawOutcome[4] as bigint,
        currentState: Number(rawOutcome[5]),
      }
    : undefined;

  return {
    proposal,
    state: stateQuery.data as number | undefined,
    outcome,
    receipt: receiptQuery.data as VoteReceipt | undefined,
    snapshotPower: snapshotPowerQuery.data as bigint | undefined,
    isLoading: proposalQuery.isLoading || stateQuery.isLoading,
    isError: proposalQuery.isError || stateQuery.isError,
    error: proposalQuery.error ?? stateQuery.error,
    refetch: async () => {
      await Promise.all([
        proposalQuery.refetch(),
        stateQuery.refetch(),
        outcomeQuery.refetch(),
        receiptQuery.refetch(),
        snapshotPowerQuery.refetch(),
      ]);
    },
  };
}
