"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { isAddress, parseEther, zeroAddress } from "viem";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  Landmark,
  Lock,
  Send,
  ShieldCheck,
  Vote,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { WalletButton } from "@/components/wallet/wallet-button";
import { useWallet } from "@/components/wallet/wallet-provider";
import { useDao } from "@/lib/hooks/use-dao";
import { useTreasury } from "@/lib/hooks/use-treasury";
import { useWalletToken } from "@/lib/hooks/use-wallet-token";
import { useGovernanceActions } from "@/lib/hooks/use-governance-actions";
import { ACTION_KEY, ACTION_TYPE } from "@/lib/constants";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { formatBps, formatDuration, formatEth, formatToken, shortAddress } from "@/lib/format";
import { cn } from "@/lib/utils";

const DURATIONS: Array<{ value: number; labelKey: TranslationKey }> = [
  { value: 120, labelKey: "create.duration2m" },
  { value: 300, labelKey: "create.duration5m" },
  { value: 900, labelKey: "create.duration15m" },
  { value: 3_600, labelKey: "create.duration1h" },
  { value: 86_400, labelKey: "create.duration1d" },
  { value: 604_800, labelKey: "create.duration7d" },
];

type Errors = Partial<
  Record<"title" | "description" | "recipient" | "amount" | "memo" | "form", string>
>;

