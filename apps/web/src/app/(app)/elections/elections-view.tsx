"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Info, Vote } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/ui/reveal";
import { LiveRegion } from "@/components/ui/live-region";
import { WalletButton } from "@/components/wallet/wallet-button";
import { EligibilityCard } from "@/components/elections/eligibility-card";
import { ElectionOverview } from "@/components/elections/election-overview";
import { CandidatePicker, type BallotChoice } from "@/components/elections/candidate-picker";
import { VoteReceiptCard, type BallotEvidence } from "@/components/elections/vote-receipt-card";
import { LiveResultsPanel } from "@/components/elections/live-results-panel";
import { ElectionResultsPanel } from "@/components/elections/election-results-panel";
import { useWallet } from "@/components/wallet/wallet-provider";
import {
  useElection,
  useElectionBallot,
  useElectionParticipation,
  useVoterEligibility,
} from "@/lib/hooks/use-election";
import { useGovernanceActions } from "@/lib/hooks/use-governance-actions";
import { useChainClock } from "@/lib/hooks/use-chain-clock";
import { useWalletToken } from "@/lib/hooks/use-wallet-token";
import { isElectionConfigured } from "@/lib/deployment";
import { useI18n } from "@/lib/i18n";
import { formatToken } from "@/lib/format";

/**
 * Election page.
 *
 * The flow mirrors the brief: verify → choose → confirm → recorded → live → result.
 * Two things are deliberately not faked:
 *
 *  1. "Verified" means `token.getPastVotes(address, snapshotBlock) > 0` — the same call
 *     `castBallot` makes. There is no whitelist in the contract.
 *  2. While voting is open, per-candidate totals read zero because `getResults()` reverts
 *     with `ResultsSealed`. The live panel therefore reports participation, which is
 *     genuinely public via `BallotCast` logs, instead of inventing a tally.
 */
