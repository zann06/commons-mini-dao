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
    <article className="panel-interactive group p-5" data-testid={`proposal-card-${proposal.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ProposalStatusBadge state={proposal.state} />
          <Badge variant="outline">#{proposal.id.toString()}</Badge>
          <Badge variant="outline" className="hidden sm:inline-flex">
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
        <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
          <Clock className="h-3.5 w-3.5" aria-hidden />
          {timingLabel()}
        </span>
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug text-ink">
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 pt-3 text-xs text-text-secondary">
        <span>
          {t("proposalDetail.proposedBy")}{" "}
          <span className="mono text-ink">{shortAddress(proposal.proposer)}</span> ·{" "}
          {formatUtcShort(proposal.createdAt, intlLocale)}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="mono text-ink">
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
    </article>
  );
}
