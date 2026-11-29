"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  Gavel,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Address, TxHash } from "@/components/ui/hash";
import { Reveal } from "@/components/ui/reveal";
import { WalletButton } from "@/components/wallet/wallet-button";
import { useWallet } from "@/components/wallet/wallet-provider";
import {
  ProposalStatusBadge,
  ProposalStateDescription,
} from "@/components/proposals/proposal-status";
import { VoteBar } from "@/components/proposals/vote-bar";
import { QuorumMeter, ApprovalMeter } from "@/components/proposals/governance-meters";
import { ActionSummary } from "@/components/proposals/action-summary";
import { ProposalTimeline } from "@/components/proposals/proposal-timeline";
import { ActivityFeed } from "@/components/activity/activity-feed";
import { useProposal } from "@/lib/hooks/use-proposal";
import { useDao } from "@/lib/hooks/use-dao";
import { useChainClock } from "@/lib/hooks/use-chain-clock";
import { useActivity } from "@/lib/hooks/use-activity";
import { useGovernanceActions } from "@/lib/hooks/use-governance-actions";
import { useCountUp } from "@/lib/hooks/use-count-up";
import { ACTION_KEY, PROPOSAL_STATE_KEY, VOTE_KEY, VOTE_TYPE } from "@/lib/constants";
import { contracts } from "@/lib/deployment";
import { useI18n } from "@/lib/i18n";
import { formatBps, formatCountdown, formatDuration, formatToken, formatUtc } from "@/lib/format";
import { getRevertName } from "@/lib/errors";
import { cn } from "@/lib/utils";
import type { ProposalOutcome } from "@/types/governance";

