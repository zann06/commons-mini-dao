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
import { formatToken, formatUtc, shortAddress } from "@/lib/format";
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
 * "Your vote status" — the proof card.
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
    <Card className="border-success/45" data-testid="ballot-receipt">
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
            "flex items-start gap-2.5 rounded-sm border-[1.5px] px-3.5 py-3 text-sm font-medium",
            evidence.abstained
              ? "border-warning/45 bg-warning/[0.06] text-warning"
              : "border-success/45 bg-success/[0.06] text-success",
          )}
        >
          {evidence.abstained ? (
            <MinusCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          ) : (
            <Vote className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          )}
          <span data-testid="vote-receipt-summary">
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
              size={40}
              className="ml-auto -my-1"
            />
          ) : null}
        </div>

        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-sm border-[1.5px] border-ink/25 bg-background/50 p-3 sm:col-span-2">
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
              <Hash className="h-3 w-3" aria-hidden />
              {t("election.receiptTx")}
            </dt>
            <dd className="mt-1.5 flex items-center gap-1.5">
              <code
                className="mono break-all text-[11px] leading-relaxed text-ink"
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
                  className="text-primary hover:underline"
                  aria-label={t("election.receiptVerify")}
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              ) : null}
            </dd>
          </div>

          <div className="rounded-sm border-[1.5px] border-ink/25 bg-background/50 p-3">
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
              <Layers className="h-3 w-3" aria-hidden />
              {t("election.receiptBlock")}
            </dt>
            <dd className="mono mt-1.5 text-sm font-semibold tabular-nums text-ink">
              <span data-testid="vote-receipt-block">#{evidence.blockNumber.toString()}</span>
            </dd>
          </div>

          <div className="rounded-sm border-[1.5px] border-ink/25 bg-background/50 p-3">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
              {t("election.receiptWeight")}
            </dt>
            <dd className="mono mt-1.5 text-sm font-semibold tabular-nums text-ink">
              {formatToken(evidence.weight, 18, 2, intlLocale)} CMNS
            </dd>
          </div>

          <div className="rounded-sm border-[1.5px] border-ink/25 bg-background/50 p-3 sm:col-span-2">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
              {t("election.receiptVoter")}
            </dt>
            <dd className="mono mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink">
              {shortAddress(evidence.voter, 6)}
              <CopyButton value={evidence.voter} label={t("common.copyAddress")} />
            </dd>
          </div>
        </dl>

        <div className="flex items-start gap-2 rounded-sm border-[1.5px] border-primary/35 bg-primary/[0.05] px-3 py-2.5 text-[11px] leading-relaxed text-text-secondary">
          <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden />
          <p>
            <span className="font-medium text-ink">{t("election.receiptVerify")}: </span>
            {t("election.receiptVerifyHint")}{" "}
            <code className="mono text-ink">{shortAddress(electionAddress, 4)}</code>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
