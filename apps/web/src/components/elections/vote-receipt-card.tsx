"use client";

import {
  CheckCircle2,
  ExternalLink,
  Hash,
  Layers,
  MinusCircle,
  ShieldCheck,
  Vote,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { PaperAvatar } from "@/components/elections/paper-avatar";
import { useI18n } from "@/lib/i18n";
import { formatToken, shortAddress } from "@/lib/format";
import { explorerTxUrl } from "@/lib/deployment";
import { cn } from "@/lib/utils";

export type BallotEvidence = {
  /** Hash of the transaction that mined the ballot, from the `BallotCast` log. */
  txHash: `0x${string}`;
  /** Block that mined the ballot, from the same log. */
  blockNumber: bigint;
  /** Weight the contract recorded, from the event (or `getBallot` before the log is indexed). */
  weight: bigint;
  abstained: boolean;
  candidateName?: string;
  /** Ballot position, so the receipt portrait matches the one on the ballot card. */
  candidateIndex?: number;
  voter: `0x${string}`;
};

/**
 * "Your vote status" — the perforated receipt.
 *
 * Deliberately not a thank-you message. Hash, block number, and weight are the values
 * the chain recorded, so the card still renders identically after a page reload: it is
 * derived from the `BallotCast` log and `getBallot()`, not from component state.
 */
export function VoteReceiptCard({
  evidence,
  electionAddress,
}: {
  evidence: BallotEvidence;
  electionAddress: string;
}) {
  const { t, intlLocale } = useI18n();
  const explorer = explorerTxUrl(evidence.txHash);

  return (
    <Card className="overflow-hidden border-success/45" data-testid="ballot-receipt">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b-[3px] border-ink bg-success/[0.06] px-5 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-text-secondary">
        <span className="inline-flex items-center gap-2 font-semibold text-success">
          <CheckCircle2 className="h-3 w-3" aria-hidden />
          {t("election.receiptStub")}
        </span>
        <span className="mono normal-case tracking-normal">#{evidence.blockNumber.toString()}</span>
        <span className="stamp text-success">{t("election.stampCertified")}</span>
      </div>

      <CardHeader
        eyebrow={t("election.receiptSubtitle")}
        title={t("election.receiptTitle")}
        description={t("election.receiptBody")}
        action={
          <Badge variant="success" dot>
            <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden />
            {t("election.stepDone")}
          </Badge>
        }
      />

      <CardContent className="space-y-4 py-5">
        <div
          className={cn(
            "relative border-[1.5px] px-4 py-4",
            evidence.abstained
              ? "border-warning/45 bg-warning/[0.05]"
              : "border-success/45 bg-success/[0.05]",
          )}
        >
          <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-text-secondary">
            {t("election.receiptStub")} · No. {evidence.blockNumber.toString()}
          </p>
          <div className="mt-2 flex items-center gap-3">
            {evidence.abstained ? (
              <MinusCircle className="h-5 w-5 shrink-0 text-warning" aria-hidden />
            ) : (
              <Vote className="h-5 w-5 shrink-0 text-success" aria-hidden />
            )}
            <span
              className={cn(
                "min-w-0 flex-1 font-display text-lg font-semibold leading-tight",
                evidence.abstained ? "text-warning" : "text-success",
              )}
              data-testid="vote-receipt-summary"
            >
              {evidence.abstained
                ? t("election.receiptAbstained")
                : t("election.receiptFor", {
                    name: evidence.candidateName ?? t("election.confirmCandidate"),
                  })}
            </span>
            {evidence.candidateName ? (
              <PaperAvatar
                name={evidence.candidateName}
                variantIndex={evidence.candidateIndex}
                size={44}
                className="shrink-0"
              />
            ) : null}
          </div>
          <div className="barcode mt-3" aria-hidden />
        </div>

        <dl className="border-y border-ink/20">
          <div className="border-b border-dashed border-ink/20 py-2.5">
            <dt className="flex items-center gap-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
              <Hash className="h-3 w-3" aria-hidden />
              {t("election.receiptTx")}
            </dt>
            <dd className="mt-1.5 flex items-start gap-1.5">
              <code
                className="mono min-w-0 break-all text-[11px] leading-relaxed text-ink"
                data-testid="vote-receipt-tx"
              >
                {evidence.txHash}
              </code>
              <CopyButton value={evidence.txHash} label={t("common.copyTxHash")} />
              {explorer ? (
                <a
                  href={explorer}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-0.5 shrink-0 text-primary hover:underline"
                  aria-label={t("election.receiptVerify")}
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              ) : null}
            </dd>
          </div>

          <div className="grid sm:grid-cols-2">
            <div className="border-b border-dashed border-ink/20 py-2.5 sm:border-b-0 sm:border-r sm:pr-4">
              <dt className="flex items-center gap-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                <Layers className="h-3 w-3" aria-hidden />
                {t("election.receiptBlock")}
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-ink">
                <span data-testid="vote-receipt-block">#{evidence.blockNumber.toString()}</span>
              </dd>
            </div>

            <div className="border-b border-dashed border-ink/20 py-2.5 sm:border-b-0 sm:pl-4">
              <dt className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                {t("election.receiptWeight")}
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-ink">
                {formatToken(evidence.weight, 18, 2, intlLocale)} CMNS
              </dd>
            </div>

            <div className="py-2.5 sm:col-span-2 sm:border-t sm:border-dashed sm:border-ink/20">
              <dt className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                {t("election.receiptVoter")}
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-mono text-sm font-semibold text-ink">
                {shortAddress(evidence.voter, 6)}
                <CopyButton value={evidence.voter} label={t("common.copyAddress")} />
              </dd>
            </div>
          </div>
        </dl>

        <div className="flex items-start gap-2 border-[1.5px] border-primary/35 bg-primary/[0.04] px-3 py-2.5 text-[11px] leading-relaxed text-text-secondary">
          <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden />
          <p>
            <span className="font-medium text-ink">{t("election.receiptVerify")}: </span>
            {t("election.receiptVerifyHint")}{" "}
            <code className="mono text-ink">{shortAddress(electionAddress, 4)}</code>
          </p>
        </div>

        <div className="flex items-end justify-between gap-4 border-t border-dashed border-ink/25 pt-3">
          <span className="hand text-[18px] leading-none text-primary">
            {t("election.signature")}
          </span>
          <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-text-secondary">
            {t("election.receiptStub")}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
