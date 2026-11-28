"use client";

import { Landmark, MessageSquare } from "lucide-react";
import { Address } from "@/components/ui/hash";
import { Badge } from "@/components/ui/badge";
import { ACTION_KEY } from "@/lib/constants";
import { formatEth } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { Proposal } from "@/types/governance";

export function ActionSummary({ proposal }: { proposal: Proposal }) {
  const { t, intlLocale } = useI18n();
  const actionLabel = ACTION_KEY[proposal.actionType]
    ? t(ACTION_KEY[proposal.actionType])
    : t("common.action");

  if (proposal.actionType === 0) {
    return (
      <div className="flex gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-ink/40 bg-elevated text-primary">
          <MessageSquare className="h-4 w-4" aria-hidden />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-ink">{t("proposalDetail.signalProposal")}</p>
            <Badge variant="outline">{t("proposalDetail.noFundsMove")}</Badge>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            {t("proposalDetail.signalBody")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-ink/40 bg-elevated text-primary">
        <Landmark className="h-4 w-4" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-ink">
            {actionLabel} · {formatEth(proposal.amount, 4, intlLocale)} ETH
          </p>
          <Badge variant="violet">{t("proposalDetail.governorOnlyExecution")}</Badge>
        </div>
        <dl className="mt-2 grid gap-1 text-xs sm:grid-cols-[88px_1fr] sm:gap-x-3">
          <dt className="text-text-secondary">{t("common.recipient")}</dt>
          <dd>
            <Address address={proposal.recipient} />
          </dd>
          <dt className="text-text-secondary">{t("common.purpose")}</dt>
          <dd className="text-ink">{proposal.memo || "—"}</dd>
        </dl>
        <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
          {t("proposalDetail.grantNote")}
        </p>
      </div>
    </div>
  );
}