export function CreateProposalView() {
  const router = useRouter();
  const { t, intlLocale } = useI18n();
  const { address, isConnected, isWrongNetwork, mounted } = useWallet();
  const { dao } = useDao();
  const { balance: treasuryBalance } = useTreasury();
  const { balance, votes, isLoading: tokenLoading } = useWalletToken(address);
  const { createProposal, delegateVotes, pendingActionKey } = useGovernanceActions();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(120);
  const [actionType, setActionType] = useState<number>(ACTION_TYPE.Signal);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const isGrant = actionType === ACTION_TYPE.TreasuryGrant;
  const creating = pendingActionKey === "toast.actionCreateProposal";
  const activating = pendingActionKey === "toast.actionDelegate";
  const hasVotes = votes !== undefined && votes > 0n;
  const canSubmit = mounted && isConnected && hasVotes && !isWrongNetwork && !creating;

  function validate(): { amountWei?: bigint } | undefined {
    const next: Errors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (trimmedTitle.length === 0) next.title = t("create.errorTitle");
    else if (trimmedTitle.length > 160) next.title = t("create.errorTitleLength");

    if (trimmedDescription.length === 0) next.description = t("create.errorDescription");
    else if (trimmedDescription.length > 6_000)
      next.description = t("create.errorDescriptionLength");

    let amountWei: bigint | undefined;
    if (isGrant) {
      if (!isAddress(recipient)) next.recipient = t("create.errorRecipient");
      if (!amount.trim()) next.amount = t("create.errorAmount");
      else {
        try {
          amountWei = parseEther(amount.trim());
          if (amountWei <= 0n) next.amount = t("create.errorAmountPositive");
        } catch {
          next.amount = t("create.errorAmountFormat");
        }
      }
      if (memo.trim().length === 0) next.memo = t("create.errorMemo");
      else if (memo.trim().length > 280) next.memo = t("create.errorMemoLength");
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return undefined;
    }

    setErrors({});
    return { amountWei };
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) {
      setErrors({
        form: !isConnected
          ? t("create.blockedNoWallet")
          : isWrongNetwork
            ? t("create.blockedWrongNetwork")
            : !hasVotes
              ? t("create.blockedNoVotes")
              : t("create.blockedPending"),
      });
      return;
    }

    const validation = validate();
    if (!validation) return;

    const result = await createProposal({
      title: title.trim(),
      description: description.trim(),
      votingDuration: duration,
      actionType,
      recipient: isGrant ? (recipient as `0x${string}`) : zeroAddress,
      amount: isGrant ? (validation.amountWei ?? 0n) : 0n,
      memo: isGrant ? memo.trim() : "",
    });

    if (result?.proposalId) {
      router.push(`/proposal/${result.proposalId.toString()}`);
    } else if (result) {
      router.push("/dao/demo/proposals");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("create.eyebrow")}
        title={t("create.title")}
        description={t("create.description")}
        actions={
          <ButtonLink
            href="/dao/demo/proposals"
            variant="secondary"
            icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
          >
            {t("proposalDetail.backToProposals")}
          </ButtonLink>
        }
      />

      {mounted && !isConnected ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border-[1.5px] border-warning/45 bg-warning/[0.06] px-4 py-3">
          <p className="flex items-center gap-2 text-xs text-warning">
            <AlertTriangle className="h-4 w-4" aria-hidden />
            {t("create.connectToSubmit")}
          </p>
          <WalletButton />
        </div>
      ) : null}

      {isConnected && !tokenLoading && votes === 0n ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border-[1.5px] border-warning/45 bg-warning/[0.06] px-4 py-3">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-warning">
              <AlertTriangle className="h-4 w-4" aria-hidden />
              {t("create.noVotingPowerTitle")}
            </p>
            <p className="mt-1 text-[11px] text-text-secondary">
              {balance && balance > 0n ? t("create.activateHint") : t("create.activateBody")}
            </p>
          </div>
          {balance && balance > 0n ? (
            <Button size="sm" onClick={() => delegateVotes()} loading={activating}>
              {t("dashboard.activateVotingPower")}
            </Button>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={onSubmit} noValidate className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader
              title={t("create.detailsTitle")}
              description={t("create.detailsDescription")}
            />
            <CardContent className="space-y-4">
              <Field
                label={t("create.titleLabel")}
                htmlFor="proposal-title"
                required
                hint={`${title.length}/160`}
                error={errors.title}
              >
                <Input
                  id="proposal-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={160}
                  placeholder={t("create.titlePlaceholder")}
                  aria-invalid={Boolean(errors.title)}
                  data-testid="proposal-title"
                />
              </Field>

              <Field
                label={t("create.descriptionLabel")}
                htmlFor="proposal-description"
                required
                hint={`${description.length}/6000`}
                error={errors.description}
              >
                <Textarea
                  id="proposal-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={6_000}
                  rows={7}
                  placeholder={t("create.descriptionPlaceholder")}
                  aria-invalid={Boolean(errors.description)}
                  data-testid="proposal-description"
                />
              </Field>

              <Field
                label={t("create.votingDuration")}
                htmlFor="voting-duration"
                hint={t("create.durationBounds")}
              >
                <Select
                  id="voting-duration"
                  value={duration}
                  onChange={(event) => setDuration(Number(event.target.value))}
                  data-testid="voting-duration"
                >
                  {DURATIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {t(option.labelKey)}
                    </option>
                  ))}
                </Select>
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title={t("create.proposedAction")}
              description={t("create.proposedActionDescription")}
            />
            <CardContent className="space-y-4">
              <div
                className="grid gap-3 sm:grid-cols-2"
                role="radiogroup"
                aria-label={t("create.actionType")}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={!isGrant}
                  onClick={() => setActionType(ACTION_TYPE.Signal)}
                  data-testid="action-signal"
                  className={cn(
                    "rounded-sm border-[1.5px] p-4 text-left transition-colors",
                    !isGrant
                      ? "border-primary bg-primary/[0.07]"
                      : "border-ink/30 bg-background/60 hover:border-primary/60",
                  )}
                >
                  <FileText
                    className={cn("h-5 w-5", !isGrant ? "text-primary" : "text-text-secondary")}
                    aria-hidden
                  />
                  <p className="mt-2 text-sm font-medium text-ink">{t("action.signal")}</p>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {t("create.signalBody")}
                  </p>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={isGrant}
                  onClick={() => setActionType(ACTION_TYPE.TreasuryGrant)}
                  data-testid="action-grant"
                  className={cn(
                    "rounded-sm border-[1.5px] p-4 text-left transition-colors",
                    isGrant
                      ? "border-primary bg-primary/[0.07]"
                      : "border-ink/30 bg-background/60 hover:border-primary/60",
                  )}
                >
                  <Landmark
                    className={cn("h-5 w-5", isGrant ? "text-primary" : "text-text-secondary")}
                    aria-hidden
                  />
                  <p className="mt-2 text-sm font-medium text-ink">{t("action.treasuryGrant")}</p>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {t("create.grantBody")}
                  </p>
                </button>
              </div>

              {isGrant ? (
                <div className="space-y-4 rounded-sm border-[1.5px] border-ink/25 bg-background/60 p-4">
                  <Field
                    label={t("create.recipient")}
                    htmlFor="grant-recipient"
                    required
                    error={errors.recipient}
                  >
                    <Input
                      id="grant-recipient"
                      value={recipient}
                      onChange={(event) => setRecipient(event.target.value)}
                      placeholder="0x…"
                      spellCheck={false}
                      aria-invalid={Boolean(errors.recipient)}
                      data-testid="grant-recipient"
                      className="mono"
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label={t("create.amount")}
                      htmlFor="grant-amount"
                      required
                      error={errors.amount}
                    >
                      <Input
                        id="grant-amount"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        inputMode="decimal"
                        placeholder="0.25"
                        aria-invalid={Boolean(errors.amount)}
                        data-testid="grant-amount"
                      />
                    </Field>
                    <Field
                      label={t("create.purpose")}
                      htmlFor="grant-memo"
                      required
                      hint={`${memo.length}/280`}
                      error={errors.memo}
                    >
                      <Input
                        id="grant-memo"
                        value={memo}
                        onChange={(event) => setMemo(event.target.value)}
                        maxLength={280}
                        placeholder={t("create.purposePlaceholder")}
                        aria-invalid={Boolean(errors.memo)}
                        data-testid="grant-memo"
                      />
                    </Field>
                  </div>
                  <p className="text-[11px] leading-relaxed text-text-secondary">
                    {t("create.treasuryNote", {
                      amount: formatEth(treasuryBalance, 4, intlLocale),
                    })}
                  </p>
                </div>
              ) : (
                <div className="rounded-sm border-[1.5px] border-ink/25 bg-background/60 p-4 text-xs leading-relaxed text-text-secondary">
                  {t("create.signalNote")}
                </div>
              )}
            </CardContent>
          </Card>

          {errors.form ? (
            <p
              className="rounded-sm border-[1.5px] border-danger/45 bg-danger/[0.06] px-4 py-3 text-xs text-danger"
              role="alert"
            >
              {errors.form}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-[11px] text-text-secondary">
              <Wallet className="h-3.5 w-3.5" aria-hidden />
              {t("create.realTransaction")}
            </p>
            <Button
              type="submit"
              size="lg"
              disabled={!canSubmit}
              loading={creating}
              icon={<Send className="h-4 w-4" aria-hidden />}
              data-testid="submit-proposal"
            >
              {creating ? t("create.submitting") : t("create.submit")}
            </Button>
          </div>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader title={t("create.review")} description={t("create.reviewDescription")} />
            <CardContent className="space-y-3 text-xs">
              <ReviewRow
                icon={<Clock3 className="h-3.5 w-3.5" />}
                label={t("common.snapshot")}
                value={t("dao.ruleSnapshotValue")}
                note={t("create.snapshotHint")}
              />
              <ReviewRow
                icon={<Vote className="h-3.5 w-3.5" />}
                label={t("common.quorum")}
                value={dao ? formatBps(dao.quorumBps, intlLocale) : "—"}
                note={t("create.quorumHint")}
              />
              <ReviewRow
                icon={<ShieldCheck className="h-3.5 w-3.5" />}
                label={t("common.approval")}
                value={dao ? formatBps(dao.approvalThresholdBps, intlLocale) : "—"}
                note={t("create.approvalHint")}
              />
              <ReviewRow
                icon={<Clock3 className="h-3.5 w-3.5" />}
                label={t("create.votingDuration")}
                value={formatDuration(duration, intlLocale)}
                note={t("create.votingDurationHint")}
              />
              <ReviewRow
                icon={<Lock className="h-3.5 w-3.5" />}
                label={t("common.executionDelay")}
                value={dao ? formatDuration(dao.executionDelay, intlLocale) : "—"}
                note={t("create.executionDelayHint")}
              />
              <ReviewRow
                icon={<Landmark className="h-3.5 w-3.5" />}
                label={t("common.action")}
                value={ACTION_KEY[actionType] ? t(ACTION_KEY[actionType]) : "—"}
                note={
                  isGrant
                    ? t("create.actionSummary", {
                        amount: amount || "0",
                        recipient: recipient
                          ? shortAddress(recipient as `0x${string}`, 4)
                          : t("create.recipient"),
                      })
                    : t("create.noTreasuryMovement")
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title={t("create.eligibility")}
              action={
                <Badge variant={hasVotes ? "success" : "warning"}>
                  {hasVotes ? t("create.eligible") : t("create.notEligible")}
                </Badge>
              }
            />
            <CardContent className="space-y-3">
              {!mounted ? (
                <p className="text-xs text-text-secondary">{t("create.checkingWallet")}</p>
              ) : !isConnected ? (
                <>
                  <p className="text-xs leading-relaxed text-text-secondary">
                    {t("create.connectEligibility")}
                  </p>
                  <WalletButton className="w-full" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">{t("create.currentVotingPower")}</span>
                    <span className="font-medium text-ink">
                      {tokenLoading ? "—" : `${formatToken(votes, 18, 2, intlLocale)} CMNS`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">{t("create.tokenBalance")}</span>
                    <span className="font-medium text-ink">
                      {tokenLoading ? "—" : `${formatToken(balance, 18, 2, intlLocale)} CMNS`}
                    </span>
                  </div>
                  {hasVotes ? (
                    <p className="flex items-center gap-1.5 text-[11px] text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      {t("create.canSubmit")}
                    </p>
                  ) : (
                    <p className="text-[11px] leading-relaxed text-warning">
                      {t("create.needsVotes")}
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <div className="rounded-sm border-[1.5px] border-warning/45 bg-warning/[0.06] p-4">
            <p className="flex items-center gap-2 text-xs font-medium text-warning">
              <AlertTriangle className="h-4 w-4" aria-hidden />
              {t("create.immutableTitle")}
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-text-secondary">
              {t("create.immutableBody")}
            </p>
          </div>

          {isGrant && amount ? (
            <p className="text-center text-[11px] text-text-secondary">
              {t("create.proposedGrant")}{" "}
              <span className="text-ink">{formatEth(parseSafe(amount), 4, intlLocale)} ETH</span>
            </p>
          ) : null}
        </div>
      </form>
    </div>
  );
}

function parseSafe(value: string): bigint | undefined {
  try {
    return parseEther(value);
  } catch {
    return undefined;
  }
}

function ReviewRow({
  icon,
  label,
  value,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-ink/15 pb-3 last:border-0 last:pb-0">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-medium text-ink">
          <span className="text-text-secondary">{icon}</span>
          {label}
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-text-secondary">{note}</p>
      </div>
      <p className="shrink-0 text-right font-medium text-ink">{value}</p>
    </div>
  );
}
