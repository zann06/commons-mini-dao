"use client";

import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Lock,
  Plus,
  ReceiptText,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Address, TxHash } from "@/components/ui/hash";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/ui/reveal";
import { useTreasury } from "@/lib/hooks/use-treasury";
import { useActivity } from "@/lib/hooks/use-activity";
import { useDao } from "@/lib/hooks/use-dao";
import { contracts } from "@/lib/deployment";
import { useI18n } from "@/lib/i18n";
import { formatEth, formatUtc } from "@/lib/format";

export function TreasuryView() {
  const { t, intlLocale } = useI18n();
  const { balance, grantCount, grants, isLoading, isError } = useTreasury();
  const { items, isLoading: activityLoading } = useActivity();
  const { dao } = useDao();

  const deposits = items.filter((item) => item.kind === "treasury-funded");
  const approvedVolume = grants.reduce((total, grant) => total + grant.amount, 0n);

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={t("treasury.eyebrow")}
        title={t("treasury.title")}
        description={t("treasury.description")}
        actions={
          <ButtonLink
            href="/dao/demo/proposals/create"
            icon={<Plus className="h-4 w-4" aria-hidden />}
          >
            {t("treasury.createProposal")}
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal delay={0} offset={14}>
          <StatCard
            label={t("treasury.statBalance")}
            value={balance !== undefined ? `${formatEth(balance, 4, intlLocale)} ETH` : "—"}
            hint={t("treasury.statBalanceHint")}
            icon={<Landmark className="h-4 w-4" aria-hidden />}
            loading={isLoading}
            testId="treasury-balance"
          />
        </Reveal>
        <Reveal delay={70} offset={14}>
          <StatCard
            label={t("treasury.statGrants")}
            value={grantCount.toString()}
            hint={t("treasury.statGrantsHint")}
            icon={<ReceiptText className="h-4 w-4" aria-hidden />}
            loading={isLoading}
          />
        </Reveal>
        <Reveal delay={140} offset={14}>
          <StatCard
            label={t("treasury.statVolume")}
            value={`${formatEth(approvedVolume, 4, intlLocale)} ETH`}
            hint={t("treasury.statVolumeHint")}
            icon={<ArrowUpRight className="h-4 w-4" aria-hidden />}
            loading={isLoading}
          />
        </Reveal>
        <Reveal delay={210} offset={14}>
          <StatCard
            label={t("treasury.statRule")}
            value={dao ? t("treasury.statRuleValue") : "—"}
            hint={t("treasury.statRuleHint")}
            icon={<Lock className="h-4 w-4" aria-hidden />}
          />
        </Reveal>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <Reveal delay={80}>
            <Card>
              <CardHeader
                title={t("treasury.grantHistory")}
                description={t("treasury.grantHistoryDescription")}
                action={
                  <Badge variant="outline">
                    {t("treasury.totalGrants", { count: grantCount })}
                  </Badge>
                }
              />
              {isLoading ? (
                <div className="space-y-3 p-5">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : isError ? (
                <EmptyState
                  icon={<Wallet className="h-5 w-5" aria-hidden />}
                  title={t("treasury.unavailable")}
                  description={t("treasury.unavailableDescription")}
                />
              ) : grants.length === 0 ? (
                <EmptyState
                  icon={<Landmark className="h-5 w-5" aria-hidden />}
                  title={t("treasury.noGrants")}
                  description={t("treasury.noGrantsDescription")}
                  action={
                    <ButtonLink
                      href="/dao/demo/proposals/create"
                      icon={<Plus className="h-4 w-4" aria-hidden />}
                    >
                      {t("treasury.createProposal")}
                    </ButtonLink>
                  }
                />
              ) : (
                <div className="divide-y divide-ink/10" data-testid="grant-list">
                  {grants.map((grant, index) => (
                    <div
                      key={`${grant.proposalId}-${grant.timestamp}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                      data-testid="grant-row"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-5 shrink-0 font-mono text-[9px] tabular-nums tracking-[0.08em] text-text-secondary">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center border-[1.5px] border-success/50 bg-success/[0.07] text-success">
                          <ArrowUpRight className="h-4 w-4" aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink">
                            {formatEth(grant.amount, 4, intlLocale)} ETH {t("treasury.to")}{" "}
                            <Address address={grant.recipient} chars={4} />
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-text-secondary">
                            {grant.memo}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-right text-xs">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-text-secondary">
                            {t("treasury.colProposal")}
                          </p>
                          <Link
                            href={`/proposal/${grant.proposalId}`}
                            className="text-primary hover:underline"
                          >
                            #{grant.proposalId.toString()}
                          </Link>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-text-secondary">
                            {t("treasury.colExecuted")}
                          </p>
                          <p className="mono text-ink">{formatUtc(grant.timestamp, intlLocale)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </Reveal>

          <Reveal delay={150}>
            <Card>
              <CardHeader
                title={t("treasury.fundingHistory")}
                description={t("treasury.fundingHistoryDescription")}
              />
              {activityLoading ? (
                <div className="space-y-3 p-5">
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : deposits.length === 0 ? (
                <EmptyState
                  icon={<ArrowDownLeft className="h-5 w-5" aria-hidden />}
                  title={t("treasury.noDeposits")}
                  description={t("treasury.noDepositsDescription")}
                />
              ) : (
                <div className="divide-y divide-ink/10">
                  {deposits.map((deposit, index) => (
                    <div
                      key={deposit.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-5 shrink-0 font-mono text-[9px] tabular-nums tracking-[0.08em] text-text-secondary">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center border border-ink/30 bg-elevated text-primary">
                          <ArrowDownLeft className="h-4 w-4" aria-hidden />
                        </span>
                        <div>
                          <p className="text-sm text-ink">
                            {t("treasury.deposited", {
                              amount: formatEth(deposit.amount, 4, intlLocale),
                            })}
                          </p>
                          <p className="text-[11px] text-text-secondary">
                            {deposit.timestamp
                              ? formatUtc(deposit.timestamp, intlLocale)
                              : t("treasury.block", {
                                  number: deposit.blockNumber.toString(),
                                })}
                            {deposit.actor ? (
                              <>
                                {" "}
                                {t("treasury.from")} <Address address={deposit.actor} chars={4} />
                              </>
                            ) : null}
                          </p>
                        </div>
                      </div>
                      <TxHash hash={deposit.txHash} />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </Reveal>
        </div>

        <div className="space-y-5">
          <Reveal delay={110}>
            <Card>
              <CardHeader
                title={t("treasury.contract")}
                action={<Badge variant="violet">{t("treasury.governorOwned")}</Badge>}
              />
              <CardContent className="space-y-3 text-xs">
                <div className="ledger-row">
                  <span className="text-text-secondary">{t("common.treasury")}</span>
                  <span className="leader" aria-hidden />
                  <Address address={dao?.treasuryAddress ?? contracts.treasury} chars={5} />
                </div>
                <div className="ledger-row">
                  <span className="text-text-secondary">{t("common.governor")}</span>
                  <span className="leader" aria-hidden />
                  <Address address={contracts.governor} chars={5} />
                </div>
                <div className="ledger-row">
                  <span className="text-text-secondary">{t("treasury.admin")}</span>
                  <span className="leader" aria-hidden />
                  <span className="mono text-ink">{t("common.none")}</span>
                </div>
                <div className="ledger-row">
                  <span className="text-text-secondary">{t("treasury.arbitraryCalls")}</span>
                  <span className="leader" aria-hidden />
                  <span className="text-danger">{t("treasury.rejected")}</span>
                </div>
                <div className="ledger-row">
                  <span className="text-text-secondary">{t("treasury.asset")}</span>
                  <span className="leader" aria-hidden />
                  <span className="mono text-ink">{t("treasury.assetValue")}</span>
                </div>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={170}>
            <Card>
              <CardHeader
                title={t("treasury.safetyModel")}
                action={<ShieldCheck className="h-4 w-4 text-success" aria-hidden />}
              />
              <CardContent className="space-y-3 text-xs leading-relaxed text-text-secondary">
                <ol className="space-y-2.5">
                  {(
                    [
                      "treasury.safety1",
                      "treasury.safety2",
                      "treasury.safety3",
                      "treasury.safety4",
                      "treasury.safety5",
                    ] as const
                  ).map((key, index) => (
                    <li key={key} className="flex gap-2.5">
                      <span className="mt-0.5 shrink-0 font-mono text-[9px] font-semibold tracking-[0.1em] text-civic">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{t(key)}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={220}>
            <div className="relative border-[1.5px] border-warning/45 bg-warning/[0.06] p-4 pt-5">
              <span className="tape -top-2 left-6 -rotate-2" aria-hidden />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-xs font-medium text-warning">
                  <Landmark className="h-4 w-4" aria-hidden />
                  {t("treasury.notRealMoney")}
                </p>
                <span className="stamp hidden text-warning sm:inline-flex">
                  {t("common.unaudited")}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-text-secondary">
                {t("treasury.notRealMoneyBody")}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
