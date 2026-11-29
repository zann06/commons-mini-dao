"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, Landmark, MessageSquare } from "lucide-react";
import { ProposalStatusBadge } from "./proposal-status";
import { VoteBar } from "./vote-bar";
import { Badge } from "@/components/ui/badge";
import { ACTION_KEY } from "@/lib/constants";
import { formatCountdown, formatToken, formatUtcShort, shortAddress } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { ProposalWithState } from "@/types/governance";

/**
 * A proposal as a docket entry.
 *
 * The card is always stacked inside a parent `Card`, so it uses a flat ruled sheet
 * instead of a second wobbled panel. The top strip carries the docket number and the
 * live clock; everything below is the filing itself. No value here is derived locally —
 * votes and state come from the governor reads passed in by the parent.
 */
export function ProposalCard({ proposal, now }: { proposal: ProposalWithState; now?: number }) {
  const { t, intlLocale } = useI18n();

  const timingLabel = () => {
    if (proposal.state === 0) {
      if (!now) return t("proposalCard.votingOpen");
      const remaining = Number(proposal.endTime) - now;
      return remaining > 0
        ? t("proposalCard.endsIn", { time: formatCountdown(remaining) })
        : t("proposalCard.votingClosedAwaiting");
    }
    if (proposal.state === 2) return t("proposalCard.passedReady");
    if (proposal.state === 3) {
      if (!now) return t("proposalCard.queued");
      const remaining = Number(proposal.executeAfter) - now;
      return remaining > 0
        ? t("proposalCard.executableIn", { time: formatCountdown(remaining) })
        : t("proposalCard.executionAvailable");
    }
    if (proposal.state === 4) return t("proposalCard.executedOnChain");
    return t("proposalCard.votingClosed");
  };

  return (
    <article
      className="group relative overflow-hidden border-[1.5px] border-ink/30 bg-surface transition-colors hover:border-ink/55"
      data-testid={`proposal-card-${proposal.id}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-dashed border-ink/25 bg-background/40 px-4 py-1.5 font-mono text-[8px] font-medium uppercase tracking-[0.18em] text-text-secondary">
        <span className="inline-flex items-center gap-2 font-semibold text-civic">
          <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
          {t("proposalCard.docket", { id: proposal.id.toString() })}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3 w-3" aria-hidden />
          {timingLabel()}
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <ProposalStatusBadge state={proposal.state} />
          <Badge variant="outline">
            {proposal.actionType === 1 ? (
              <Landmark className="h-3 w-3" aria-hidden />
            ) : (
              <MessageSquare className="h-3 w-3" aria-hidden />
            )}
            {ACTION_KEY[proposal.actionType]
              ? t(ACTION_KEY[proposal.actionType])
              : t("common.action")}
          </Badge>
        </div>

        <h3 className="mt-3 font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-ink">
          <Link
            href={`/proposal/${proposal.id}`}
            className="underline-offset-4 transition-colors hover:text-primary group-hover:text-primary"
          >
            {proposal.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {proposal.description}
        </p>

        <VoteBar
          forVotes={proposal.forVotes}
          againstVotes={proposal.againstVotes}
          abstainVotes={proposal.abstainVotes}
          className="mt-4"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-ink/20 pt-3 text-[11px] text-text-secondary">
          <span>
            {t("proposalDetail.proposedBy")}{" "}
            <span className="mono text-ink">{shortAddress(proposal.proposer)}</span>
            <span className="mx-1.5 text-ink/25" aria-hidden>
              ·
            </span>
            <span className="mono">{formatUtcShort(proposal.createdAt, intlLocale)}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="mono font-semibold text-ink">
              {formatToken(
                proposal.forVotes + proposal.againstVotes + proposal.abstainVotes,
                18,
                2,
                intlLocale,
              )}
            </span>{" "}
            {t("proposalCard.cmnsVoted")}
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </div>
      </div>
    </article>
  );
}
