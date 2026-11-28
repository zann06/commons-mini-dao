"use client";

import { useQuery } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { parseEventLogs } from "viem";
import { electionAbi, governorAbi, treasuryAbi } from "@/generated/abis";
import {
  contracts,
  deployment,
  isDeploymentConfigured,
  isElectionConfigured,
} from "@/lib/deployment";
import { formatEth, formatToken } from "@/lib/format";
import { VOTE_KEY } from "@/lib/constants";
import { translate, useI18n } from "@/lib/i18n";
import type { ActivityItem } from "@/types/governance";

export function useActivity() {
  const publicClient = usePublicClient();
  const { locale, intlLocale } = useI18n();

  const query = useQuery({
    queryKey: [
      "activity",
      contracts.governor,
      contracts.treasury,
      contracts.election,
      deployment.deploymentBlock,
      locale,
    ],
    enabled: Boolean(publicClient && isDeploymentConfigured),
    refetchInterval: 5000,
    queryFn: async () => {
      if (!publicClient) throw new Error("No public client");
      const fromBlock = BigInt(deployment.deploymentBlock || 0);

      const [governorLogs, treasuryLogs, electionLogs] = await Promise.all([
        publicClient.getLogs({
          address: contracts.governor,
          fromBlock,
          toBlock: "latest",
        }),
        publicClient.getLogs({
          address: contracts.treasury,
          fromBlock,
          toBlock: "latest",
        }),
        isElectionConfigured && contracts.election
          ? publicClient.getLogs({
              address: contracts.election,
              fromBlock,
              toBlock: "latest",
            })
          : Promise.resolve([]),
      ]);

      const governorEvents = parseEventLogs({
        abi: governorAbi,
        logs: governorLogs,
      });
      const treasuryEvents = parseEventLogs({
        abi: treasuryAbi,
        logs: treasuryLogs,
      });
      const electionEvents = electionLogs.length
        ? parseEventLogs({ abi: electionAbi, logs: electionLogs })
        : [];

      const allLogs = [...governorLogs, ...treasuryLogs, ...electionLogs];
      const uniqueBlocks = [...new Set(allLogs.map((log) => log.blockNumber))];
      const blocks = await Promise.all(
        uniqueBlocks.map((blockNumber) =>
          publicClient.getBlock({ blockNumber }).catch(() => undefined),
        ),
      );
      const blockTimes = new Map<bigint, bigint>();
      for (const block of blocks) {
        if (block) blockTimes.set(block.number, block.timestamp);
      }

      const items: ActivityItem[] = [];

      for (const event of governorEvents) {
        const args = event.args as Record<string, unknown>;
        const base = {
          blockNumber: event.blockNumber,
          txHash: event.transactionHash,
          logIndex: event.logIndex,
          timestamp: blockTimes.get(event.blockNumber),
          id: `${event.transactionHash}-${event.logIndex}`,
        };

        if (event.eventName === "ProposalCreated") {
          items.push({
            ...base,
            kind: "proposal-created",
            titleKey: "activity.eventProposalCreated",
            descriptionKey: "activity.descProposalCreated",
            descriptionVars: { id: String(args.proposalId), title: String(args.title) },
            proposalId: args.proposalId as bigint,
            actor: args.proposer as `0x${string}`,
          });
        } else if (event.eventName === "VoteCast") {
          const support = Number(args.support);
          items.push({
            ...base,
            kind: "vote-cast",
            titleKey: "activity.eventVoteCast",
            descriptionKey: "activity.descVote",
            descriptionVars: {
              id: String(args.proposalId),
              support: VOTE_KEY[support]
                ? translate(locale, VOTE_KEY[support])
                : translate(locale, "activity.descVoteFallback"),
              weight: formatToken(args.weight as bigint, 18, 2, intlLocale),
            },
            proposalId: args.proposalId as bigint,
            actor: args.voter as `0x${string}`,
            support,
            weight: args.weight as bigint,
          });
        } else if (event.eventName === "ProposalQueued") {
          items.push({
            ...base,
            kind: "proposal-queued",
            titleKey: "activity.eventProposalQueued",
            descriptionKey: "activity.descQueued",
            descriptionVars: { id: String(args.proposalId) },
            proposalId: args.proposalId as bigint,
          });
        } else if (event.eventName === "ProposalExecuted") {
          items.push({
            ...base,
            kind: "proposal-executed",
            titleKey: "activity.eventProposalExecuted",
            descriptionKey: "activity.descExecuted",
            descriptionVars: { id: String(args.proposalId) },
            proposalId: args.proposalId as bigint,
            actor: args.executor as `0x${string}`,
          });
        }
      }

      for (const event of treasuryEvents) {
        const args = event.args as Record<string, unknown>;
        const base = {
          blockNumber: event.blockNumber,
          txHash: event.transactionHash,
          logIndex: event.logIndex,
          timestamp: blockTimes.get(event.blockNumber),
          id: `${event.transactionHash}-${event.logIndex}`,
        };

        if (event.eventName === "GrantExecuted") {
          items.push({
            ...base,
            kind: "grant-executed",
            titleKey: "activity.eventGrantExecuted",
            descriptionKey: "activity.descGrant",
            descriptionVars: {
              amount: formatEth(args.amount as bigint, 4, intlLocale),
              recipient: String(args.recipient),
              memo: String(args.memo),
            },
            proposalId: args.proposalId as bigint,
            recipient: args.recipient as `0x${string}`,
            amount: args.amount as bigint,
          });
        } else if (event.eventName === "Deposit") {
          items.push({
            ...base,
            kind: "treasury-funded",
            titleKey: "activity.eventTreasuryFunded",
            descriptionKey: "activity.descDeposit",
            descriptionVars: { amount: formatEth(args.amount as bigint, 4, intlLocale) },
            actor: args.from as `0x${string}`,
            amount: args.amount as bigint,
          });
        }
      }

      for (const event of electionEvents) {
        const args = event.args as Record<string, unknown>;
        const base = {
          blockNumber: event.blockNumber,
          txHash: event.transactionHash,
          logIndex: event.logIndex,
          timestamp: blockTimes.get(event.blockNumber),
          id: `${event.transactionHash}-${event.logIndex}`,
        };

        if (event.eventName === "ElectionCreated") {
          items.push({
            ...base,
            kind: "election-created",
            titleKey: "activity.eventElectionCreated",
            descriptionKey: "activity.descElectionCreated",
            descriptionVars: {
              title: String(args.title),
              count: String(args.candidateCount),
              quorum: formatToken(args.quorumRequired as bigint, 18, 2, intlLocale),
            },
            actor: args.creator as `0x${string}`,
          });
        } else if (event.eventName === "BallotCast") {
          const abstained = Boolean(args.abstained);
          items.push({
            ...base,
            kind: "ballot-cast",
            titleKey: abstained ? "activity.eventBallotAbstained" : "activity.eventBallotCast",
            descriptionKey: abstained ? "activity.descAbstained" : "activity.descBallot",
            descriptionVars: {
              index: String(args.candidateIndex),
              weight: formatToken(args.weight as bigint, 18, 2, intlLocale),
            },
            actor: args.voter as `0x${string}`,
            weight: args.weight as bigint,
          });
        } else if (event.eventName === "ElectionFinalized") {
          const tie = Boolean(args.tie);
          const quorumReached = Boolean(args.quorumReached);
          items.push({
            ...base,
            kind: "election-finalized",
            titleKey: "activity.eventElectionFinalized",
            descriptionKey: !quorumReached
              ? "activity.descNoQuorum"
              : tie
                ? "activity.descTie"
                : "activity.descWinner",
            descriptionVars: {
              index: String(args.winnerIndex),
              weight: formatToken(args.winningVotes as bigint, 18, 2, intlLocale),
            },
          });
        }
      }

      return items.sort((left, right) => {
        if (left.blockNumber !== right.blockNumber) {
          return left.blockNumber > right.blockNumber ? -1 : 1;
        }
        return right.logIndex - left.logIndex;
      });
    },
  });

  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
