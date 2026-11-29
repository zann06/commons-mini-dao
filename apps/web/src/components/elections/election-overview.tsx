"use client";

import { Clock3, Lock, Users, Vote } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import { formatCountdown, formatToken, shortAddress } from "@/lib/format";
import type { ElectionInfo } from "@/types/governance";

/**
 * Office header for the election: the title, the immutable rules, and the clock.
 *
 * Every value is a contract read. `snapshotBlock` and `quorumRequired` are `immutable`
 * in CommonsElection, so this card is a restatement of deployment parameters rather
 * than anything the UI decides.
 */
export function ElectionOverview({
  election,
  now,
  votingOpen,
  voters,
}: {
  election: ElectionInfo;
  now: number | undefined;
  votingOpen: boolean;
  voters: number | undefined;
}) {
  const { t, intlLocale } = useI18n();
  const remaining = now !== undefined ? Number(election.endTime) - now : undefined;

  const stats = [
    {
      key: "clock",
      icon: Clock3,
      label: votingOpen ? t("election.closesIn") : t("election.closed"),
      value: votingOpen && remaining !== undefined ? formatCountdown(remaining) : "—",
      testId: "office-countdown",
    },
    {
      key: "voters",
      icon: Users,
      label: t("election.totalVoters"),
      value: voters === undefined ? "—" : String(voters),
      testId: "office-voters",
    },
    {
      key: "quorum",
      icon: Lock,
      label: t("election.quorumOf"),
      value: `${formatToken(election.quorumRequired, 18, 2, intlLocale)} CMNS`,
      testId: "office-quorum",
    },
    {
      key: "candidates",
      icon: Vote,
      label: t("election.candidates"),
      value: String(election.candidateCount),
      testId: "office-candidates",
    },
  ];

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 bg-background/50 px-5 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
        <span className="inline-flex items-center gap-2 font-semibold text-civic">
          <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
          {t("election.office")}
        </span>
        <span className="mono normal-case tracking-normal text-text-secondary">
          {shortAddress(election.address, 6)}
        </span>
      </div>

      <CardHeader
        title={election.title}
        description={election.description}
        action={
          <span className={votingOpen ? "stamp text-primary" : "stamp text-text-secondary"}>
            {votingOpen ? t("election.badgeVotingOpen") : t("election.closed")}
          </span>
        }
      />

      <CardContent className="py-5">
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.key} className="border-t border-dashed border-ink/25 pt-2.5">
              <dt className="flex items-center gap-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                <stat.icon className="h-3 w-3 shrink-0" aria-hidden />
                {stat.label}
              </dt>
              <dd
                className="mt-1.5 font-display text-xl font-semibold tabular-nums leading-none text-ink"
                data-testid={stat.testId}
              >
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
