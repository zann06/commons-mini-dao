"use client";

import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { parseEventLogs, type Hash, type TransactionReceipt } from "viem";
import { usePublicClient } from "wagmi";
import { governorAbi, tokenAbi, electionAbi } from "@/generated/abis";
import { contracts } from "@/lib/deployment";
import { anvilChain } from "@/lib/wagmi";
import { getErrorMessage } from "@/lib/errors";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { useWallet } from "@/components/wallet/wallet-provider";
import { useToast } from "@/components/ui/toast";

export type CreateProposalInput = {
  title: string;
  description: string;
  votingDuration: number;
  actionType: number;
  recipient: `0x${string}`;
  amount: bigint;
  memo: string;
};

export type BallotResult = {
  receipt: TransactionReceipt;
  /** Weight the contract recorded for this ballot, from the `BallotCast` event. */
  weight: bigint;
  abstained: boolean;
  candidateIndex: number;
};

export function useGovernanceActions() {
  const { walletClient, address, isWrongNetwork } = useWallet();
  const publicClient = usePublicClient();
  const queryClient = useQueryClient();
  const { toast, dismiss } = useToast();
  const { t } = useI18n();
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [pendingActionKey, setPendingActionKey] = useState<TranslationKey | null>(null);

  const send = useCallback(
    async (
      actionKey: TranslationKey,
      write: () => Promise<Hash>,
    ): Promise<TransactionReceipt | undefined> => {
      const label = t(actionKey);

      if (!walletClient || !address) {
        toast({
          title: t("toast.connectFirst"),
          description: t("toast.connectFirstBody"),
          variant: "error",
        });
        return undefined;
      }
      if (isWrongNetwork) {
        toast({
          title: t("toast.wrongNetwork"),
          description: t("toast.wrongNetworkBody"),
          variant: "error",
        });
        return undefined;
      }
      if (!publicClient) {
        toast({
          title: t("toast.rpcUnavailable"),
          description: t("toast.rpcUnavailableBody"),
          variant: "error",
        });
        return undefined;
      }

      setPendingAction(label);
      setPendingActionKey(actionKey);
      let activeToast = toast({
        title: t("toast.confirm", { action: label }),
        description: t("toast.confirmBody"),
        variant: "pending",
      });

      try {
        const hash = await write();
        dismiss(activeToast);
        activeToast = toast({
          title: t("toast.submitted", { action: label }),
          description: t("toast.submittedBody"),
          variant: "pending",
          hash,
        });

        const receipt = await publicClient.waitForTransactionReceipt({ hash });
        if (receipt.status !== "success") {
          throw new Error(t("toast.reverted"));
        }

        dismiss(activeToast);
        await queryClient.invalidateQueries();
        toast({
          title: t("toast.confirmed", { action: label }),
          description: t("toast.confirmedBody"),
          variant: "success",
          hash,
        });
        return receipt;
      } catch (error) {
        dismiss(activeToast);
        toast({
          title: t("toast.failed", { action: label }),
          description: getErrorMessage(error, t),
          variant: "error",
        });
        return undefined;
      } finally {
        setPendingAction(null);
        setPendingActionKey(null);
      }
    },
    [address, dismiss, isWrongNetwork, publicClient, queryClient, t, toast, walletClient],
  );

  const createProposal = useCallback(
    async (input: CreateProposalInput) => {
      const receipt = await send("toast.actionCreateProposal", async () => {
        if (!walletClient || !address) throw new Error("Connect a wallet first.");
        return walletClient.writeContract({
          address: contracts.governor,
          abi: governorAbi,
          functionName: "createProposal",
          args: [
            input.title,
            input.description,
            BigInt(input.votingDuration),
            input.actionType,
            input.recipient,
            input.amount,
            input.memo,
          ],
          account: address,
          chain: anvilChain,
        });
      });

      if (!receipt) return undefined;

      const events = parseEventLogs({
        abi: governorAbi,
        logs: receipt.logs,
        eventName: "ProposalCreated",
      });
      return { receipt, proposalId: events[0]?.args.proposalId };
    },
    [address, send, walletClient],
  );

  const castVote = useCallback(
    async (proposalId: bigint, support: number) =>
      send(
        support === 1
          ? "toast.actionVoteFor"
          : support === 0
            ? "toast.actionVoteAgainst"
            : "toast.actionVoteAbstain",
        async () => {
          if (!walletClient || !address) throw new Error("Connect a wallet first.");
          return walletClient.writeContract({
            address: contracts.governor,
            abi: governorAbi,
            functionName: "castVote",
            args: [proposalId, support],
            account: address,
            chain: anvilChain,
          });
        },
      ),
    [address, send, walletClient],
  );

  const queueProposal = useCallback(
    async (proposalId: bigint) =>
      send("toast.actionQueue", async () => {
        if (!walletClient || !address) throw new Error("Connect a wallet first.");
        return walletClient.writeContract({
          address: contracts.governor,
          abi: governorAbi,
          functionName: "queue",
          args: [proposalId],
          account: address,
          chain: anvilChain,
        });
      }),
    [address, send, walletClient],
  );

  const executeProposal = useCallback(
    async (proposalId: bigint) =>
      send("toast.actionExecute", async () => {
        if (!walletClient || !address) throw new Error("Connect a wallet first.");
        return walletClient.writeContract({
          address: contracts.governor,
          abi: governorAbi,
          functionName: "execute",
          args: [proposalId],
          account: address,
          chain: anvilChain,
        });
      }),
    [address, send, walletClient],
  );

  const delegateVotes = useCallback(
    async () =>
      send("toast.actionDelegate", async () => {
        if (!walletClient || !address) throw new Error("Connect a wallet first.");
        return walletClient.writeContract({
          address: contracts.token,
          abi: tokenAbi,
          functionName: "delegate",
          args: [address],
          account: address,
          chain: anvilChain,
        });
      }),
    [address, send, walletClient],
  );

  /**
   * Cast a ballot and return the mined receipt.
   *
   * The receipt is the evidence the "Your vote status" card renders: transaction hash
   * and block number both come from it, so nothing on that card is inferred.
   */
  const castBallot = useCallback(
    async (candidateIndex: number, abstain: boolean): Promise<BallotResult | undefined> => {
      const receipt = await send(
        abstain ? "toast.actionCastAbstention" : "toast.actionCastBallot",
        async () => {
          if (!walletClient || !address) throw new Error("Connect a wallet first.");
          if (!contracts.election) throw new Error("No election is deployed.");
          return walletClient.writeContract({
            address: contracts.election,
            abi: electionAbi,
            functionName: "castBallot",
            args: [candidateIndex, abstain],
            account: address,
            chain: anvilChain,
          });
        },
      );

      if (!receipt) return undefined;

      const events = parseEventLogs({
        abi: electionAbi,
        logs: receipt.logs,
        eventName: "BallotCast",
      });
      const event = events[0];

      return {
        receipt,
        weight: event?.args.weight ?? 0n,
        abstained: event?.args.abstained ?? abstain,
        candidateIndex: event ? Number(event.args.candidateIndex) : candidateIndex,
      };
    },
    [address, send, walletClient],
  );

  const finalizeElection = useCallback(
    async () =>
      send("toast.actionFinalize", async () => {
        if (!walletClient || !address) throw new Error("Connect a wallet first.");
        if (!contracts.election) throw new Error("No election is deployed.");
        return walletClient.writeContract({
          address: contracts.election,
          abi: electionAbi,
          functionName: "finalize",
          args: [],
          account: address,
          chain: anvilChain,
        });
      }),
    [address, send, walletClient],
  );

  return {
    pendingAction,
    /**
     * Stable identifier for the in-flight action. `pendingAction` is already translated,
     * so comparing it to a literal breaks as soon as the locale changes; callers that need
     * to know *which* action is running should match on this instead.
     */
    pendingActionKey,
    createProposal,
    castVote,
    queueProposal,
    executeProposal,
    delegateVotes,
    castBallot,
    finalizeElection,
  };
}
