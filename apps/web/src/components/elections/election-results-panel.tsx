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
import { CivicSeal } from "@/components/landing/civic-seal";
import { useI18n } from "@/lib/i18n";
import { formatToken, shortAddress } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ElectionInfo } from "@/types/governance";

/**
 * Revealed and certified results — printed as a result certificate.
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
          className="relative flex flex-wrap items-center justify-between gap-3 border-[1.5px] border-primary/45 bg-primary/[0.04] px-4 py-3"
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
        <Card className="relative overflow-hidden" data-testid="certified-outcome">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b-[3px] border-ink bg-background/60 px-5 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
            <span className="inline-flex items-center gap-2 font-semibold text-civic">
              <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
              {t("election.certificate")}
            </span>
            <span className="mono normal-case tracking-normal">
              {shortAddress(election.address, 6)}
            </span>
            <span className="stamp text-success">{t("election.stampCertified")}</span>
          </div>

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

          <CardContent className="py-5">
            <div className="crop-marks relative border-[1.5px] border-ink/40 p-4 sm:p-5">
              <CivicSeal
                ringLabel={t("election.certificate")}
                className="pointer-events-none absolute -right-3 -top-3 hidden w-24 opacity-90 sm:block"
              />

              <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.2em] text-text-secondary">
                {t("election.resultsWinner")}
              </p>
              <div className="mt-2 flex items-center gap-3">
                {winner ? (
                  <PaperAvatar name={winner.name} variantIndex={winner.index} size={48} />
                ) : null}
                {winner ? (
                  <span
                    className="flex min-w-0 items-center gap-2 font-display text-2xl font-semibold leading-tight tracking-[-0.03em] text-success"
                    data-testid="certified-winner"
                  >
                    <Trophy className="h-5 w-5 shrink-0" aria-hidden />
                    <span className="truncate">{winner.name}</span>
                  </span>
                ) : tally.quorumReached ? (
                  <span
                    className="flex items-center gap-1.5 font-display text-xl font-semibold text-warning"
                    data-testid="certified-tie"
                  >
                    <MinusCircle className="h-5 w-5" aria-hidden />
                    {t("election.resultsTie")}
                  </span>
                ) : (
                  <span
                    className="flex items-center gap-1.5 font-display text-xl font-semibold text-warning"
                    data-testid="certified-no-quorum"
                  >
                    <ShieldQuestion className="h-5 w-5" aria-hidden />
                    {t("election.resultsNoQuorum")}
                  </span>
                )}
              </div>

              <dl className="mt-4 space-y-2 border-t border-dashed border-ink/25 pt-3 text-sm">
                <div className="ledger-row">
                  <dt className="text-text-secondary">{t("election.resultsQuorum")}</dt>
                  <span className="leader" aria-hidden />
                  <dd
                    className={cn(
                      "text-right font-mono tabular-nums",
                      tally.quorumReached ? "text-success" : "text-danger",
                    )}
                    data-testid="certified-quorum"
                  >
                    {formatToken(tally.validVotes + tally.abstainVotes, 18, 2, intlLocale)} /{" "}
                    {formatToken(tally.quorumRequired, 18, 2, intlLocale)} CMNS
                  </dd>
                </div>
                <div className="ledger-row">
                  <dt className="text-text-secondary">{t("election.resultsValidVotes")}</dt>
                  <span className="leader" aria-hidden />
                  <dd className="text-right font-mono tabular-nums text-ink">
                    {formatToken(tally.validVotes, 18, 2, intlLocale)} CMNS
                  </dd>
                </div>
                <div className="ledger-row">
                  <dt className="text-text-secondary">{t("election.resultsAbstentions")}</dt>
                  <span className="leader" aria-hidden />
                  <dd className="text-right font-mono tabular-nums text-ink">
                    {formatToken(tally.abstainVotes, 18, 2, intlLocale)} CMNS
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-2 border-t border-ink/20 pt-3">
                <span className="hand text-[19px] leading-none text-primary">
                  {t("election.signature")}
                </span>
                <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
                  {t("election.certificate")} · {shortAddress(election.address, 4)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card className="overflow-hidden" data-testid="verify-on-chain">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 bg-background/50 px-5 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
          <span className="inline-flex items-center gap-2 font-semibold text-civic">
            <Terminal className="h-3 w-3" aria-hidden />
            {t("election.resultsVerifyTitle")}
          </span>
          <span className="text-success">{t("common.onChain")}</span>
        </div>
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
          <div className="overflow-hidden border-[1.5px] border-ink/40 bg-surface">
            <div className="flex items-center gap-1.5 border-b-[1.5px] border-ink/25 px-3 py-2">
              <Terminal className="h-3 w-3 text-text-secondary" aria-hidden />
              <span className="mono text-[10px] uppercase tracking-[0.14em] text-text-secondary">
                {shortAddress(election.address, 4)}
              </span>
            </div>
            <dl className="divide-y divide-dashed divide-ink/20 text-xs">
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
