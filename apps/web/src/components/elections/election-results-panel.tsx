"use client";

import {
  CheckCircle2,
  Gavel,
  Info,
  MinusCircle,
  ShieldQuestion,
  Terminal,
  Trophy,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PaperAvatar } from "@/components/elections/paper-avatar";
import { useI18n } from "@/lib/i18n";
import { formatToken, shortAddress } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ElectionInfo } from "@/types/governance";

/**
 * Revealed and certified results.
 *
 * This panel only exists once `getResults()` actually succeeded, i.e. once the chain
 * clock has passed `endTime`. Before that the contract reverts with `ResultsSealed` and
 * the live panel is the honest surface. After finalization it adds the certified winner
 * plus the exact calls anyone can repeat against the chain.
 */
export function ElectionResultsPanel({
  election,
  onFinalize,
  busy,
}: {
  election: ElectionInfo;
  onFinalize: () => void;
  busy: boolean;
}) {
  const { t, intlLocale } = useI18n();
  const tally = election.tally;

  // `tally` is null while the contract still refuses to serve it.
  if (!tally) return null;

  const finalized = tally.finalized;
  const winner =
    finalized && !tally.tie && tally.quorumReached
      ? election.candidates[tally.winnerIndex]
      : undefined;

  const verifyCalls: Array<{ label: string; value: string }> = [
    { label: t("election.resultsVerifyTotals"), value: t("election.resultsVerifyTotalsValue") },
    { label: t("election.resultsVerifyTally"), value: t("election.resultsVerifyTallyValue") },
    { label: t("election.resultsVerifyBallot"), value: t("election.resultsVerifyBallotValue") },
    { label: t("election.resultsVerifyFinalize"), value: t("election.resultsVerifyFinalizeValue") },
  ];

  return (
    <div className="space-y-5">
      {!finalized ? (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-sm border-[1.5px] border-primary/45 bg-primary/[0.05] px-4 py-3"
          data-testid="results-revealed"
        >
          <p className="flex items-start gap-2 text-xs leading-relaxed text-text-secondary">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
            <span>{t("election.resultsRevealedBody")}</span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="warning" dot>
              {t("election.awaitingFinalize")}
            </Badge>
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={onFinalize}
              data-testid="finalize-election"
            >
              <Gavel className="h-4 w-4" aria-hidden />
              {t("election.finalize")}
            </Button>
          </div>
        </div>
      ) : null}

      {finalized ? (
        <Card data-testid="certified-outcome">
          <CardHeader
            eyebrow={t("election.resultsTitle")}
            title={t("election.resultsCertified")}
            description={
              winner
                ? t("election.resultsCertifiedFor", { name: winner.name })
                : tally.quorumReached
                  ? t("election.resultsTieBody")
                  : t("election.resultsNoQuorumBody")
            }
            action={
              <Badge variant={winner ? "success" : "warning"} dot>
                {t("election.certifiedShort")}
              </Badge>
            }
          />
          <CardContent className="space-y-2.5 py-5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-text-secondary">{t("election.resultsQuorum")}</span>
              <span
                className={cn(
                  "mono tabular-nums",
                  tally.quorumReached ? "text-success" : "text-danger",
                )}
                data-testid="certified-quorum"
              >
                {formatToken(tally.validVotes + tally.abstainVotes, 18, 2, intlLocale)} /{" "}
                {formatToken(tally.quorumRequired, 18, 2, intlLocale)} CMNS
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-text-secondary">{t("election.resultsValidVotes")}</span>
              <span className="mono text-ink">
                {formatToken(tally.validVotes, 18, 2, intlLocale)} CMNS
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-text-secondary">{t("election.resultsAbstentions")}</span>
              <span className="mono text-ink">
                {formatToken(tally.abstainVotes, 18, 2, intlLocale)} CMNS
              </span>
            </div>
            <div className="flex items-start justify-between gap-4 border-t border-ink/15 pt-2.5">
              <span className="text-text-secondary">{t("election.resultsWinner")}</span>
              {winner ? (
                <span className="flex items-center gap-2 font-semibold text-success">
                  <PaperAvatar name={winner.name} variantIndex={winner.index} size={36} />
                  <span className="flex items-center gap-1.5" data-testid="certified-winner">
                    <Trophy className="h-4 w-4 shrink-0" aria-hidden />
                    {winner.name}
                  </span>
                </span>
              ) : tally.quorumReached ? (
                <span
                  className="flex items-center gap-1.5 text-warning"
                  data-testid="certified-tie"
                >
                  <MinusCircle className="h-4 w-4" aria-hidden />
                  {t("election.resultsTie")}
                </span>
              ) : (
                <span
                  className="flex items-center gap-1.5 text-warning"
                  data-testid="certified-no-quorum"
                >
                  <ShieldQuestion className="h-4 w-4" aria-hidden />
                  {t("election.resultsNoQuorum")}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card data-testid="verify-on-chain">
        <CardHeader
          eyebrow={t("election.resultsVerifyTitle")}
          title={t("election.resultsVerifyTitle")}
          description={t("election.resultsVerifyBody")}
          action={
            <Badge variant="outline">
              <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden />
              {t("common.onChain")}
            </Badge>
          }
        />
        <CardContent className="py-5">
          <div className="overflow-hidden rounded-sm border-[1.5px] border-ink/40 bg-surface">
            <div className="flex items-center gap-1.5 border-b-[1.5px] border-ink/25 px-3 py-2">
              <Terminal className="h-3 w-3 text-text-secondary" aria-hidden />
              <span className="mono text-[10px] uppercase tracking-[0.14em] text-text-secondary">
                {shortAddress(election.address, 4)}
              </span>
            </div>
            <dl className="divide-y divide-ink/10 text-xs">
              {verifyCalls.map((call) => (
                <div key={call.value} className="flex flex-wrap justify-between gap-2 px-3 py-2">
                  <dt className="text-text-secondary">{call.label}</dt>
                  <dd className="mono text-ink">{call.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
