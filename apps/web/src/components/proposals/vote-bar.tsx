"use client";

import { AnimatedBar } from "@/components/ui/animated-bar";
import { formatToken } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function VoteBar({
  forVotes,
  againstVotes,
  abstainVotes,
  showLegend = true,
  className,
}: {
  forVotes: bigint;
  againstVotes: bigint;
  abstainVotes: bigint;
  showLegend?: boolean;
  className?: string;
}) {
  const { t, intlLocale } = useI18n();
  const total = forVotes + againstVotes + abstainVotes;
  const percent = (value: bigint) => (total === 0n ? 0 : Number((value * 10_000n) / total) / 100);

  const segments = [
    {
      key: "for",
      label: t("vote.for"),
      value: forVotes,
      percent: percent(forVotes),
      className: "bg-primary",
    },
    {
      key: "against",
      label: t("vote.against"),
      value: againstVotes,
      percent: percent(againstVotes),
      className: "bg-danger",
    },
    {
      key: "abstain",
      label: t("vote.abstain"),
      value: abstainVotes,
      percent: percent(abstainVotes),
      className: "bg-text-secondary/45",
    },
  ];

  return (
    <div className={className}>
      <div
        className="flex h-2.5 w-full overflow-hidden rounded-sm border border-ink/25 bg-elevated"
        role="img"
        aria-label={t("meters.votesLabel", {
          forVotes: formatToken(forVotes, 18, 2, intlLocale),
          againstVotes: formatToken(againstVotes, 18, 2, intlLocale),
          abstainVotes: formatToken(abstainVotes, 18, 2, intlLocale),
        })}
      >
        {segments.map((segment) =>
          segment.value > 0n ? (
            <AnimatedBar
              key={segment.key}
              percent={segment.percent}
              className={cn("h-full", segment.className)}
              delay={segment.key === "for" ? 0 : segment.key === "against" ? 90 : 180}
            />
          ) : null,
        )}
      </div>

      {showLegend ? (
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
          {segments.map((segment) => (
            <span
              key={segment.key}
              className="inline-flex items-center gap-1.5 text-text-secondary"
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", segment.className)} aria-hidden />
              <span>{segment.label}</span>
              <span className="mono text-ink">{formatToken(segment.value, 18, 2, intlLocale)}</span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
