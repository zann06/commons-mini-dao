"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * COMMONS seal — the hexagonal crest.
 *
 * The geometry carries the product's whole argument and is deliberately kept:
 * a flat-top hexagon (the assembly floor), a second inner rule (the rulebook),
 * and three member nodes at the base converging on one apex node (many members,
 * one decision). Dropping it for a generic stamp or check would delete the only
 * part of the mark that says "consensus".
 *
 * What changed is only the finish, to match the print theme:
 * - the fill is the civic bottle green, the outline graphite ink;
 * - the consensus lines are drawn thinner than the nodes so the nodes read first
 *   at 16px, where the old version turned into a grey smudge;
 * - the apex node is turmeric — a registration mark that survives one-colour
 *   printing as a position, and gives the mark one warm accent at full size.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden
      focusable="false"
      className={cn("h-8 w-8", className)}
    >
      {/* Crest body: flat-top hexagon, R=17 around (20, 20). */}
      <path
        d="M37 20 28.5 34.72H11.5L3 20 11.5 5.28H28.5Z"
        fill="#185C3D"
        stroke="#262622"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Inset hairline: the second rule of the seal. */}
      <path
        d="M33.6 20 26.8 31.78H13.2L6.4 20l6.8-11.78h13.6Z"
        stroke="#FBFAF6"
        strokeOpacity="0.42"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Consensus emblem: three members, one decision. */}
      <g stroke="#FBFAF6" strokeOpacity="0.8" strokeWidth="1.35" strokeLinecap="round">
        <path d="M13.6 26.6 20 13.6" />
        <path d="M20 26.6V13.6" />
        <path d="M26.4 26.6 20 13.6" />
      </g>
      <circle cx="20" cy="13.6" r="3.1" fill="#E8C56A" />
      <circle cx="13.6" cy="26.6" r="2.3" fill="#FBFAF6" />
      <circle cx="20" cy="26.6" r="2.3" fill="#FBFAF6" />
      <circle cx="26.4" cy="26.6" r="2.3" fill="#FBFAF6" />
    </svg>
  );
}

export function Brand({
  href = "/",
  className,
  subtitle = true,
  wordmarkClassName,
}: {
  href?: string;
  className?: string;
  subtitle?: boolean;
  /** Extra classes for the "COMMONS" wordmark, e.g. to hide it on very narrow headers. */
  wordmarkClassName?: string;
}) {
  const { t } = useI18n();

  return (
    <Link
      href={href}
      aria-label={t("brand.home")}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <BrandMark className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-rotate-6" />
      <span className="leading-none">
        <span
          className={cn(
            "block font-brand text-[16px] font-bold uppercase tracking-[0.2em] text-ink",
            wordmarkClassName,
          )}
        >
          Commons
        </span>
        {subtitle ? (
          <span className="mt-[5px] block font-mono text-[8px] font-semibold uppercase tracking-[0.24em] text-civic">
            {t("brand.tagline")}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
