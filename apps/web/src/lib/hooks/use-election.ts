"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { parseEventLogs } from "viem";
import { electionAbi, tokenAbi } from "@/generated/abis";
import {
  contracts,
  deployment,
  isDeploymentConfigured,
  isElectionConfigured,
} from "@/lib/deployment";
import { useEventIndex } from "@/lib/hooks/use-event-index";
import type { ElectionCandidate, ElectionInfo, ElectionTally } from "@/types/governance";

const ELECTION_STATE = { Active: 0, Finalized: 1, Invalid: 2 } as const;

export function useElection() {
  const publicClient = usePublicClient();
  const address = contracts.election;
  const enabled = Boolean(
    isDeploymentConfigured && isElectionConfigured && publicClient && address,
  );

  const query = useQuery({
    queryKey: ["election", address],
    enabled,
    refetchInterval: 4000,
    queryFn: async (): Promise<ElectionInfo> => {
      if (!publicClient || !address) throw new Error("No election deployed");

      const base = { address, abi: electionAbi } as const;

      const [
        title,
        description,
        creator,
        createdAt,
        startTime,
        endTime,
        snapshotBlock,
        quorumBps,
        quorumRequired,
        candidateCount,
      ] = await Promise.all([
        publicClient.readContract({ ...base, functionName: "title" }),
        publicClient.readContract({ ...base, functionName: "description" }),
        publicClient.readContract({ ...base, functionName: "creator" }),
        publicClient.readContract({ ...base, functionName: "createdAt" }),
        publicClient.readContract({ ...base, functionName: "startTime" }),
        publicClient.readContract({ ...base, functionName: "endTime" }),
        publicClient.readContract({ ...base, functionName: "snapshotBlock" }),
        publicClient.readContract({ ...base, functionName: "quorumBps" }),
        publicClient.readContract({ ...base, functionName: "quorumRequired" }),
        publicClient.readContract({ ...base, functionName: "candidateCount" }),
      ]);

      const count = Number(candidateCount);

      // Results are sealed by the contract until the deadline; fall back to zeroed rows.
      let candidates: ElectionCandidate[] = [];
      try {
        const results = await publicClient.readContract({ ...base, functionName: "getResults" });
        candidates = results.map((candidate, index) => ({
          index,
          name: candidate.name,
          bio: candidate.bio,
          votes: candidate.votes,
        }));
      } catch {
        const rows = await Promise.all(
          Array.from({ length: count }, (_, index) =>
            publicClient.readContract({
              ...base,
              functionName: "getCandidate",
              args: [BigInt(index)],
            }),
          ),
        );
        candidates = rows.map((candidate, index) => ({
          index,
          name: candidate.name,
          bio: candidate.bio,
          votes: 0n,
        }));
      }

      let tally: ElectionTally | null = null;
      try {
        const raw = await publicClient.readContract({ ...base, functionName: "tally" });
        tally = {
          finalized: raw.finalized,
          quorumReached: raw.quorumReached,
          tie: raw.tie,
          winnerIndex: Number(raw.winnerIndex),
          validVotes: raw.validVotes,
          abstainVotes: raw.abstainVotes,
          quorumRequired: raw.quorumRequired,
          winningVotes: raw.winningVotes,
        };
      } catch {
        tally = null;
      }

      let state: number = ELECTION_STATE.Active;
      try {
        state = Number(await publicClient.readContract({ ...base, functionName: "state" }));
      } catch {
        state = ELECTION_STATE.Active;
      }

      return {
        address,
        title,
        description,
        creator,
        createdAt,
        startTime,
        endTime,
        snapshotBlock,
        quorumBps,
        quorumRequired,
        candidateCount: count,
        candidates,
        state,
        tally,
      };
    },
  });

  return {
    election: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useElectionBallot(voter: `0x${string}` | undefined) {
  const publicClient = usePublicClient();
  const address = contracts.election;

  const query = useQuery({
    queryKey: ["election-ballot", address, voter],
    enabled: Boolean(isElectionConfigured && publicClient && address && voter),
    refetchInterval: 3000,
    queryFn: async () => {
      if (!publicClient || !address || !voter) throw new Error("No voter");
      return publicClient.readContract({
        address,
        abi: electionAbi,
        functionName: "getBallot",
        args: [voter],
      });
    },
  });

  return {
    ballot: query.data,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}

export type VoterEligibility = {
  /** Voting weight at the election snapshot block. Zero means the contract would reject a ballot. */
  weight: bigint;
  eligible: boolean;
  snapshotBlock: bigint;
};

/**
 * Reads whether the connected address could actually vote.
 *
 * This is the honest version of the mockup's "verified voter" badge: there is no
 * whitelist in CommonsElection, eligibility is `token.getPastVotes(voter, snapshotBlock) > 0`.
 * Reading the same checkpoint the contract reads means the badge cannot disagree with
 * what `castBallot` would do.
 */
export function useVoterEligibility(
  voter: `0x${string}` | undefined,
  snapshotBlock: bigint | undefined,
) {
  const publicClient = usePublicClient();
  const enabled = Boolean(
    isDeploymentConfigured && publicClient && voter && snapshotBlock !== undefined,
  );

  const query = useQuery({
    queryKey: ["election-eligibility", contracts.token, voter, snapshotBlock?.toString()],
    enabled,
    refetchInterval: 6000,
    queryFn: async (): Promise<VoterEligibility> => {
      if (!publicClient || !voter || snapshotBlock === undefined) {
        throw new Error("No voter or snapshot");
      }
      const weight = await publicClient.readContract({
        address: contracts.token,
        abi: tokenAbi,
        functionName: "getPastVotes",
        args: [voter, snapshotBlock],
      });
      return { weight, eligible: weight > 0n, snapshotBlock };
    },
  });

  return {
    eligibility: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export type BallotLog = {
  voter: `0x${string}`;
  abstained: boolean;
  candidateIndex: number;
  weight: bigint;
  txHash: `0x${string}`;
  blockNumber: bigint;
};

export type ElectionParticipation = {
  /** Number of addresses that cast a ballot, abstentions included. */
  voters: number;
  /** Sum of the weights recorded on those ballots. */
  weight: bigint;
  /** Sum of the weights that went to a candidate (abstentions excluded). */
  validWeight: bigint;
  /** Sum of the abstention weights. */
  abstainWeight: bigint;
  /** Total token supply at the snapshot block, used for turnout. */
  eligibleSupply: bigint;
  /**
   * Every ballot found in the logs, with the transaction that mined it.
   *
   * This is what makes the "your vote status" card survive a reload: the hash and the
   * block number come from the `BallotCast` log itself, not from memory.
   */
  ballots: BallotLog[];
};

/**
 * Live participation, reconstructed from public `BallotCast` logs.
 *
 * The contract seals per-candidate totals until the deadline, so the live panel cannot
 * show them without changing the contract. What *is* public during voting is who voted
 * and with how much weight — every `BallotCast` event carries both. That gives a real,
 * verifiable "votes in / turnout" figure that matches the mockup's intent without
 * leaking the tally or inventing numbers.
 */
export function useElectionParticipation(election: ElectionInfo | undefined, enabled: boolean) {
  const publicClient = usePublicClient();
  const address = contracts.election;

  // Incremental cursor shared with the activity feed: a poll with no new block costs one
  // `eth_blockNumber`, not a full `eth_getLogs` from the deployment block.
  const {
    snapshot,
    isLoading: logsLoading,
    isError: logsError,
    refetch: refetchLogs,
  } = useEventIndex(enabled ? address : undefined, deployment.deploymentBlock || 0, 4_000);

  const supplyQuery = useQuery({
    queryKey: ["election-eligible-supply", election?.snapshotBlock.toString()],
    enabled: Boolean(enabled && election && publicClient),
    // The snapshot supply is immutable for a given block; read it once per election.
    staleTime: Infinity,
    queryFn: async (): Promise<bigint> => {
      if (!publicClient || !election) throw new Error("No election deployed");
      return publicClient
        .readContract({
          address: contracts.token,
          abi: tokenAbi,
          functionName: "getPastTotalSupply",
          args: [election.snapshotBlock],
        })
        .catch(() => 0n);
    },
  });

  const logs = snapshot?.logs;

  const participation = useMemo((): ElectionParticipation | undefined => {
    if (!logs || !election) return undefined;

    const ballots = parseEventLogs({
      abi: electionAbi,
      logs: [...logs],
      eventName: "BallotCast",
    });

    let weight = 0n;
    let validWeight = 0n;
    let abstainWeight = 0n;
    const voters = new Set<string>();
    const ballotsFound: BallotLog[] = [];

    for (const event of ballots) {
      const voter = event.args.voter.toLowerCase() as `0x${string}`;
      // One ballot per address is enforced by the contract. The index already de-dupes
      // by transaction/log, so this is a second guard against a malformed range.
      if (voters.has(voter)) continue;
      voters.add(voter);

      const ballotWeight = event.args.weight;
      const abstained = event.args.abstained;
      weight += ballotWeight;
      if (abstained) {
        abstainWeight += ballotWeight;
      } else {
        validWeight += ballotWeight;
      }

      ballotsFound.push({
        voter,
        abstained,
        candidateIndex: Number(event.args.candidateIndex),
        weight: ballotWeight,
        txHash: event.transactionHash,
        blockNumber: event.blockNumber ?? 0n,
      });
    }

    return {
      voters: voters.size,
      weight,
      validWeight,
      abstainWeight,
      eligibleSupply: supplyQuery.data ?? 0n,
      ballots: ballotsFound,
    };
  }, [logs, election, supplyQuery.data]);

  return {
    participation,
    isLoading: logsLoading || supplyQuery.isLoading,
    isError: logsError || supplyQuery.isError,
    refetch: async () => {
      await Promise.all([refetchLogs(), supplyQuery.refetch()]);
    },
  };
}

export { ELECTION_STATE };
