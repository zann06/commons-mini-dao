"use client";

import { useMemo, useState } from "react";
import { FileText, Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import { ProposalCard } from "@/components/proposals/proposal-card";
import { useProposals } from "@/lib/hooks/use-proposals";
import { useChainClock } from "@/lib/hooks/use-chain-clock";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type FilterKey = "all" | "active" | "passed" | "defeated" | "queued" | "executed";

const FILTER_STATE: Record<Exclude<FilterKey, "all">, number> = {
  active: 0,
  defeated: 1,
  passed: 2,
  queued: 3,
  executed: 4,
};

const FILTER_LABEL_KEY: Record<FilterKey, TranslationKey> = {
  all: "proposals.filterAll",
  active: "state.active",
  passed: "state.passed",
  defeated: "state.defeated",
  queued: "state.queued",
  executed: "state.executed",
};

export function ProposalsView() {
  const { t } = useI18n();
  const { proposals, counts, isLoading } = useProposals();
  const { now } = useChainClock();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");

  const filters: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: "all", label: t(FILTER_LABEL_KEY.all), count: counts.all },
    { key: "active", label: t(FILTER_LABEL_KEY.active), count: counts.active },
    { key: "passed", label: t(FILTER_LABEL_KEY.passed), count: counts.passed },
    { key: "defeated", label: t(FILTER_LABEL_KEY.defeated), count: counts.defeated },
    { key: "queued", label: t(FILTER_LABEL_KEY.queued), count: counts.queued },
    { key: "executed", label: t(FILTER_LABEL_KEY.executed), count: counts.executed },
  ];

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return proposals.filter((proposal) => {
      if (filter !== "all" && proposal.state !== FILTER_STATE[filter]) return false;
      if (!query) return true;
      return (
        proposal.title.toLowerCase().includes(query) ||
        proposal.description.toLowerCase().includes(query) ||
        proposal.id.toString() === query.replace("#", "")
      );
    });
  }, [filter, proposals, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("proposals.eyebrow")}
        title={t("proposals.title")}
        description={t("proposals.description")}
        actions={
          <ButtonLink
            href="/dao/demo/proposals/create"
            icon={<Plus className="h-4 w-4" aria-hidden />}
          >
            {t("proposals.createProposal")}
          </ButtonLink>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink/15 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label={t("proposals.filterLabel")}
          >
            {filters.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                aria-pressed={filter === item.key}
                data-testid={`filter-${item.key}`}
                className={cn(
                  "badge-print inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  filter === item.key ? "text-primary" : "text-text-secondary hover:text-ink",
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "mono text-[10px]",
                    filter === item.key ? "text-primary/80" : "text-text-secondary/70",
                  )}
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("proposals.searchPlaceholder")}
              className="pl-9"
              aria-label={t("proposals.searchLabel")}
              data-testid="search-proposals"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4 p-5">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" aria-hidden />}
            title={proposals.length === 0 ? t("proposals.noProposals") : t("proposals.noMatch")}
            description={
              proposals.length === 0
                ? t("proposals.noProposalsDescription")
                : t("proposals.noMatchDescription")
            }
            action={
              proposals.length === 0 ? (
                <ButtonLink
                  href="/dao/demo/proposals/create"
                  icon={<Plus className="h-4 w-4" aria-hidden />}
                >
                  {t("proposals.createProposal")}
                </ButtonLink>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all");
                    setSearch("");
                  }}
                  className="text-sm text-primary hover:underline"
                >
                  {t("proposals.clearFilters")}
                </button>
              )
            }
          />
        ) : (
          <div className="space-y-4 p-5" data-testid="proposal-list">
            {filtered.map((proposal, index) => (
              <Reveal key={proposal.id.toString()} delay={Math.min(index, 6) * 60} offset={14}>
                <ProposalCard proposal={proposal} now={now} />
              </Reveal>
            ))}
          </div>
        )}
      </Card>

      <p className="text-[11px] leading-relaxed text-text-secondary">{t("proposals.footnote")}</p>
    </div>
  );
}
