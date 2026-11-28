"use client";

import { AnimatedBar } from "@/components/ui/animated-bar";
import { formatBps, formatToken } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function QuorumMeter({
  participation,
  quorumRequired,
  quorumReached,
}: {
  participation: bigint;
  quorumRequired: bigint;
  quorumReached: boolean;
}) {
  const { t, intlLocale } = useI18n();
  const percent =
    quorumRequired === 0n
      ? 100
      : Math.min(100, Number((participation * 10_000n) / quorumRequired) / 100);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="text-text-secondary">{t("meters.quorum")}</span>
        <span className={cn("font-medium", quorumReached ? "text-success" : "text-ink")}>
          {formatToken(participation, 18, 2, intlLocale)} /{" "}
          {formatToken(quorumRequired, 18, 2, intlLocale)} CMNS
        </span>
      </div>
      <div
        className="mt-2 h-2 w-full overflow-hidden rounded-sm border border-ink/25 bg-elevated"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-label={t("meters.quorumParticipation")}
      >
        <AnimatedBar percent={percent} className={quorumReached ? "bg-success" : "bg-primary"} />
      </div>
      <p className="mt-1.5 text-[11px] text-text-secondary">
        {quorumReached ? t("meters.quorumReached") : t("meters.quorumCounts")}
      </p>
    </div>
  );
}

export function ApprovalMeter({
  forVotes,
  againstVotes,
  approvalBps,
  thresholdBps,
  approvalReached,
}: {
  forVotes: bigint;
  againstVotes: bigint;
  approvalBps: bigint;
  thresholdBps: bigint;
  approvalReached: boolean;
}) {
  const { t, intlLocale } = useI18n();
  const decisive = forVotes + againstVotes;
  const percent =
    decisive === 0n ? 0 : Math.min(100, Number((forVotes * 10_000n) / decisive) / 100);
  const threshold = Math.min(100, Number(thresholdBps) / 100);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="text-text-secondary">{t("meters.approval")}</span>
        <span
          className={cn(
            "font-medium",
            decisive === 0n
              ? "text-text-secondary"
              : approvalReached
                ? "text-success"
                : "text-danger",
          )}
        >
          {decisive === 0n
            ? t("meters.noForAgainst")
            : t("meters.approvalValue", {
                approval: formatBps(approvalBps, intlLocale),
                threshold: formatBps(thresholdBps, intlLocale),
              })}
        </span>
      </div>
      <div className="relative mt-2 h-2 w-full rounded-sm border border-ink/25 bg-elevated">
        <AnimatedBar percent={percent} className={approvalReached ? "bg-success" : "bg-primary"} />
        <div
          className="absolute top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-warning"
          style={{ left: `${threshold}%` }}
          title={`${t("common.approvalThreshold")}: ${formatBps(thresholdBps, intlLocale)}`}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-text-secondary">{t("meters.abstainNote")}</p>
    </div>
  );
}
