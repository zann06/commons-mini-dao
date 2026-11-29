"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Info,
  MinusCircle,
  ShieldCheck,
  Trophy,
  Vote,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { AnimatedBar } from "@/components/ui/animated-bar";
import { PaperAvatar } from "@/components/elections/paper-avatar";
import { useI18n } from "@/lib/i18n";
import { formatToken, percentOf, shortAddress } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ElectionInfo } from "@/types/governance";

export type BallotChoice = { kind: "candidate"; index: number } | { kind: "abstain" };

/**
 * The ballot paper: candidate rows, the confirm stub, and the action bar.
 *
 * Everything lives in one card on purpose. Splitting "choose" and "confirm" into two
 * cards made the primary button unmount between steps, which is both a worse flow and
 * untestable: a disabled-but-present control is a real statement about contract state,
 * an absent one is not. Here the submit button is always rendered while voting is open,
 * and choosing a candidate turns it from disabled into armed.
 *
 * Per-candidate totals render zero while voting is open because `getResults()` reverts
 * with `ResultsSealed` — the zeros are the contract's answer, not a placeholder.
 */
export function CandidatePicker({
  election,
  choice,
  onChoose,
  onClear,
  onCast,
  onAbstain,
  weight,
  votingOpen,
  hasVoted,
  busy,
  eligible,
}: {
  election: ElectionInfo;
  choice: BallotChoice | null;
  onChoose: (choice: BallotChoice) => void;
  onClear: () => void;
  onCast: () => void;
  onAbstain: () => void;
  weight: bigint | undefined;
  votingOpen: boolean;
  hasVoted: boolean;
  busy: boolean;
  eligible: boolean;
}) {
  const { t, intlLocale } = useI18n();

  const totalVotes = election.candidates.reduce((sum, candidate) => sum + candidate.votes, 0n);
  const tally = election.tally;
  const certified = Boolean(tally?.finalized);
  const leadingIndex = election.candidates.reduce(
    (best, candidate, index) =>
      candidate.votes > (election.candidates[best]?.votes ?? -1n) ? index : best,
    0,
  );

  const selectedName =
    choice?.kind === "candidate" ? election.candidates[choice.index]?.name : undefined;

  const blocked = hasVoted || busy || !eligible || !votingOpen;
  const canSubmit = Boolean(choice) && !blocked;

  const status = hasVoted
    ? t("election.stateAlreadyVoted")
    : !eligible
      ? t("election.statusIneligible")
      : !choice
        ? t("election.stateSelectFirst")
        : t("election.stateReady");

  return (
    <Card className="overflow-hidden" data-testid="ballot-paper">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b-[3px] border-ink bg-background/60 px-5 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
        <span className="inline-flex items-center gap-2 font-semibold text-civic">
          <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
          {t("election.ballotHeader")}
        </span>
        <span>
          {t("election.ballotSecret")} · {election.candidateCount} {t("election.candidates")}
        </span>
        <span className={votingOpen ? "text-primary" : "text-text-secondary"}>
          {votingOpen ? t("election.stampOpen") : t("election.stampClosed")}
        </span>
      </div>

      <CardHeader
        eyebrow={t("election.ballot")}
        title={t("election.candidates")}
        description={
          votingOpen ? t("election.chooseDescription") : t("election.chooseClosedDescription")
        }
        action={
          <span className={votingOpen ? "stamp text-primary" : "stamp text-text-secondary"}>
            {votingOpen ? t("election.badgeSealed") : t("election.resultsRevealed")}
          </span>
        }
      />

      <CardContent className="space-y-3 py-5">
        {election.candidates.length === 0 ? (
          <EmptyState
            title={t("election.noCandidates")}
            description={t("election.noCandidatesDescription")}
          />
        ) : (
          election.candidates.map((candidate) => {
            const isSelected = choice?.kind === "candidate" && choice.index === candidate.index;
            const isWinner = Boolean(
              certified &&
              !tally?.tie &&
              tally?.quorumReached &&
              tally.winnerIndex === candidate.index,
            );
            const isLeading =
              certified &&
              !isWinner &&
              candidate.votes > 0n &&
              candidate.votes === election.candidates[leadingIndex]?.votes;
            const share = votingOpen ? 0 : percentOf(candidate.votes, totalVotes);

            return (
              <div
                key={candidate.index}
                className={cn(
                  "relative border-[1.5px] p-3.5 transition-colors sm:p-4",
                  isWinner
                    ? "border-success bg-success/[0.06]"
                    : isSelected
                      ? "border-primary bg-primary/[0.05]"
                      : "border-ink/25 bg-surface/70",
                )}
                data-testid={`candidate-${candidate.index}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex shrink-0 flex-col items-center gap-1.5 pt-1">
                    <span
                      className="punch"
                      data-selected={isSelected ? "true" : "false"}
                      aria-hidden
                    />
                    <span className="font-mono text-[8px] tabular-nums tracking-[0.08em] text-text-secondary">
                      {String(candidate.index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <PaperAvatar
                    name={candidate.name}
                    variantIndex={candidate.index}
                    size={54}
                    className="mt-0.5"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-display text-[15px] font-semibold text-ink">
                        {candidate.name}
                      </p>
                      {isWinner ? (
                        <Badge variant="success">
                          <Trophy className="mr-1 h-3 w-3" aria-hidden />
                          {t("election.winner")}
                        </Badge>
                      ) : isLeading ? (
                        <Badge variant="violet">
                          <Crown className="mr-1 h-3 w-3" aria-hidden />
                          {t("election.leading")}
                        </Badge>
                      ) : null}
                    </div>
                    {candidate.bio ? (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                        {candidate.bio}
                      </p>
                    ) : null}
                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="h-1.5 min-w-0 flex-1 overflow-hidden border border-ink/20 bg-elevated">
                        <AnimatedBar
                          percent={Math.max(share, candidate.votes > 0n ? 2 : 0)}
                          className={cn(
                            isWinner ? "bg-success" : isLeading ? "bg-primary" : "bg-primary/40",
                          )}
                          delay={candidate.index * 60}
                        />
                      </div>
                      <span className="shrink-0 font-mono text-[9px] tabular-nums text-text-secondary">
                        {share.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p
                      className="font-mono text-sm font-semibold tabular-nums text-ink"
                      data-testid={`candidate-votes-${candidate.index}`}
                    >
                      {formatToken(candidate.votes, 18, 2, intlLocale)}
                    </p>
                    <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-text-secondary">
                      CMNS
                    </p>
                  </div>
                </div>

                {votingOpen ? (
                  <Button
                    type="button"
                    variant={isSelected ? "primary" : "secondary"}
                    size="sm"
                    className="mt-3 w-full sm:w-auto"
                    disabled={blocked}
                    onClick={() => onChoose({ kind: "candidate", index: candidate.index })}
                    aria-pressed={isSelected}
                    data-testid={`select-candidate-${candidate.index}`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" aria-hidden />
                        {t("election.selected")}
                      </>
                    ) : (
                      t("election.select")
                    )}
                  </Button>
                ) : null}
              </div>
            );
          })
        )}

        {votingOpen ? (
          <>
            <p className="flex items-start gap-1.5 px-1 text-[11px] leading-relaxed text-text-secondary">
              <Info className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden />
              <span>{t("election.avatarPlaceholderNote")}</span>
            </p>

            {choice ? (
              <div
                className="relative border-[1.5px] border-primary/50 bg-primary/[0.04] p-4 pt-5"
                data-testid="confirm-step"
              >
                <span className="absolute -top-2 left-3 bg-surface px-1 font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-primary">
                  {t("election.stepConfirm")}
                </span>
                <dl className="space-y-2 text-sm">
                  <div className="ledger-row">
                    <dt className="text-text-secondary">{t("election.confirmCandidate")}</dt>
                    <span className="leader" aria-hidden />
                    <dd
                      className="flex items-center gap-1.5 text-right font-semibold text-ink"
                      data-testid="confirm-candidate"
                    >
                      {choice.kind === "abstain" ? (
                        <>
                          <MinusCircle className="h-3.5 w-3.5 text-text-secondary" aria-hidden />
                          {t("vote.abstain")}
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-hidden />
                          {selectedName}
                        </>
                      )}
                    </dd>
                  </div>
                  <div className="ledger-row border-t border-ink/10 pt-2">
                    <dt className="text-text-secondary">{t("election.confirmWeight")}</dt>
                    <span className="leader" aria-hidden />
                    <dd className="text-right font-mono font-semibold tabular-nums text-ink">
                      {weight !== undefined
                        ? `${formatToken(weight, 18, 2, intlLocale)} CMNS`
                        : "—"}
                    </dd>
                  </div>
                  <div className="ledger-row border-t border-ink/10 pt-2">
                    <dt className="text-text-secondary">{t("election.confirmContract")}</dt>
                    <span className="leader" aria-hidden />
                    <dd className="text-right font-mono text-xs text-ink">
                      {shortAddress(election.address, 6)}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11px] leading-relaxed text-text-secondary">
                  {choice.kind === "abstain"
                    ? t("election.abstainHint")
                    : t("election.confirmBody")}
                </p>
              </div>
            ) : null}

            <div className="border-t border-ink/15 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  disabled={!canSubmit}
                  onClick={onCast}
                  data-testid="cast-ballot"
                >
                  <Vote className="h-4 w-4" aria-hidden />
                  {t("election.confirmSubmit")}
                </Button>

                <Button
                  variant="ghost"
                  disabled={blocked}
                  onClick={onAbstain}
                  data-testid="abstain-ballot"
                >
                  <MinusCircle className="h-3.5 w-3.5" aria-hidden />
                  {t("election.abstain")}
                </Button>

                {choice ? (
                  <Button
                    variant="secondary"
                    disabled={busy}
                    onClick={onClear}
                    data-testid="change-candidate"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    {t("election.confirmChange")}
                  </Button>
                ) : null}
              </div>
              <p className="mt-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.12em] text-text-secondary">
                {status}
              </p>
            </div>
          </>
        ) : (
          <div className="flex items-start gap-2 border-t border-ink/15 pt-4 text-[11px] leading-relaxed text-text-secondary">
            <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden />
            <p>{t("election.participationNote")}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
