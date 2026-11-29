"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  Landmark,
  Plus,
  ShieldCheck,
  Users,
  Vote,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/ui/reveal";
import { Address } from "@/components/ui/hash";
import { ProposalCard } from "@/components/proposals/proposal-card";
import { WalletButton } from "@/components/wallet/wallet-button";
import { useWallet } from "@/components/wallet/wallet-provider";
import { useDao } from "@/lib/hooks/use-dao";
import { useProposals } from "@/lib/hooks/use-proposals";
import { useTreasury } from "@/lib/hooks/use-treasury";
import { useWalletToken } from "@/lib/hooks/use-wallet-token";
import { useChainClock } from "@/lib/hooks/use-chain-clock";
import { useGovernanceActions } from "@/lib/hooks/use-governance-actions";
import { useI18n } from "@/lib/i18n";
import { formatBps, formatDuration, formatEth, formatToken } from "@/lib/format";

export function DashboardView() {
  const { t, intlLocale } = useI18n();
  const { dao, isLoading: daoLoading } = useDao();
  const { proposals, counts, count, isLoading: proposalsLoading } = useProposals();
  const { balance, isLoading: treasuryLoading } = useTreasury();
  const { now } = useChainClock();
  const { address, isConnected, isDemo, isWrongNetwork, mounted } = useWallet();
  const { balance: walletBalance, votes, isLoading: tokenLoading } = useWalletToken(address);
  const { delegateVotes, pendingAction } = useGovernanceActions();

  const recent = proposals.slice(0, 2);
  const needsDelegation = walletBalance !== undefined && walletBalance > 0n && votes === 0n;
  const token = (value: bigint | undefined) => formatToken(value, 18, 2, intlLocale);

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={t("dashboard.eyebrow")}
        title={t("dashboard.title")}
        description={t("dashboard.description")}
        actions={
          <>
            <ButtonLink
              href="/dao/demo/proposals/create"
              icon={<Plus className="h-4 w-4" aria-hidden />}
            >
              {t("dashboard.createProposal")}
            </ButtonLink>
            <ButtonLink href="/dao/demo/proposals" variant="secondary">
              {t("common.proposals")}
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal delay={0} offset={14}>
          <StatCard
            label={t("dashboard.statProposals")}
            value={dao ? count.toString() : "—"}
            hint={`${counts.active} ${t("state.active").toLowerCase()} · ${counts.passed} ${t("state.passed").toLowerCase()} · ${counts.executed} ${t("state.executed").toLowerCase()}`}
            icon={<FileText className="h-4 w-4" aria-hidden />}
            loading={daoLoading || proposalsLoading}
            testId="stat-proposals"
          />
        </Reveal>
        <Reveal delay={70} offset={14}>
          <StatCard
            label={t("dashboard.statVotingPower")}
            value={dao ? `${token(dao.totalSupply)} ${dao.tokenSymbol}` : "—"}
            hint={t("dashboard.statVotingPowerHint")}
            icon={<Vote className="h-4 w-4" aria-hidden />}
            loading={daoLoading}
            testId="stat-supply"
          />
        </Reveal>
        <Reveal delay={140} offset={14}>
          <StatCard
            label={t("dashboard.statTreasury")}
            value={balance !== undefined ? `${formatEth(balance, 4, intlLocale)} ETH` : "—"}
            hint={t("dashboard.statTreasuryHint")}
            icon={<Landmark className="h-4 w-4" aria-hidden />}
            loading={treasuryLoading}
            testId="stat-treasury"
          />
        </Reveal>
        <Reveal delay={210} offset={14}>
          <StatCard
            label={t("dashboard.statQuorum")}
            value={dao ? formatBps(dao.quorumBps, intlLocale) : "—"}
            hint={
              dao
                ? `${t("common.approval")} ${formatBps(dao.approvalThresholdBps, intlLocale)} · ${t("common.forAgainst")}`
                : "—"
            }
            icon={<Users className="h-4 w-4" aria-hidden />}
            loading={daoLoading}
            testId="stat-quorum"
          />
        </Reveal>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <Reveal delay={80}>
            <Card>
              <CardHeader
                title={t("dashboard.recentProposals")}
                description={t("dashboard.recentProposalsDescription")}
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
              ) : recent.length === 0 ? (
                <EmptyState
                  icon={<FileText className="h-5 w-5" aria-hidden />}
                  title={t("dashboard.noProposals")}
                  description={t("dashboard.noProposalsDescription")}
                  action={
                    <ButtonLink
                      href="/dao/demo/proposals/create"
                      icon={<Plus className="h-4 w-4" aria-hidden />}
                    >
                      {t("dashboard.createProposal")}
                    </ButtonLink>
                  }
                />
              ) : (
                <div className="space-y-4 p-5">
                  {recent.map((proposal) => (
                    <ProposalCard key={proposal.id.toString()} proposal={proposal} now={now} />
                  ))}
                </div>
              )}
            </Card>
          </Reveal>

          <Reveal delay={140}>
            <Card>
              <CardHeader
                title={t("dashboard.governanceParams")}
                description={t("dashboard.governanceParamsDescription")}
                action={<Badge variant="outline">{t("common.onChain")}</Badge>}
              />
              <CardContent className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <Parameter
                  label={t("common.quorum")}
                  value={dao ? formatBps(dao.quorumBps, intlLocale) : "—"}
                  hint={t("dashboard.quorumHint")}
                />
                <Parameter
                  label={t("common.approvalThreshold")}
                  value={dao ? formatBps(dao.approvalThresholdBps, intlLocale) : "—"}
                  hint={t("dashboard.approvalHint")}
                />
                <Parameter
                  label={t("common.executionDelay")}
                  value={dao ? formatDuration(dao.executionDelay, intlLocale) : "—"}
                  hint={t("dashboard.executionDelayHint")}
                />
                <Parameter
                  label={t("common.votingWindow")}
                  value={
                    dao
                      ? `${formatDuration(dao.minVotingDuration, intlLocale)} – ${formatDuration(dao.maxVotingDuration, intlLocale)}`
                      : "—"
                  }
                  hint={t("dashboard.votingWindowHint")}
                />
                <Parameter
                  label={t("common.snapshot")}
                  value={t("dashboard.snapshotValue")}
                  hint={t("dashboard.snapshotHint")}
                />
                <Parameter
                  label={t("dashboard.voteLimit")}
                  value={t("dashboard.voteLimitValue")}
                  hint={t("dashboard.voteLimitHint")}
                />
              </CardContent>
            </Card>
          </Reveal>
        </div>

        <div className="space-y-5">
          <Reveal delay={110}>
            <Card data-testid="wallet-panel">
              <CardHeader
                title={t("dashboard.yourWallet")}
                description={isDemo ? t("dashboard.connectedDemo") : t("dashboard.connectToAct")}
                action={
                  isConnected ? (
                    <Badge variant={isDemo ? "violet" : "success"}>
                      {isDemo ? t("dashboard.demo") : t("dashboard.injected")}
                    </Badge>
                  ) : null
                }
              />
              <CardContent className="space-y-4">
                {!mounted ? (
                  <Skeleton className="h-24 w-full" />
                ) : !isConnected ? (
                  <>
                    <div className="flex items-center gap-3 rounded-sm border-[1.5px] border-ink/25 bg-background/60 p-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-ink/20 bg-elevated text-text-secondary">
                        <Wallet className="h-4 w-4" aria-hidden />
                      </span>
                      <p className="text-xs leading-relaxed text-text-secondary">
                        {t("wallet.browseNote")}
                      </p>
                    </div>
                    <WalletButton className="w-full" />
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-ink">
                          {isDemo ? t("dashboard.localDemoSigner") : t("dashboard.browserWallet")}
                        </p>
                        <Address address={address} chars={6} />
                      </div>
                      {isWrongNetwork ? (
                        <Badge variant="danger">{t("dashboard.wrongNetwork")}</Badge>
                      ) : (
                        <Badge variant="success" dot>
                          Anvil
                        </Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="border-[1.5px] border-ink/25 bg-background/60 p-3">
                        <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                          {t("common.balance")}
                        </p>
                        <p className="mono mt-1 text-lg font-semibold tabular-nums text-ink">
                          {tokenLoading ? "—" : token(walletBalance)}
                        </p>
                        <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-text-secondary">
                          CMNS
                        </p>
                      </div>
                      <div className="border-[1.5px] border-ink/25 bg-background/60 p-3">
                        <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                          {t("dashboard.statVotingPower")}
                        </p>
                        <p className="mono mt-1 text-lg font-semibold tabular-nums text-ink">
                          {tokenLoading ? "—" : token(votes)}
                        </p>
                        <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-text-secondary">
                          {t("dashboard.currentBlock")}
                        </p>
                      </div>
                    </div>

                    {needsDelegation ? (
                      <div className="rounded-sm border-[1.5px] border-warning/45 bg-warning/[0.06] p-3">
                        <p className="text-xs font-medium text-warning">
                          {t("create.activateHint")}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
                          {t("create.activateBody")}
                        </p>
                        <Button
                          size="sm"
                          className="mt-2"
                          onClick={() => delegateVotes()}
                          loading={pendingAction === t("toast.actionDelegate")}
                        >
                          {t("dashboard.activateVotingPower")}
                        </Button>
                      </div>
                    ) : votes !== undefined && votes > 0n ? (
                      <p className="flex items-center gap-1.5 text-[11px] text-success">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                        {t("dashboard.votingPowerActive")}
                      </p>
                    ) : walletBalance === 0n ? (
                      <p className="text-[11px] leading-relaxed text-text-secondary">
                        {t("dashboard.observerNote")}
                      </p>
                    ) : null}
                  </>
                )}
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={190}>
            <Card>
              <CardHeader
                title={t("dashboard.walkthrough")}
                description={t("dashboard.walkthroughDescription")}
              />
              <CardContent>
                <ol className="space-y-3">
                  {[
                    { icon: Wallet, text: t("dashboard.walkthroughStep1") },
                    { icon: Plus, text: t("dashboard.walkthroughStep2") },
                    { icon: Vote, text: t("dashboard.walkthroughStep3") },
                    { icon: Clock3, text: t("dashboard.walkthroughStep4") },
                    { icon: ShieldCheck, text: t("dashboard.walkthroughStep5") },
                  ].map((step, index) => (
                    <li key={step.text} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-ink/40 bg-elevated text-[10px] font-semibold text-text-secondary">
                        {index + 1}
                      </span>
                      <span className="flex gap-2 text-xs leading-relaxed text-text-secondary">
                        <step.icon
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                          aria-hidden
                        />
                        {step.text}
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 flex items-center gap-2 border-t border-ink/15 pt-3 text-[11px] text-text-secondary">
                  <Activity className="h-3.5 w-3.5" aria-hidden />
                  {t("dashboard.everyStepReal")}
                </div>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

function Parameter({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="border-b border-dotted border-ink/20 pb-2.5">
      <div className="ledger-row">
        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
          {label}
        </p>
        <span className="leader" aria-hidden />
        <p className="mono text-sm font-medium tabular-nums text-ink">{value}</p>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">{hint}</p>
    </div>
  );
}
