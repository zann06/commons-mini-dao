"use client";

import { formatEth, formatToken, formatBps } from "@/lib/format";
import { useDao } from "@/lib/hooks/use-dao";
import { useProposals } from "@/lib/hooks/use-proposals";
import { useTreasury } from "@/lib/hooks/use-treasury";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n, type TranslationKey } from "@/lib/i18n";

export function LandingStats() {
  const { t, intlLocale } = useI18n();
  const { dao, isLoading: daoLoading } = useDao();
  const { count, isLoading: proposalsLoading } = useProposals();
  const { balance, isLoading: treasuryLoading } = useTreasury();

  const loading = daoLoading || proposalsLoading || treasuryLoading;

  const stats: Array<{ labelKey: TranslationKey; hintKey: TranslationKey; value: string }> = [
    {
      labelKey: "landing.statsVotingPower",
      hintKey: "landing.statsVotingPowerHint",
      value: dao ? `${formatToken(dao.totalSupply, 18, 2, intlLocale)} ${dao.tokenSymbol}` : "—",
    },
    {
      labelKey: "landing.statsProposals",
      hintKey: "landing.statsProposalsHint",
      value: dao ? count.toString() : "—",
    },
    {
      labelKey: "landing.statsTreasury",
      hintKey: "landing.statsTreasuryHint",
      value: balance !== undefined ? `${formatEth(balance, 4, intlLocale)} ETH` : "—",
    },
    {
      labelKey: "landing.statsQuorum",
      hintKey: "landing.statsQuorumHint",
      value: dao ? formatBps(dao.quorumBps, intlLocale) : "—",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border-[1.5px] border-ink bg-ink/20 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.labelKey} className="bg-surface px-5 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
            {t(stat.labelKey)}
          </p>
          {loading ? (
            <Skeleton className="mt-2 h-7 w-20" />
          ) : (
            <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-ink">
              {stat.value}
            </p>
          )}
          <p className="mt-0.5 text-[11px] text-text-secondary">{t(stat.hintKey)}</p>
        </div>
      ))}
      <span className="sr-only" data-testid="landing-stats">
        {t("landing.statsSr")}
      </span>
    </div>
  );
}
