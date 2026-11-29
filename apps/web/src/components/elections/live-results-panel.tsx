"use client";

import { Activity, Clock3, Lock, Users, Vote } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AnimatedBar } from "@/components/ui/animated-bar";
import { useI18n } from "@/lib/i18n";
import { formatCountdown, formatToken, percentOf } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ElectionParticipation } from "@/lib/hooks/use-election";
import type { ElectionInfo } from "@/types/governance";

/**
 * "Provisional results (live)" panel — the tally board.
 *
 * Deliberately shows participation rather than per-candidate totals. `tally()` and
 * `getResults()` revert with `ResultsSealed` until the deadline, and this UI does not
 * pretend otherwise. What it *can* show honestly, live, is who has voted and with how
 * much weight — every `BallotCast` event is public and carries the weight.
 */
export function LiveResultsPanel({
  election,
  participation,
  now,
  isLoading,
}: {
  election: ElectionInfo | undefined;
  participation: ElectionParticipation | undefined;
  now: number | undefined;
  isLoading: boolean;
}) {
  const { t, intlLocale } = useI18n();

  const remaining = election && now !== undefined ? Number(election.endTime) - now : undefined;
  const votingOpen = Boolean(
    election && election.state === 0 && (remaining === undefined || remaining > 0),
  );

  const weight = participation?.weight ?? 0n;
  const quorumRequired = election?.quorumRequired ?? 0n;
  const supply = participation?.eligibleSupply ?? 0n;
  const quorumPercent = quorumRequired > 0n ? percentOf(weight, quorumRequired) : 0;
  const turnout = supply > 0n ? percentOf(weight, supply) : 0;
  const quorumReached = quorumRequired > 0n && weight >= quorumRequired;

  const stats = [
    {
      key: "countdown",
      icon: Clock3,
      label: votingOpen ? t("election.liveCountdown") : t("election.liveClosed"),
      value:
        votingOpen && remaining !== undefined
          ? formatCountdown(remaining)
          : votingOpen
            ? "—"
            : t("election.closed"),
      hint:
        election && votingOpen
          ? t("election.endsAt") +
            " " +
            new Date(Number(election.endTime) * 1000).toISOString().slice(11, 16) +
            " UTC"
          : undefined,
      testId: "live-countdown",
      mono: true,
    },
    {
      key: "voters",
      icon: Users,
      label: t("election.liveVoters"),
      value: participation ? String(participation.voters) : "—",
      hint: t("election.liveVotersHint"),
      testId: "live-voters",
      mono: true,
    },
    {
      key: "weight",
      icon: Vote,
      label: t("election.liveWeight"),
      value: participation ? `${formatToken(weight, 18, 2, intlLocale)} CMNS` : "—",
      hint: t("election.liveWeightHint"),
      testId: "live-weight",
      mono: true,
    },
    {
      key: "turnout",
      icon: Activity,
      label: t("election.liveTurnout"),
      value: participation ? `${turnout.toFixed(1)}%` : "—",
      hint: participation
        ? t("election.liveTurnoutHint", {
            participating: formatToken(weight, 18, 2, intlLocale),
            supply: formatToken(supply, 18, 2, intlLocale),
          })
        : undefined,
      testId: "live-turnout",
      mono: true,
    },
  ];

  return (
    <Card className="overflow-hidden" data-testid="live-results">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b-[3px] border-ink bg-background/60 px-5 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
        <span className="inline-flex items-center gap-2 font-semibold text-civic">
          <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
          {t("election.tallyBoard")}
        </span>
        <span>{t("election.liveStamp")}</span>
        <span className={votingOpen ? "stamp text-primary" : "stamp text-text-secondary"}>
          {votingOpen ? t("election.badgeSealed") : t("election.resultsRevealed")}
        </span>
      </div>

      <CardHeader
        eyebrow={t("election.liveSubtitle")}
        title={t("election.liveTitle")}
        description={t("election.liveDescription")}
      />

      <CardContent className="space-y-5 py-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.key}
              className="relative border-[1.5px] border-ink/25 bg-background/50 p-3"
            >
              <span className="absolute right-2 top-2 h-1 w-1 bg-primary/60" aria-hidden />
              <p className="flex items-center gap-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
                <stat.icon className="h-3 w-3 shrink-0" aria-hidden />
                {stat.label}
              </p>
              <p
                className={cn(
                  "mt-2 text-xl font-semibold leading-none tabular-nums text-ink",
                  stat.mono ? "font-mono" : "font-display",
                )}
                data-testid={stat.testId}
              >
                {isLoading && !participation ? "…" : stat.value}
              </p>
              {stat.hint ? (
                <p className="mt-1.5 border-t border-dotted border-ink/25 pt-1.5 text-[9px] leading-relaxed text-text-secondary">
                  {stat.hint}
                </p>
              ) : null}
            </div>
          ))}
        </div>

        <div className="border-t border-ink/20 pt-3">
          <div className="ledger-row text-xs">
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-text-secondary">
              <Lock className="h-3 w-3" aria-hidden />
              {t("election.liveQuorum")}
            </span>
            <span className="leader" aria-hidden />
            <span
              className={cn(
                "font-mono font-semibold tabular-nums",
                quorumReached ? "text-success" : "text-ink",
              )}
              data-testid="live-quorum"
            >
              {t("election.liveQuorumHint", {
                participation: formatToken(weight, 18, 2, intlLocale),
                required: formatToken(quorumRequired, 18, 2, intlLocale),
              })}
            </span>
          </div>
          <div
            className="mt-2 h-2.5 w-full overflow-hidden border border-ink/30 bg-elevated"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(Math.min(100, quorumPercent))}
            aria-label={t("election.liveQuorum")}
          >
            <AnimatedBar
              percent={Math.min(100, quorumPercent)}
              className={quorumReached ? "bg-success" : "bg-primary"}
            />
          </div>
          <p
            className={cn(
              "mt-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.12em]",
              quorumReached ? "text-success" : "text-text-secondary",
            )}
          >
            {quorumReached ? t("election.liveQuorumReached") : t("election.liveQuorumPending")}
          </p>
        </div>

        {participation && participation.voters === 0 ? (
          <p className="text-xs text-text-secondary">{t("election.liveEmpty")}</p>
        ) : null}

        <div className="flex items-start gap-2 border-[1.5px] border-ink/25 bg-surface/60 px-3 py-2.5 text-[11px] leading-relaxed text-text-secondary">
          <Lock className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden />
          <p>{t("election.liveSealedNote")}</p>
        </div>
      </CardContent>
    </Card>
  );
}
