"use client";

import { useChainClock } from "@/lib/hooks/use-chain-clock";
import { useChainStatus } from "@/lib/hooks/use-chain-status";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Live edition bar.
 *
 * The left block is a real readout — chain height and chain time, both polled from the
 * node — while the right side is a slow crawl of the project's fixed promises. Numbers
 * are kept out of the crawl so a moving line never makes a live value unreadable.
 */
export function ChainTicker() {
  const { t, intlLocale } = useI18n();
  const { blockNumber, now, isLoading } = useChainClock();
  const { online } = useChainStatus();

  const block = blockNumber === undefined ? "—" : blockNumber.toLocaleString(intlLocale);
  const time =
    now === undefined
      ? "—"
      : new Intl.DateTimeFormat(intlLocale, {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: "UTC",
        }).format(new Date(now * 1000));

  const facts = [
    t("shell.tickerLocal"),
    t("shell.tickerNoFunds"),
    t("shell.tickerOpenSource"),
    t("common.unaudited"),
    t("shell.demoDataOnly"),
  ];
  const half = [...facts, ...facts, ...facts];

  const stateLabel = isLoading
    ? t("chain.checking")
    : online
      ? t("shell.tickerLive")
      : t("chain.offlineShort");

  return (
    <div className="ticker flex items-stretch" data-testid="chain-ticker">
      <div
        className={cn(
          "flex shrink-0 items-center gap-2 border-r border-ink/20 px-2.5 sm:px-3",
          online ? "bg-primary text-sheet" : "bg-warning/15 text-warning",
        )}
      >
        <span
          className={cn(
            "h-1.5 w-1.5 shrink-0",
            online ? "animate-pulse-soft bg-highlight" : "bg-warning",
          )}
          aria-hidden
        />
        <span className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.18em]">
          {stateLabel}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2 border-r border-ink/20 px-2.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-text-secondary sm:px-3">
        <span className="tabular-nums">{t("shell.tickerBlock", { block })}</span>
        <span className="hidden text-ink/25 sm:inline" aria-hidden>
          /
        </span>
        <span className="hidden tabular-nums sm:inline">{t("shell.tickerTime", { time })}</span>
      </div>

      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div className="ticker-track">
          <div className="flex shrink-0">
            {half.map((fact, index) => (
              <span className="ticker-item" key={`a-${index}`}>
                <span className="h-1 w-1 bg-primary/60" aria-hidden />
                {fact}
              </span>
            ))}
          </div>
          <div className="flex shrink-0" aria-hidden>
            {half.map((fact, index) => (
              <span className="ticker-item" key={`b-${index}`}>
                <span className="h-1 w-1 bg-primary/60" aria-hidden />
                {fact}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