export function ProposalDetailView({ id }: { id: string }) {
  const { t, intlLocale } = useI18n();
  const { address, isConnected, isWrongNetwork, mounted } = useWallet();
  const { dao } = useDao();
  const { proposal, state, outcome, receipt, snapshotPower, isLoading, isError, error, refetch } =
    useProposal(id, address);
  const { now } = useChainClock();
  const { items: activity, isLoading: activityLoading } = useActivity();
  const { castVote, queueProposal, executeProposal, pendingActionKey } = useGovernanceActions();

  const notFound = getRevertName(error) === "ProposalNotFound";
  const proposalActivity = proposal
    ? activity.filter((item) => item.proposalId === proposal.id)
    : [];

  if (isLoading && !proposal) {
    return <ProposalSkeleton />;
  }

  if (isError || !proposal) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <EmptyState
          icon={<FileText className="h-5 w-5" aria-hidden />}
          title={notFound ? t("proposalDetail.notFound") : t("proposalDetail.couldNotLoad")}
          description={
            notFound ? t("proposalDetail.notFoundDescription") : t("proposalDetail.notFoundHint")
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={() => refetch()}>
                {t("common.retry")}
              </Button>
              <ButtonLink href="/dao/demo/proposals">
                {t("proposalDetail.backToProposals")}
              </ButtonLink>
            </div>
          }
        />
      </div>
    );
  }

  const participation = proposal.forVotes + proposal.againstVotes + proposal.abstainVotes;
  const decisive = proposal.forVotes + proposal.againstVotes;
  const fallbackOutcome: ProposalOutcome = {
    quorumReached: participation >= proposal.quorumRequired,
    approvalReached:
      decisive > 0n && proposal.forVotes * 10_000n >= decisive * proposal.approvalThresholdBps,
    participation,
    approvalBps: decisive === 0n ? 0n : (proposal.forVotes * 10_000n) / decisive,
    quorumRequired: proposal.quorumRequired,
    currentState: state ?? 0,
  };
  const result = outcome ?? fallbackOutcome;
  const votingOpen = state === 0;
  const votingEnded = now !== undefined && now >= Number(proposal.endTime);
  const executionReady = state === 3 && now !== undefined && now >= Number(proposal.executeAfter);
  const queued = state === 3;
  const executed = state === 4;
  const defeated = state === 1;
  const pendingVote = pendingActionKey?.startsWith("toast.actionVote") ?? false;
  const pendingQueue = pendingActionKey === "toast.actionQueue";
  const pendingExecute = pendingActionKey === "toast.actionExecute";
  const actionLabel = ACTION_KEY[proposal.actionType]
    ? t(ACTION_KEY[proposal.actionType])
    : t("proposalDetail.proposal");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-ink/25 py-2 font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-text-secondary">
        <Link
          href="/dao/demo/proposals"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden />
          {t("common.proposals")}
        </Link>
        <span className="text-civic">
          {t("proposalCard.docket", { id: proposal.id.toString() })}
        </span>
      </div>

      <PageHeader
        eyebrow={`${actionLabel} · ${t("dao.eyebrow")}`}
        title={proposal.title}
        description={null}
        actions={
          <div className="flex flex-col items-end gap-2">
            <ProposalStatusBadge state={state} testId="proposal-state" className="text-xs" />
            <ProposalStateDescription state={state} />
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-secondary">
        <span>
          {t("proposalDetail.proposedBy")} <Address address={proposal.proposer} chars={5} />
        </span>
        <span className="hidden sm:inline" aria-hidden>
          ·
        </span>
        <span>{formatUtc(proposal.createdAt, intlLocale)}</span>
        <span className="hidden sm:inline" aria-hidden>
          ·
        </span>
        <span>
          {t("common.snapshotBlock")}{" "}
          <span className="mono text-ink">{proposal.snapshotBlock.toString()}</span>
        </span>
        <span className="hidden sm:inline" aria-hidden>
          ·
        </span>
        <span>
          {t("common.quorum")}{" "}
          <span className="text-ink">
            {formatToken(proposal.quorumRequired, 18, 2, intlLocale)} CMNS
          </span>
        </span>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <Reveal delay={0}>
            <Card>
              <CardHeader
                title={t("proposalDetail.description")}
                action={<Badge variant="outline">{t("common.immutable")}</Badge>}
              />
              <CardContent>
                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-text-secondary">
                  {proposal.description}
                </p>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={70}>
            <Card>
              <CardHeader
                title={t("proposalDetail.yourVote")}
                description={
                  votingOpen
                    ? t("proposalDetail.votingOpenHint")
                    : t("proposalDetail.votingClosedHint")
                }
                action={
                  receipt?.hasVoted ? (
                    <Badge variant="success" dot>
                      {t("proposalDetail.recorded")}
                    </Badge>
                  ) : votingOpen ? (
                    <Badge variant="violet" dot>
                      {t("proposalDetail.open")}
                    </Badge>
                  ) : (
                    <Badge variant="outline">{t("proposalDetail.closed")}</Badge>
                  )
                }
              />
              <CardContent className="space-y-4">
                {!mounted ? (
                  <Skeleton className="h-20 w-full" />
                ) : !isConnected ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="max-w-md text-xs leading-relaxed text-text-secondary">
                      {t("proposalDetail.connectToVote")}
                    </p>
                    <WalletButton />
                  </div>
                ) : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="border-[1.5px] border-ink/25 bg-background/60 p-3">
                        <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                          {t("proposalDetail.yourSnapshotPower")}
                        </p>
                        <p
                          className="mono mt-1 text-lg font-semibold tabular-nums text-ink"
                          data-testid="snapshot-power"
                        >
                          {snapshotPower === undefined
                            ? "—"
                            : `${formatToken(snapshotPower, 18, 2, intlLocale)} CMNS`}
                        </p>
                        <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-text-secondary">
                          {t("treasury.block", { number: proposal.snapshotBlock.toString() })}
                        </p>
                      </div>
                      <div className="border-[1.5px] border-ink/25 bg-background/60 p-3">
                        <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                          {t("proposalDetail.connectedAddress")}
                        </p>
                        <p className="mono mt-1 text-sm font-medium tabular-nums text-ink">
                          <Address address={address} chars={5} />
                        </p>
                        <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-text-secondary">
                          {t("proposalDetail.oneVotePerAddress")}
                        </p>
                      </div>
                    </div>

                    {receipt?.hasVoted ? (
                      <div
                        className="border-l-[3px] border-success bg-success/[0.07] px-4 py-3 text-sm text-success"
                        data-testid="vote-receipt"
                      >
                        {t("proposalDetail.voteRecorded", {
                          support: VOTE_KEY[receipt.support]
                            ? t(VOTE_KEY[receipt.support])
                            : t("activity.descVoteFallback"),
                          weight: formatToken(receipt.weight, 18, 2, intlLocale),
                        })}{" "}
                        {t("proposalDetail.voteRecordedNote")}
                      </div>
                    ) : snapshotPower === 0n ? (
                      <p className="border-[1.5px] border-warning/45 bg-warning/[0.06] px-4 py-3 text-xs text-warning">
                        {t("proposalDetail.zeroWeight", {
                          block: proposal.snapshotBlock.toString(),
                        })}
                      </p>
                    ) : !votingOpen ? (
                      <p className="border-[1.5px] border-ink/25 bg-background/60 px-4 py-3 text-xs text-text-secondary">
                        {t("proposalDetail.missedDeadline")}
                      </p>
                    ) : null}

                    {isWrongNetwork ? (
                      <p className="flex items-center gap-2 text-xs text-danger">
                        <AlertTriangle className="h-4 w-4" aria-hidden />
                        {t("proposalDetail.switchNetworkVote")}
                      </p>
                    ) : null}

                    <div className="grid gap-2 sm:grid-cols-3">
                      <VoteButton
                        label={t("vote.for")}
                        testId="vote-for"
                        variant="primary"
                        disabled={
                          !votingOpen ||
                          Boolean(receipt?.hasVoted) ||
                          snapshotPower === 0n ||
                          pendingVote ||
                          isWrongNetwork
                        }
                        loading={pendingActionKey === "toast.actionVoteFor"}
                        onClick={() => castVote(proposal.id, VOTE_TYPE.For)}
                      />
                      <VoteButton
                        label={t("vote.against")}
                        testId="vote-against"
                        variant="danger"
                        disabled={
                          !votingOpen ||
                          Boolean(receipt?.hasVoted) ||
                          snapshotPower === 0n ||
                          pendingVote ||
                          isWrongNetwork
                        }
                        loading={pendingActionKey === "toast.actionVoteAgainst"}
                        onClick={() => castVote(proposal.id, VOTE_TYPE.Against)}
                      />
                      <VoteButton
                        label={t("vote.abstain")}
                        testId="vote-abstain"
                        variant="secondary"
                        disabled={
                          !votingOpen ||
                          Boolean(receipt?.hasVoted) ||
                          snapshotPower === 0n ||
                          pendingVote ||
                          isWrongNetwork
                        }
                        loading={pendingActionKey === "toast.actionVoteAbstain"}
                        onClick={() => castVote(proposal.id, VOTE_TYPE.Abstain)}
                      />
                    </div>

                    <p className="text-[11px] leading-relaxed text-text-secondary">
                      {t("proposalDetail.abstainNote")}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={140}>
            <Card data-testid="tally">
              <CardHeader
                title={t("proposalDetail.onChainTally")}
                description={t("proposalDetail.onChainTallyDescription")}
                action={<Badge variant="outline">{t("proposalDetail.snapshotWeights")}</Badge>}
              />
              <CardContent className="space-y-5">
                <VoteBar
                  forVotes={proposal.forVotes}
                  againstVotes={proposal.againstVotes}
                  abstainVotes={proposal.abstainVotes}
                />

                <div className="grid gap-2 sm:grid-cols-3">
                  <TallyCell
                    label={t("vote.for")}
                    value={proposal.forVotes}
                    total={participation}
                    tone="violet"
                  />
                  <TallyCell
                    label={t("vote.against")}
                    value={proposal.againstVotes}
                    total={participation}
                    tone="danger"
                  />
                  <TallyCell
                    label={t("vote.abstain")}
                    value={proposal.abstainVotes}
                    total={participation}
                    tone="neutral"
                  />
                </div>

                <div className="grid gap-5 border-t border-ink/15 pt-4 sm:grid-cols-2">
                  <QuorumMeter
                    participation={result.participation}
                    quorumRequired={result.quorumRequired}
                    quorumReached={result.quorumReached}
                  />
                  <ApprovalMeter
                    forVotes={proposal.forVotes}
                    againstVotes={proposal.againstVotes}
                    approvalBps={result.approvalBps}
                    thresholdBps={proposal.approvalThresholdBps}
                    approvalReached={result.approvalReached}
                  />
                </div>

                <div
                  className={cn(
                    "rounded-sm border-[1.5px] px-4 py-3 text-xs leading-relaxed",
                    votingOpen
                      ? "border-ink/25 bg-background/60 text-text-secondary"
                      : result.quorumReached && result.approvalReached
                        ? "border-success/50 bg-success/[0.07] text-success"
                        : "border-danger/45 bg-danger/[0.06] text-danger",
                  )}
                >
                  {votingOpen
                    ? t("proposalDetail.votingStillOpen")
                    : result.quorumReached && result.approvalReached
                      ? t("proposalDetail.quorumAndApprovalMet")
                      : !result.quorumReached
                        ? t("proposalDetail.quorumMissed", {
                            participation: formatToken(result.participation, 18, 2, intlLocale),
                            required: formatToken(result.quorumRequired, 18, 2, intlLocale),
                          })
                        : t("proposalDetail.approvalNotMet")}
                </div>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={190}>
            <Card>
              <CardHeader
                title={t("proposalDetail.timeline")}
                description={t("proposalDetail.timelineDescription")}
              />
              <CardContent>
                <ProposalTimeline
                  proposal={proposal}
                  state={state ?? 0}
                  activity={proposalActivity}
                  now={now}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                title={t("proposalDetail.activity")}
                description={t("proposalDetail.activityDescription")}
                action={
                  <Badge variant="outline">
                    {t("proposalDetail.eventsCount", { count: proposalActivity.length })}
                  </Badge>
                }
              />
              {activityLoading ? (
                <div className="space-y-3 p-5">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <ActivityFeed
                  items={proposalActivity}
                  emptyTitle={t("proposalDetail.noEvents")}
                  emptyDescription={t("proposalDetail.noEventsDescription")}
                />
              )}
            </Card>
          </Reveal>
        </div>

        <div className="space-y-5">
          <Reveal delay={100}>
            <Card>
              <CardHeader title={t("proposalDetail.proposedAction")} />
              <CardContent>
                <ActionSummary proposal={proposal} />
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={150}>
            <Card>
              <CardHeader
                title={t("proposalDetail.execution")}
                description={t("proposalDetail.executionDescription")}
                action={
                  <Badge variant="outline">
                    {PROPOSAL_STATE_KEY[state ?? 0]
                      ? t(PROPOSAL_STATE_KEY[state ?? 0])
                      : t("common.unknown")}
                  </Badge>
                }
              />
              <CardContent className="space-y-4">
                {votingOpen ? (
                  <div className="space-y-3">
                    <div className="flex items-start gap-2.5 text-xs leading-relaxed text-text-secondary">
                      <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
                      <span>
                        {votingEnded
                          ? t("proposalDetail.votingClosesNow")
                          : now !== undefined
                            ? t("proposalDetail.votingClosesIn", {
                                time: formatCountdown(Number(proposal.endTime) - now),
                              })
                            : t("proposalDetail.votingClosesAtDeadline")}{" "}
                        {t("proposalDetail.queueOnlyAfterPass")}
                      </span>
                    </div>
                    <div className="rounded-sm border border-ink/20 bg-background/60 p-3 text-[11px] text-text-secondary">
                      {t("proposalDetail.deadline")}{" "}
                      <span className="mono text-ink">
                        {formatUtc(proposal.endTime, intlLocale)}
                      </span>
                    </div>
                  </div>
                ) : defeated ? (
                  <div className="space-y-2 text-xs leading-relaxed text-text-secondary">
                    <p className="flex items-center gap-2 font-medium text-danger">
                      <AlertTriangle className="h-4 w-4" aria-hidden />
                      {t("proposalDetail.proposalDefeated")}
                    </p>
                    <p>
                      {!result.quorumReached
                        ? t("proposalDetail.quorumNotReached")
                        : t("proposalDetail.approvalThresholdNotReached")}
                    </p>
                  </div>
                ) : state === 2 ? (
                  <div className="space-y-3">
                    <p className="flex items-center gap-2 text-xs font-medium text-success">
                      <CheckCircle2 className="h-4 w-4" aria-hidden />
                      {t("proposalDetail.passedReadyToQueue")}
                    </p>
                    <p className="text-[11px] leading-relaxed text-text-secondary">
                      {t("proposalDetail.queueStartsDelay", {
                        delay: dao
                          ? formatDuration(dao.executionDelay, intlLocale)
                          : t("common.unknown"),
                      })}
                    </p>
                    <Button
                      className="w-full"
                      onClick={() => queueProposal(proposal.id)}
                      loading={pendingQueue}
                      disabled={!isConnected || isWrongNetwork || pendingQueue}
                      data-testid="queue-button"
                      icon={<Lock className="h-4 w-4" aria-hidden />}
                    >
                      {t("proposalDetail.queueProposal")}
                    </Button>
                    {!isConnected ? (
                      <p className="text-center text-[11px] text-text-secondary">
                        {t("proposalDetail.connectToQueue")}
                      </p>
                    ) : null}
                  </div>
                ) : queued ? (
                  <div className="space-y-3">
                    <p className="flex items-center gap-2 text-xs font-medium text-warning">
                      <Clock3 className="h-4 w-4" aria-hidden />
                      {t("proposalDetail.queuedDelayActive")}
                    </p>
                    <div className="rounded-sm border border-ink/20 bg-background/60 p-3 text-[11px] text-text-secondary">
                      {t("proposalDetail.eligibleAt")}{" "}
                      <span className="mono text-ink">
                        {formatUtc(proposal.executeAfter, intlLocale)}
                      </span>
                      {!executionReady && now !== undefined ? (
                        <span className="block text-warning">
                          {t("proposalDetail.remaining", {
                            time: formatCountdown(Number(proposal.executeAfter) - now),
                          })}
                        </span>
                      ) : null}
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => executeProposal(proposal.id)}
                      loading={pendingExecute}
                      disabled={!executionReady || !isConnected || isWrongNetwork || pendingExecute}
                      data-testid="execute-button"
                      icon={<Gavel className="h-4 w-4" aria-hidden />}
                    >
                      {executionReady
                        ? t("proposalDetail.executeProposal")
                        : t("proposalDetail.executionLocked")}
                    </Button>
                    <p className="text-[11px] leading-relaxed text-text-secondary">
                      {t("proposalDetail.anyoneMayExecute")}
                    </p>
                  </div>
                ) : executed ? (
                  <div className="space-y-3">
                    <p className="flex items-center gap-2 text-xs font-medium text-success">
                      <CheckCircle2 className="h-4 w-4" aria-hidden />
                      {t("proposalDetail.executed")}
                    </p>
                    <p className="text-[11px] leading-relaxed text-text-secondary">
                      {t("proposalDetail.executedOnce")}
                      <span className="mono text-primary"> AlreadyExecuted</span>.
                    </p>
                    {proposalActivity
                      .filter((item) => item.kind === "proposal-executed")
                      .map((item) => (
                        <div
                          key={item.id}
                          className="rounded-sm border border-ink/20 bg-background/60 p-2.5"
                        >
                          <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-text-secondary">
                            {t("proposalDetail.executionTransaction")}
                          </p>
                          <TxHash hash={item.txHash} chars={10} />
                        </div>
                      ))}
                  </div>
                ) : null}

                <div className="border-t border-ink/15 pt-3">
                  <p className="flex items-center gap-1.5 text-[11px] text-text-secondary">
                    <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden />
                    {t("proposalDetail.executionValidates")}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={200}>
            <Card>
              <CardHeader title={t("proposalDetail.details")} />
              <CardContent className="space-y-2.5 text-xs">
                <DetailRow
                  label={t("proposalDetail.proposalId")}
                  value={<span className="mono">#{proposal.id.toString()}</span>}
                />
                <DetailRow label={t("common.action")} value={actionLabel} />
                <DetailRow
                  label={t("proposalDetail.votingStarted")}
                  value={formatUtc(proposal.startTime, intlLocale)}
                />
                <DetailRow
                  label={t("proposalDetail.votingEnds")}
                  value={formatUtc(proposal.endTime, intlLocale)}
                />
                <DetailRow
                  label={t("common.snapshotBlock")}
                  value={<span className="mono">{proposal.snapshotBlock.toString()}</span>}
                />
                <DetailRow
                  label={t("proposalDetail.quorumRequired")}
                  value={`${formatToken(proposal.quorumRequired, 18, 2, intlLocale)} CMNS`}
                />
                <DetailRow
                  label={t("common.approvalThreshold")}
                  value={formatBps(proposal.approvalThresholdBps, intlLocale)}
                />
                <DetailRow
                  label={t("common.governor")}
                  value={<Address address={contracts.governor} chars={5} />}
                />
                <DetailRow
                  label={t("common.treasury")}
                  value={<Address address={dao?.treasuryAddress ?? contracts.treasury} chars={5} />}
                />
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={250}>
            <div className="rounded-sm border-[1.5px] border-warning/45 bg-warning/[0.06] p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-warning">
                <AlertTriangle className="h-4 w-4" aria-hidden />
                {t("proposalDetail.localDemo")}
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-text-secondary">
                {t("proposalDetail.localDemoBody")}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

function VoteButton({
  label,
  testId,
  variant,
  disabled,
  loading,
  onClick,
}: {
  label: string;
  testId: string;
  variant: "primary" | "secondary" | "danger";
  disabled: boolean;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant={variant}
      onClick={onClick}
      disabled={disabled}
      loading={loading}
      data-testid={testId}
      className="w-full"
    >
      {label}
    </Button>
  );
}

function TallyCell({
  label,
  value,
  total,
  tone,
}: {
  label: string;
  value: bigint;
  total: bigint;
  tone: "violet" | "danger" | "neutral";
}) {
  const { intlLocale } = useI18n();
  const animated = useCountUp(value);
  const percent = total === 0n ? 0 : Number((value * 10_000n) / total) / 100;
  const toneClass =
    tone === "violet" ? "text-primary" : tone === "danger" ? "text-danger" : "text-text-secondary";

  return (
    <div className="rounded-sm border-[1.5px] border-ink/25 bg-background/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              tone === "violet"
                ? "bg-primary"
                : tone === "danger"
                  ? "bg-danger"
                  : "bg-text-secondary/50",
            )}
            aria-hidden
          />
          {label}
        </span>
        <span className={cn("text-[11px]", toneClass)}>{percent.toFixed(1)}%</span>
      </div>
      <p className="mono mt-1.5 text-lg font-semibold tabular-nums text-ink">
        {formatToken(animated, 18, 2, intlLocale)}
      </p>
      <p className="text-[10px] text-text-secondary">CMNS</p>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-ink/15 pb-2.5 last:border-0 last:pb-0">
      <span className="text-text-secondary">{label}</span>
      <span className="text-right text-ink">{value}</span>
    </div>
  );
}

function ProposalSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-4 w-32" />
      <div className="space-y-3">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
        <div className="space-y-5">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    </div>
  );
}
