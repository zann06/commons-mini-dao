import { formatUnits } from "viem";

/**
 * Formatting helpers.
 *
 * Every function takes an optional `locale` and defaults to `en-US`, so existing
 * callers and unit tests keep their current output. Components that render under a
 * chosen language pass the active `Intl` locale from `useI18n()`.
 *
 * Numbers always use Latin digits in both languages; only grouping separators,
 * date month names, and the handful of English words change.
 */

const DEFAULT_LOCALE = "en-US";

function numberFormatterFor(locale: string, maxFraction: number) {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: maxFraction });
}

export function formatToken(
  value: bigint | undefined,
  decimals = 18,
  maxFraction = 2,
  locale = DEFAULT_LOCALE,
): string {
  if (value === undefined) return "—";
  const raw = formatUnits(value, decimals);
  const [whole, fraction = ""] = raw.split(".");
  const trimmed = fraction.slice(0, maxFraction).replace(/0+$/, "");
  const grouped = numberFormatterFor(locale, 0).format(BigInt(whole || "0"));
  return trimmed ? `${grouped}.${trimmed}` : grouped;
}

export function formatTokenNumber(value: number, maxFraction = 2, locale = DEFAULT_LOCALE): string {
  return numberFormatterFor(locale, maxFraction).format(value);
}

export function formatEth(
  value: bigint | undefined,
  maxFraction = 4,
  locale = DEFAULT_LOCALE,
): string {
  if (value === undefined) return "—";
  const raw = formatUnits(value, 18);
  const [whole, fraction = ""] = raw.split(".");
  const trimmed = fraction.slice(0, maxFraction).replace(/0+$/, "");
  const grouped = numberFormatterFor(locale, 2).format(BigInt(whole || "0"));
  return trimmed ? `${grouped}.${trimmed}` : grouped;
}

export function formatBps(bps: number | bigint | undefined, locale = DEFAULT_LOCALE): string {
  if (bps === undefined) return "—";
  const value = Number(bps) / 100;
  return `${numberFormatterFor(locale, 2).format(value)}%`;
}

/**
 * Human-readable duration.
 *
 * `locale` only changes the sub-minute wording ("45 seconds" / "45 detik"); the
 * compact `1d 1h 1m` form is the same in both languages and keeps table cells narrow.
 */
export function formatDuration(
  seconds: number | bigint | undefined,
  locale = DEFAULT_LOCALE,
): string {
  if (seconds === undefined) return "—";
  const total = Number(seconds);
  if (total < 60) {
    if (locale.startsWith("id")) return `${total} detik`;
    return `${total} second${total === 1 ? "" : "s"}`;
  }
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const parts: string[] = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (!parts.length) parts.push(`${Math.floor(total / 60)}m`);
  return parts.join(" ");
}

export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return "00:00";
  const total = Math.floor(seconds);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (days > 0) return `${days}d ${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
}

export function formatUtc(
  unixSeconds: number | bigint | undefined,
  locale = DEFAULT_LOCALE,
): string {
  if (unixSeconds === undefined) return "—";
  const date = new Date(Number(unixSeconds) * 1000);
  return `${new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    hour12: false,
  }).format(date)} UTC`;
}

export function formatUtcShort(
  unixSeconds: number | bigint | undefined,
  locale = DEFAULT_LOCALE,
): string {
  if (unixSeconds === undefined) return "—";
  const date = new Date(Number(unixSeconds) * 1000);
  return `${new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    hour12: false,
  }).format(date)} UTC`;
}

export function shortAddress(address: string | undefined, chars = 4): string {
  if (!address) return "—";
  return `${address.slice(0, 2 + chars)}…${address.slice(-chars)}`;
}

export function shortHash(hash: string | undefined, chars = 6): string {
  if (!hash) return "—";
  return `${hash.slice(0, 2 + chars)}…${hash.slice(-chars)}`;
}

export function percentOf(value: bigint, total: bigint): number {
  if (total === 0n) return 0;
  return Number((value * 10_000n) / total) / 100;
}

export function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return `${count} ${count === 1 ? singular : (plural ?? `${singular}s`)}`;
}
