"use client";

import Link from "next/link";
import { ArrowRight, FileText, Landmark, Plus, Users, Vote } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/ui/reveal";
import { useDao } from "@/lib/hooks/use-dao";
import { useProposals } from "@/lib/hooks/use-proposals";
import { useTreasury } from "@/lib/hooks/use-treasury";
import { useI18n } from "@/lib/i18n";
import { formatBps, formatEth, formatToken } from "@/lib/format";
import { deployment } from "@/lib/deployment";

export function ExploreView() {
  const { t, intlLocale } = useI18n();
  const { dao, isLoading: daoLoading } = useDao();
  const { count, counts, isLoading: proposalsLoading } = useProposals();
  const { balance } = useTreasury();

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={t("explore.eyebrow")}
        title={t("explore.title")}
        description={t("explore.description")}
        actions={
          <ButtonLink href="/dashboard" variant="secondary">
            {t("explore.openWorkspace")}
          </ButtonLink>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Reveal delay={0} offset={16}>
          <Card className="overflow-hidden" data-testid="dao-card">
            <div className="relative border-b border-ink/15 bg-[radial-gradient(ellipse_70%_120%_at_20%_0%,rgba(24,92,61,0.10),transparent_65%)] p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-sm border-[1.5px] border-primary/50 bg-primary/[0.07] text-primary">
                    <Landmark className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    {daoLoading ? (
                      <Skeleton className="h-7 w-48" />
                    ) : (
                      <h2 className="text-xl font-semibold text-ink">
                        {dao?.name ?? t("dao.fallbackName")}
                      </h2>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      <Badge variant="violet" dot>
                        {t("explore.localDemo")}
                      </Badge>
                      <Badge variant="outline">
                        {t("explore.chain", { chainId: deployment.chainId })}
                      </Badge>
                      <Badge variant="outline">{dao?.tokenSymbol ?? "CMNS"}</Badge>
                    </div>
                  </div>
                </div>
                <ButtonLink
                  href="/dao/demo"
                  size="sm"
                  variant="secondary"
                  icon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  {t("explore.openDao")}
                </ButtonLink>
              </div>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-secondary">
                {dao?.description ?? t("explore.daoDescription")}
              </p>
            </div>
            <div className="grid grid-cols-2 divide-x divide-ink/15 border-b border-ink/15 sm:grid-cols-4">
              <Metric
                label={t("explore.proposals")}
                value={dao ? count.toString() : "—"}
                icon={<FileText className="h-3.5 w-3.5" />}
              />
              <Metric
                label={t("explore.supply")}
                value={dao ? formatToken(dao.totalSupply, 18, 2, intlLocale) : "—"}
                icon={<Vote className="h-3.5 w-3.5" />}
              />
              <Metric
                label={t("explore.quorum")}
                value={dao ? formatBps(dao.quorumBps, intlLocale) : "—"}
                icon={<Users className="h-3.5 w-3.5" />}
              />
              <Metric
                label={t("explore.treasury")}
                value={balance !== undefined ? `${formatEth(balance, 4, intlLocale)} ETH` : "—"}
                icon={<Landmark className="h-3.5 w-3.5" />}
              />
            </div>
            <CardContent className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-text-secondary">
                {proposalsLoading
                  ? t("explore.reading")
                  : t("explore.activeCounts", {
                      active: counts.active,
                      passed: counts.passed,
                      queued: counts.queued,
                      executed: counts.executed,
                    })}
              </p>
              <div className="flex gap-2">
                <ButtonLink href="/dao/demo/proposals" size="sm" variant="secondary">
                  {t("explore.viewProposals")}
                </ButtonLink>
                <ButtonLink
                  href="/dao/demo/proposals/create"
                  size="sm"
                  icon={<Plus className="h-3.5 w-3.5" />}
                >
                  {t("explore.create")}
                </ButtonLink>
              </div>
            </CardContent>
          </Card>
        </Reveal>

        <Reveal delay={90} offset={16}>
          <Card>
            <CardHeader title={t("explore.whyOne")} description={t("explore.whyOneDescription")} />
            <CardContent className="space-y-4 text-sm leading-relaxed text-text-secondary">
              <p>{t("explore.rulesBody")}</p>
              <p>{t("explore.whyOneBody2")}</p>
              <div className="rounded-sm border-[1.5px] border-ink/25 bg-background/60 p-3">
                <p className="text-xs font-medium text-ink">{t("explore.wantRules")}</p>
                <Link
                  href="/docs"
                  className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  {t("explore.readDocs")}
                  <ArrowRight className="h-3 w-3" aria-hidden />
                </Link>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}

function Metric({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="px-4 py-3.5">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
        {icon}
        {label}
      </p>
      <p className="mono mt-1 text-sm font-semibold tabular-nums text-ink">{value}</p>
    </div>
  );
}
