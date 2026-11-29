"use client";

import Link from "next/link";
import { ArrowRight, FileText, Landmark, Plus, ShieldCheck, Users, Vote } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Address } from "@/components/ui/hash";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import { ProposalCard } from "@/components/proposals/proposal-card";
import { useDao } from "@/lib/hooks/use-dao";
import { useProposals } from "@/lib/hooks/use-proposals";
import { useTreasury } from "@/lib/hooks/use-treasury";
import { useMembers } from "@/lib/hooks/use-members";
import { useChainClock } from "@/lib/hooks/use-chain-clock";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { formatBps, formatDuration, formatEth, formatToken } from "@/lib/format";
import { contracts } from "@/lib/deployment";

const ROLE_KEY: Record<string, TranslationKey> = {
  alice: "dao.roleProposer",
  bob: "dao.roleMember",
  charlie: "dao.roleMember",
  dave: "dao.roleObserver",
};

export function DaoOverviewView() {
  const { t, intlLocale } = useI18n();
  const { dao, isLoading: daoLoading } = useDao();
  const { proposals, count, isLoading: proposalsLoading } = useProposals();
  const { balance } = useTreasury();
  const { members, isLoading: membersLoading } = useMembers();
  const { now } = useChainClock();

  return (
    <div className="space-y-7" data-testid="dao-overview">
      <PageHeader
        eyebrow={t("dao.eyebrow")}
        title={dao?.name ?? t("dao.fallbackName")}
        description={dao?.description ?? t("dao.fallbackDescription")}
        actions={
          <>
            <ButtonLink
              href="/dao/demo/proposals/create"
              icon={<Plus className="h-4 w-4" aria-hidden />}
            >
              {t("dao.createProposal")}
            </ButtonLink>
            <ButtonLink href="/dao/demo/proposals" variant="secondary">
              {t("dao.allProposals")}
            </ButtonLink>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-y border-ink/25 py-2.5">
        <span className="stamp stamp-flat mr-1 text-civic">{t("dao.localDemo")}</span>
        <Badge variant="outline">{t("dao.erc20Votes")}</Badge>
        <Badge variant="outline">{t("dao.governorOwnedTreasury")}</Badge>
        <Badge variant="outline">{t("common.unaudited")}</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal delay={0} offset={14}>
          <StatCard
            label={t("dao.statProposals")}
            value={dao ? count.toString() : "—"}
            hint={t("dao.statProposalsHint")}
            icon={<FileText className="h-4 w-4" aria-hidden />}
            loading={daoLoading || proposalsLoading}
          />
        </Reveal>
        <Reveal delay={70} offset={14}>
          <StatCard
            label={t("dao.statSupply")}
            value={
              dao ? `${formatToken(dao.totalSupply, 18, 2, intlLocale)} ${dao.tokenSymbol}` : "—"
            }
            hint={t("dao.statSupplyHint")}
            icon={<Vote className="h-4 w-4" aria-hidden />}
            loading={daoLoading}
          />
        </Reveal>
        <Reveal delay={140} offset={14}>
          <StatCard
            label={t("dao.statTreasury")}
            value={balance !== undefined ? `${formatEth(balance, 4, intlLocale)} ETH` : "—"}
            hint={t("dao.statTreasuryHint")}
            icon={<Landmark className="h-4 w-4" aria-hidden />}
          />
        </Reveal>
        <Reveal delay={210} offset={14}>
          <StatCard
            label={t("dao.statMembers")}
            value={members.length.toString()}
            hint={t("dao.statMembersHint")}
            icon={<Users className="h-4 w-4" aria-hidden />}
            loading={membersLoading}
          />
        </Reveal>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Reveal delay={80}>
            <Card>
              <CardHeader
                title={t("dao.latestProposals")}
                description={t("dao.latestProposalsDescription")}
                action={
                  <Link
                    href="/dao/demo/proposals"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    {t("common.viewAll")} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                }
              />
              {proposalsLoading ? (
                <div className="space-y-4 p-5">
                  <Skeleton className="h-36 w-full" />
                  <Skeleton className="h-36 w-full" />
                </div>
              ) : proposals.length === 0 ? (
                <EmptyState
                  icon={<FileText className="h-5 w-5" aria-hidden />}
                  title={t("dao.noProposals")}
                  description={t("dao.noProposalsDescription")}
                  action={
                    <ButtonLink
                      href="/dao/demo/proposals/create"
                      icon={<Plus className="h-4 w-4" aria-hidden />}
                    >
                      {t("dao.createProposal")}
                    </ButtonLink>
                  }
                />
              ) : (
                <div className="space-y-4 p-5">
                  {proposals.slice(0, 3).map((proposal, index) => (
                    <Reveal key={proposal.id.toString()} delay={index * 60} offset={14}>
                      <ProposalCard proposal={proposal} now={now} />
                    </Reveal>
                  ))}
                </div>
              )}
            </Card>
          </Reveal>

          <Reveal delay={150}>
            <Card>
              <CardHeader title={t("dao.members")} description={t("dao.membersDescription")} />
              <div className="divide-y divide-ink/10">
                {membersLoading
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <div key={index} className="flex items-center justify-between px-5 py-3">
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-6 w-16" />
                      </div>
                    ))
                  : members.map((member, index) => (
                      <div
                        key={member.key}
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-5 shrink-0 font-mono text-[9px] tabular-nums tracking-[0.08em] text-text-secondary">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="flex h-8 w-8 items-center justify-center border border-ink/30 bg-elevated text-xs font-semibold text-text-secondary">
                            {member.label.slice(0, 1)}
                          </span>
                          <div>
                            <p className="flex items-center gap-2 text-sm font-medium text-ink">
                              {member.label}
                              <Badge variant="outline">
                                {ROLE_KEY[member.key]
                                  ? t(ROLE_KEY[member.key])
                                  : t("dao.roleMember")}
                              </Badge>
                            </p>
                            <Address address={member.address} chars={5} />
                          </div>
                        </div>
                        <div className="flex items-center gap-5 text-right">
                          <div>
                            <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                              {t("dao.balance")}
                            </p>
                            <p className="mono text-sm font-medium tabular-nums text-ink">
                              {formatToken(member.balance, 18, 2, intlLocale)}
                            </p>
                          </div>
                          <div>
                            <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                              {t("dao.votes")}
                            </p>
                            <p className="mono text-sm font-medium tabular-nums text-ink">
                              {formatToken(member.votes, 18, 2, intlLocale)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
              </div>
            </Card>
          </Reveal>
        </div>

        <div className="space-y-5">
          <Reveal delay={110}>
            <Card>
              <CardHeader
                title={t("dao.governanceRules")}
                action={<ShieldCheck className="h-4 w-4 text-success" aria-hidden />}
              />
              <CardContent className="space-y-3">
                <Rule
                  label={t("dao.ruleQuorum")}
                  value={dao ? formatBps(dao.quorumBps, intlLocale) : "—"}
                  note={t("dao.ruleQuorumNote")}
                />
                <Rule
                  label={t("dao.ruleApproval")}
                  value={dao ? formatBps(dao.approvalThresholdBps, intlLocale) : "—"}
                  note={t("dao.ruleApprovalNote")}
                />
                <Rule
                  label={t("dao.ruleExecutionDelay")}
                  value={dao ? formatDuration(dao.executionDelay, intlLocale) : "—"}
                  note={t("dao.ruleExecutionDelayNote")}
                />
                <Rule
                  label={t("dao.ruleVotingWindow")}
                  value={
                    dao
                      ? `${formatDuration(dao.minVotingDuration, intlLocale)} – ${formatDuration(dao.maxVotingDuration, intlLocale)}`
                      : "—"
                  }
                  note={t("dao.ruleVotingWindowNote")}
                />
                <Rule
                  label={t("dao.ruleSnapshot")}
                  value={t("dao.ruleSnapshotValue")}
                  note={t("dao.ruleSnapshotNote")}
                />
                <Rule
                  label={t("dao.ruleExecution")}
                  value={t("dao.ruleExecutionValue")}
                  note={t("dao.ruleExecutionNote")}
                />
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={170}>
            <Card>
              <CardHeader title={t("dao.contracts")} description={t("dao.contractsDescription")} />
              <CardContent className="space-y-3 text-xs">
                <div className="ledger-row">
                  <span className="text-text-secondary">{t("common.governor")}</span>
                  <span className="leader" aria-hidden />
                  <Address address={contracts.governor} />
                </div>
                <div className="ledger-row">
                  <span className="text-text-secondary">{t("common.token")}</span>
                  <span className="leader" aria-hidden />
                  <Address address={dao?.tokenAddress ?? contracts.token} />
                </div>
                <div className="ledger-row">
                  <span className="text-text-secondary">{t("common.treasury")}</span>
                  <span className="leader" aria-hidden />
                  <Address address={dao?.treasuryAddress ?? contracts.treasury} />
                </div>
                <p className="border-t border-dashed border-ink/20 pt-3 text-[11px] leading-relaxed text-text-secondary">
                  {t("dao.contractsNote")}
                </p>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={220}>
            <Card>
              <CardHeader
                title={t("dao.demoAccounts")}
                description={t("dao.demoAccountsDescription")}
              />
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-px border-[1.5px] border-ink/30 bg-ink/15 sm:grid-cols-4">
                  {[
                    ["Alice", "100"],
                    ["Bob", "60"],
                    ["Charlie", "40"],
                    ["Dave", "0"],
                  ].map(([name, amount], index) => (
                    <div key={name} className="bg-surface px-2.5 py-2">
                      <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
                        {String(index + 1).padStart(2, "0")} · {name}
                      </p>
                      <p className="mono mt-1 text-sm font-semibold tabular-nums text-ink">
                        {amount}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] leading-relaxed text-text-secondary">
                  {t("dao.seedNote")}
                </p>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

function Rule({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="border-b border-dashed border-ink/20 pb-2.5 last:border-0 last:pb-0">
      <div className="ledger-row">
        <p className="text-xs font-medium text-ink">{label}</p>
        <span className="leader" aria-hidden />
        <p className="mono text-right text-xs font-medium tabular-nums text-ink">{value}</p>
      </div>
      <p className="mt-0.5 text-[11px] leading-relaxed text-text-secondary">{note}</p>
    </div>
  );
}
