"use client";

import Link from "next/link";
import { ArrowDownLeft, CheckCircle2, Clock3, FileText, Landmark, Vote } from "lucide-react";
import { TxHash } from "@/components/ui/hash";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import { formatUtcShort } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ActivityItem } from "@/types/governance";

const ICONS: Record<ActivityItem["kind"], typeof FileText> = {
  "proposal-created": FileText,
  "vote-cast": Vote,
  "proposal-queued": Clock3,
  "proposal-executed": CheckCircle2,
  "grant-executed": Landmark,
  "treasury-funded": ArrowDownLeft,
  "election-created": Vote,
  "ballot-cast": Vote,
  "election-finalized": CheckCircle2,
};

export function ActivityFeed({
  items,
  limit,
  emptyTitle,
  emptyDescription,
  className,
}: {
  items: ActivityItem[];
  limit?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}) {
  const { t, intlLocale } = useI18n();
  const visible = typeof limit === "number" ? items.slice(0, limit) : items;

  if (visible.length === 0) {
    return (
      <EmptyState
        icon={<ActivityIcon />}
        title={emptyTitle ?? t("activity.feedEmpty")}
        description={emptyDescription ?? t("activity.feedEmptyDescription")}
      />
    );
  }

  return (
    <ol className={cn("divide-y divide-ink/10", className)}>
      {visible.map((item, index) => {
        const Icon = ICONS[item.kind] ?? FileText;
        return (
          <li key={item.id} data-testid="activity-item">
            <Reveal delay={Math.min(index, 8) * 45} offset={10}>
              <div className="flex gap-3 px-5 py-4">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-ink/40 bg-elevated text-primary">
                  <Icon className="h-4 w-4" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="text-sm font-medium text-ink">
                      {t(item.titleKey)}
                      {item.proposalId ? (
                        <>
                          {" "}
                          <Link
                            href={`/proposal/${item.proposalId}`}
                            className="text-xs font-normal text-primary underline-offset-4 hover:underline"
                          >
                            #{item.proposalId.toString()}
                          </Link>
                        </>
                      ) : null}
                    </p>
                    <span className="text-[11px] text-text-secondary">
                      {item.timestamp
                        ? formatUtcShort(item.timestamp, intlLocale)
                        : t("treasury.block", { number: item.blockNumber.toString() })}
                    </span>
                  </div>
                  <p className="mt-0.5 break-words text-xs leading-relaxed text-text-secondary">
                    {t(item.descriptionKey, item.descriptionVars)}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-text-secondary">
                    <span>{t("treasury.block", { number: item.blockNumber.toString() })}</span>
                    <TxHash hash={item.txHash} />
                  </div>
                </div>
              </div>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}

function ActivityIcon() {
  return <Clock3 className="h-5 w-5" aria-hidden />;
}
