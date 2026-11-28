"use client";

import { Clock3, Lock, Users, Vote } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n";
import { formatCountdown, formatToken } from "@/lib/format";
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

  return (
    <Card>
      <CardHeader
        eyebrow={t("election.office")}
        title={election.title}
        description={election.description}
        action={
          <Badge variant={votingOpen ? "violet" : "neutral"} dot>
            {votingOpen ? t("election.badgeVotingOpen") : t("election.closed")}
          </Badge>
        }
      />
      <CardContent className="grid gap-4 py-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
            <Clock3 className="h-3 w-3" aria-hidden />
            {votingOpen ? t("election.closesIn") : t("election.closed")}
          </p>
          <p className="mono mt-1 text-sm font-semibold tabular-nums text-ink">
            {votingOpen && remaining !== undefined ? formatCountdown(remaining) : "—"}
          </p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
            <Users className="h-3 w-3" aria-hidden />
            {t("election.totalVoters")}
          </p>
          <p className="mono mt-1 text-sm font-semibold tabular-nums text-ink">
            {voters === undefined ? "—" : voters}
          </p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
            <Lock className="h-3 w-3" aria-hidden />
            {t("election.quorumOf")}
          </p>
          <p className="mono mt-1 text-sm font-semibold tabular-nums text-ink">
            {formatToken(election.quorumRequired, 18, 2, intlLocale)} CMNS
          </p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
            <Vote className="h-3 w-3" aria-hidden />
            {t("election.candidates")}
          </p>
          <p className="mono mt-1 text-sm font-semibold tabular-nums text-ink">
            {election.candidateCount}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