export function ElectionsView() {
  const { t, intlLocale } = useI18n();
  const { address, isConnected } = useWallet();
  const { election, isLoading, error } = useElection();
  const { ballot } = useElectionBallot(address);
  const { now } = useChainClock();
  const { castBallot, finalizeElection, pendingAction } = useGovernanceActions();
  const { votes: currentVotes } = useWalletToken(address);

  const { eligibility } = useVoterEligibility(address, election?.snapshotBlock);
  const { participation } = useElectionParticipation(election, Boolean(election));

  const [choice, setChoice] = useState<BallotChoice | null>(null);

  // The selection belongs to a person, not to the page. Without this, switching demo
  // accounts would leave the previous voter's choice armed for the next signer.
  useEffect(() => {
    setChoice(null);
  }, [address]);

  const votingOpen = useMemo(() => {
    if (!election) return false;
    if (now === undefined) return election.state === 0;
    return election.state === 0 && now < Number(election.endTime);
  }, [election, now]);

  const hasVoted = Boolean(ballot?.hasVoted);
  const busy = pendingAction !== null;
  const eligible = Boolean(eligibility?.eligible);

  /**
   * Evidence for the receipt card.
   *
   * Prefer the `BallotCast` log, because it carries the transaction hash and block. The
   * fallback (`getBallot`) proves the ballot exists but has no hash, so the card waits
   * for the log rather than showing a hash it does not have.
   */
  const evidence: BallotEvidence | undefined = useMemo(() => {
    if (!address || !election) return undefined;
    const log = participation?.ballots.find(
      (item) => item.voter.toLowerCase() === address.toLowerCase(),
    );
    if (!log) return undefined;
    return {
      txHash: log.txHash,
      blockNumber: log.blockNumber,
      weight: log.weight,
      abstained: log.abstained,
      candidateName: log.abstained ? undefined : election.candidates[log.candidateIndex]?.name,
      candidateIndex: log.abstained ? undefined : log.candidateIndex,
      voter: address,
    };
  }, [address, election, participation]);

  /**
   * One polite announcement region for the whole page.
   *
   * Priority order is deliberate: the certified result once voting closes, then the
   * connected voter's own receipt, then live participation. A single region means a
   * screen reader hears one sentence per meaningful change instead of two competing
   * ones, and the countdown — which ticks every second — is never announced at all.
   */
  const announcement = useMemo(() => {
    const tally = election?.tally;
    if (!votingOpen && tally) {
      if (!tally.finalized) return t("election.resultsAnnouncePending");
      if (!tally.quorumReached) return t("election.resultsAnnounceNoQuorum");
      if (tally.tie) return t("election.resultsAnnounceTie");
      const winner = election?.candidates[tally.winnerIndex];
      return winner
        ? t("election.resultsAnnounceWinner", { name: winner.name })
        : t("election.resultsAnnouncePending");
    }

    if (evidence) {
      return t("election.receiptAnnounce", { block: evidence.blockNumber.toString() });
    }

    if (votingOpen && participation && election) {
      const quorumReached =
        election.quorumRequired > 0n && participation.weight >= election.quorumRequired;
      return t("election.liveAnnounce", {
        voters: participation.voters,
        weight: formatToken(participation.weight, 18, 2, intlLocale),
        status: quorumReached ? t("election.liveQuorumReached") : t("election.liveQuorumPending"),
      });
    }

    return "";
  }, [votingOpen, election, evidence, participation, t, intlLocale]);

  if (!isElectionConfigured) {
    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow={t("election.eyebrow")}
          title={t("election.title")}
          description={t("election.description")}
        />
        <Card>
          <CardContent className="flex flex-wrap items-center gap-2 py-6 text-sm text-text-secondary">
            <Info className="h-4 w-4 shrink-0 text-primary" aria-hidden />
            {t("election.notConfigured")} <code className="mono">npm run deploy:local</code>{" "}
            {t("election.notConfiguredAfter")}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={t("election.eyebrow")}
        title={t("election.title")}
        description={t("election.description")}
      />

      <LiveRegion testId="election-announcement">{announcement}</LiveRegion>

      <Reveal delay={0} offset={12}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-y border-ink/25 py-2.5 text-xs text-text-secondary">
          <Badge variant={votingOpen ? "violet" : "neutral"} dot>
            {votingOpen ? t("election.badgeVotingOpen") : t("election.resultsRevealed")}
          </Badge>
          <Badge variant="outline">
            <Vote className="mr-1 h-3 w-3" aria-hidden />
            {t("election.badgeSnapshot")}
          </Badge>
          <Badge variant="outline">{t("election.badgeSealed")}</Badge>
          <Badge variant="outline">{t("election.badgePlurality")}</Badge>
          {isConnected ? (
            <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.12em]">
              {t("election.currentPower")}{" "}
              <span className="text-ink">{formatToken(currentVotes, 18, 2, intlLocale)} CMNS</span>
            </span>
          ) : null}
        </div>
      </Reveal>

      {!isConnected ? (
        <Reveal delay={60} offset={12}>
          <Card className="overflow-hidden">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 border-l-[3px] border-primary py-5">
              <div className="flex min-w-0 items-start gap-3">
                <span className="stamp hidden shrink-0 text-primary sm:inline-flex">
                  {t("wallet.connect")}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-ink">
                    {t("election.connectTitle")}
                  </p>
                  <p className="mt-1 max-w-2xl text-xs leading-relaxed text-text-secondary">
                    {t("election.connectBody")}
                  </p>
                </div>
              </div>
              <WalletButton />
            </CardContent>
          </Card>
        </Reveal>
      ) : null}

      {error ? (
        <Card>
          <CardContent className="flex items-start gap-3 py-6 text-sm text-text-secondary">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
            <div>
              <p className="font-medium text-ink">{t("election.loadError")}</p>
              <p className="mt-1 text-xs">{t("election.loadErrorBody")}</p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Reveal delay={120} offset={14}>
        <EligibilityCard
          address={address}
          eligibility={eligibility}
          isLoading={!eligibility && Boolean(address)}
          hasVoted={hasVoted}
          abstained={ballot?.abstained}
          candidateName={
            ballot && !ballot.abstained
              ? election?.candidates[ballot.candidateIndex]?.name
              : undefined
          }
        />
      </Reveal>

      {election ? (
        <Reveal delay={140} offset={14}>
          <ElectionOverview
            election={election}
            now={now}
            votingOpen={votingOpen}
            voters={participation?.voters}
          />
        </Reveal>
      ) : null}

      {isLoading && !election ? (
        <Card>
          <CardContent className="space-y-3 py-6">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      ) : election ? (
        <>
          {evidence ? (
            <Reveal delay={150} offset={14}>
              <VoteReceiptCard evidence={evidence} electionAddress={election.address} />
            </Reveal>
          ) : null}

          <Reveal delay={180} offset={14}>
            <CandidatePicker
              election={election}
              choice={choice}
              onChoose={setChoice}
              onClear={() => setChoice(null)}
              onCast={async () => {
                if (!choice) return;
                await castBallot(
                  choice.kind === "candidate" ? choice.index : 0,
                  choice.kind === "abstain",
                );
                setChoice(null);
              }}
              onAbstain={async () => {
                // Abstention is a single click: there is nothing to pick, and the button
                // label already states what the ballot will do.
                await castBallot(0, true);
                setChoice(null);
              }}
              weight={eligibility?.weight}
              votingOpen={votingOpen}
              hasVoted={hasVoted}
              busy={busy}
              eligible={eligible}
            />
          </Reveal>

          {votingOpen ? (
            <Reveal delay={210} offset={14}>
              <LiveResultsPanel
                election={election}
                participation={participation}
                now={now}
                isLoading={!participation}
              />
            </Reveal>
          ) : (
            <Reveal delay={210} offset={14}>
              {election.tally ? (
                <ElectionResultsPanel
                  election={election}
                  onFinalize={async () => {
                    await finalizeElection();
                  }}
                  busy={busy}
                />
              ) : (
                // The deadline has passed in chain time but the refetch that reveals the
                // totals has not landed yet. Say so instead of rendering an empty slot.
                <Card>
                  <CardContent className="flex items-center gap-2 py-6 text-sm text-text-secondary">
                    <Skeleton className="h-4 w-4 rounded-full" />
                    {t("common.loadingEllipsis")}
                  </CardContent>
                </Card>
              )}
            </Reveal>
          )}

          <Reveal delay={240} offset={12}>
            <div className="flex items-start gap-3 border-[1.5px] border-warning/30 bg-warning/[0.04] px-4 py-3 text-xs leading-relaxed text-text-secondary">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden />
              <p className="min-w-0 flex-1">{t("election.securityNote")}</p>
              <span className="stamp hidden shrink-0 text-warning md:inline-flex">
                {t("election.sealedStamp")}
              </span>
            </div>
          </Reveal>
        </>
      ) : null}
    </div>
  );
}
