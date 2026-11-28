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
 * The ballot card: candidate rows, the confirm step, and the action bar.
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

  return (
    <Card>
      <CardHeader
        eyebrow={t("election.ballot")}
        title={t("election.candidates")}
        description={
          votingOpen ? t("election.chooseDescription") : t("election.chooseClosedDescription")
        }
        action={
          <Badge variant={votingOpen ? "violet" : "neutral"} dot>
            {votingOpen ? t("election.badgeSealed") : t("election.resultsRevealed")}
          </Badge>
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
                  "rounded-sm border-[1.5px] p-4 transition-colors",
                  isWinner
                    ? "border-success bg-success/[0.07]"
                    : isSelected
                      ? "border-primary bg-primary/[0.07]"
                      : "border-ink/30 bg-surface/60",
                )}
                data-testid={`candidate-${candidate.index}`}
              >
                <div className="flex items-start gap-3">
                  <PaperAvatar
                    name={candidate.name}
                    variantIndex={candidate.index}
                    size={56}
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{candidate.name}</p>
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
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className="mono text-sm font-semibold tabular-nums text-ink"
                      data-testid={`candidate-votes-${candidate.index}`}
                    >
                      {formatToken(candidate.votes, 18, 2, intlLocale)}
                    </p>
                    <p className="text-[11px] text-text-secondary">{share.toFixed(1)}%</p>
                  </div>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-sm border border-ink/20 bg-elevated">
                  <AnimatedBar
                    percent={Math.max(share, candidate.votes > 0n ? 2 : 0)}
                    className={cn(
                      isWinner ? "bg-success" : isLeading ? "bg-primary" : "bg-primary/40",
                    )}
                    delay={candidate.index * 60}
                  />
                </div>

                {votingOpen ? (
                  <Button
                    type="button"
                    variant={isSelected ? "primary" : "secondary"}
                    size="sm"
                    className="mt-3 w-full"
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
                className="space-y-3 rounded-sm border-[1.5px] border-primary/45 bg-primary/[0.05] p-4"
                data-testid="confirm-step"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  {t("election.stepConfirm")}
                </p>
                <dl className="space-y-2 text-sm">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-text-secondary">{t("election.confirmCandidate")}</dt>
                    <dd
                      className="flex items-center gap-1.5 font-semibold text-ink"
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
                  <div className="flex items-start justify-between gap-4 border-t border-ink/10 pt-2">
                    <dt className="text-text-secondary">{t("election.confirmWeight")}</dt>
                    <dd className="mono font-semibold tabular-nums text-ink">
                      {weight !== undefined
                        ? `${formatToken(weight, 18, 2, intlLocale)} CMNS`
                        : "—"}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-t border-ink/10 pt-2">
                    <dt className="text-text-secondary">{t("election.confirmContract")}</dt>
                    <dd className="mono text-xs text-ink">{shortAddress(election.address, 6)}</dd>
                  </div>
                </dl>
                <p className="text-[11px] leading-relaxed text-text-secondary">
                  {choice.kind === "abstain"
                    ? t("election.abstainHint")
                    : t("election.confirmBody")}
                </p>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 border-t border-ink/15 pt-4">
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

              <span className="text-xs text-text-secondary">
                {hasVoted
                  ? t("election.stateAlreadyVoted")
                  : !eligible
                    ? t("election.statusIneligible")
                    : !choice
                      ? t("election.stateSelectFirst")
                      : t("election.stateReady")}
              </span>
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
