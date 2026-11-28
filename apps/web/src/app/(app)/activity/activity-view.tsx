"use client";

import { useMemo, useState } from "react";
import { Activity, CheckCircle2, FileText, Landmark, RefreshCw, Vote } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ActivityFeed } from "@/components/activity/activity-feed";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/ui/reveal";
import { useActivity } from "@/lib/hooks/use-activity";
import { useChainClock } from "@/lib/hooks/use-chain-clock";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { formatUtc } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ActivityKind } from "@/types/governance";

type FilterKey = "all" | "proposals" | "votes" | "elections" | "treasury" | "execution";

const FILTER_LABEL_KEY: Record<FilterKey, TranslationKey> = {
  all: "activity.filterAll",
  proposals: "activity.filterProposals",
  votes: "activity.filterVotes",
  elections: "activity.filterElections",
  treasury: "activity.filterTreasury",
  execution: "activity.filterExecution",
};

const FILTER_ORDER: FilterKey[] = [
  "all",
  "proposals",
  "votes",
  "elections",
  "treasury",
  "execution",
];

const GROUPS: Record<Exclude<FilterKey, "all">, ActivityKind[]> = {
  proposals: ["proposal-created", "proposal-queued"],
  votes: ["vote-cast"],
  elections: ["election-created", "ballot-cast", "election-finalized"],
  treasury: ["treasury-funded", "grant-executed"],
  execution: ["proposal-executed", "grant-executed", "election-finalized"],
};

export function ActivityView() {
  const { t, intlLocale } = useI18n();
  const { items, isLoading, isError, refetch } = useActivity();
  const { now, blockNumber } = useChainClock();
  const [filter, setFilter] = useState<FilterKey>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => GROUPS[filter].includes(item.kind));
  }, [filter, items]);

  const voteCount = items.filter((item) => item.kind === "vote-cast").length;
  const proposalCount = items.filter((item) => item.kind === "proposal-created").length;
  const executionCount = items.filter((item) => item.kind === "proposal-executed").length;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={t("activity.eyebrow")}
        title={t("activity.title")}
        description={t("activity.description")}
        actions={
          <Button
            variant="secondary"
            onClick={() => refetch()}
            icon={<RefreshCw className="h-4 w-4" aria-hidden />}
          >
            {t("common.refresh")}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal delay={0} offset={14}>
          <StatCard
            label={t("activity.statEvents")}
            value={items.length.toString()}
            hint={t("activity.statEventsHint")}
            icon={<Activity className="h-4 w-4" aria-hidden />}
            loading={isLoading}
          />
        </Reveal>
        <Reveal delay={70} offset={14}>
          <StatCard
            label={t("activity.statProposals")}
            value={proposalCount.toString()}
            hint={t("activity.statProposalsHint")}
            icon={<FileText className="h-4 w-4" aria-hidden />}
            loading={isLoading}
          />
        </Reveal>
        <Reveal delay={140} offset={14}>
          <StatCard
            label={t("activity.statVotes")}
            value={voteCount.toString()}
            hint={t("activity.statVotesHint")}
            icon={<Vote className="h-4 w-4" aria-hidden />}
            loading={isLoading}
          />
        </Reveal>
        <Reveal delay={210} offset={14}>
          <StatCard
            label={t("activity.statExecutions")}
            value={executionCount.toString()}
            hint={t("activity.statExecutionsHint")}
            icon={<CheckCircle2 className="h-4 w-4" aria-hidden />}
            loading={isLoading}
          />
        </Reveal>
      </div>

      <Reveal delay={80}>
        <Card>
          <CardHeader
            title={t("activity.feed")}
            description={
              blockNumber !== undefined
                ? t("activity.feedStatus", {
                    block: blockNumber,
                    time: now !== undefined ? formatUtc(BigInt(now), intlLocale) : "—",
                  })
                : t("activity.reading")
            }
            action={
              <span className="text-[11px] text-text-secondary">
                {t("activity.shown", { count: filtered.length })}
              </span>
            }
          />
          <div
            className="flex flex-wrap gap-1.5 border-b border-ink/15 p-4"
            role="group"
            aria-label={t("activity.filterLabel")}
          >
            {FILTER_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
                data-testid={`activity-filter-${key}`}
                className={cn(
                  "badge-print rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  filter === key ? "text-primary" : "text-text-secondary hover:text-ink",
                )}
              >
                {t(FILTER_LABEL_KEY[key])}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : isError ? (
            <CardContent>
              <div className="rounded-sm border-[1.5px] border-warning/45 bg-warning/[0.06] p-4 text-xs leading-relaxed text-warning">
                {t("activity.readError")}
              </div>
            </CardContent>
          ) : (
            <ActivityFeed
              items={filtered}
              emptyTitle={t("activity.noEvents")}
              emptyDescription={t("activity.noEventsDescription")}
            />
          )}
        </Card>
      </Reveal>

      <div className="flex items-start gap-2 rounded-sm border-[1.5px] border-ink/25 bg-surface/60 p-4 text-[11px] leading-relaxed text-text-secondary">
        <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
        <p>{t("activity.footnote")}</p>
      </div>
    </div>
  );
}
