"use client";

import { Check, Clock, FileText, Gavel, Landmark, Vote } from "lucide-react";
import { TxHash } from "@/components/ui/hash";
import { formatUtcShort } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ActivityItem, Proposal } from "@/types/governance";

type Step = {
  key: string;
  label: string;
  description: string;
  timestamp?: bigint;
  complete: boolean;
  current?: boolean;
  txHash?: string;
  icon: typeof FileText;
};

export function ProposalTimeline({
  proposal,
  state,
  activity,
  now,
}: {
  proposal: Proposal;
  state: number;
  activity: ActivityItem[];
  now: number | undefined;
}) {
  const { t, intlLocale } = useI18n();

  const created = activity.find((item) => item.kind === "proposal-created");
  const queued = activity.find((item) => item.kind === "proposal-queued");
  const executed = activity.find((item) => item.kind === "proposal-executed");

  const votingEnded = now !== undefined && now >= Number(proposal.endTime);
  const defeated = state === 1;

  const steps: Step[] = [
    {
      key: "created",
      label: t("timeline.created"),
      description: `${t("common.snapshotBlock")} #${proposal.snapshotBlock.toString()}.`,
      timestamp: proposal.createdAt,
      complete: true,
      txHash: created?.txHash,
      icon: FileText,
    },
    {
      key: "voting",
      label: t("timeline.votingPeriod"),
      description: votingEnded ? t("timeline.votingDeadlinePassed") : t("timeline.votingOpenHint"),
      timestamp: proposal.startTime,
      complete: true,
      current: !votingEnded,
      icon: Vote,
    },
    {
      key: "closed",
      label: t("timeline.votingClosed"),
      description: formatUtcShort(proposal.endTime, intlLocale),
      timestamp: proposal.endTime,
      complete: votingEnded,
      icon: Clock,
    },
    {
      key: "queued",
      label: defeated ? t("timeline.defeated") : t("timeline.queuedForExecution"),
      description: defeated
        ? t("timeline.defeatedBody")
        : proposal.queued
          ? t("timeline.queuedBody")
          : t("timeline.queueHint"),
      timestamp: queued?.timestamp,
      complete: proposal.queued,
      icon: Clock,
    },
    {
      key: "executed",
      label: t("timeline.executed"),
      description: proposal.executed ? t("timeline.executedBody") : t("timeline.notExecutedBody"),
      timestamp: executed?.timestamp,
      complete: proposal.executed,
      txHash: executed?.txHash,
      icon: Gavel,
    },
  ];

  return (
    <ol className="space-y-0">
      {steps.map((step, index) => {
        const Icon = step.complete ? Check : step.icon;
        return (
          <li key={step.key} className="relative flex gap-3 pb-5 last:pb-0">
            {index < steps.length - 1 ? (
              <span
                className={cn(
                  "absolute left-[13px] top-7 h-[calc(100%-20px)] w-px",
                  step.complete ? "bg-primary/40" : "bg-ink/20",
                )}
                aria-hidden
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border-[1.5px]",
                step.complete
                  ? "border-primary bg-primary/10 text-primary"
                  : step.current
                    ? "border-warning bg-warning/10 text-warning"
                    : "border-ink/30 bg-elevated text-text-secondary",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p
                  className={cn(
                    "text-sm font-medium",
                    step.complete || step.current ? "text-ink" : "text-text-secondary",
                  )}
                >
                  {step.label}
                </p>
                {step.timestamp ? (
                  <span className="text-[11px] text-text-secondary">
                    {formatUtcShort(step.timestamp, intlLocale)}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                {step.description}
              </p>
              {step.txHash ? (
                <div className="mt-1">
                  <TxHash hash={step.txHash} />
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function TreasuryActionIcon() {
  return <Landmark className="h-4 w-4" aria-hidden />;
}
