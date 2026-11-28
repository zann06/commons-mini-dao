"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * COMMONS seal, redrawn for the print theme.
 *
 * The geometry is unchanged from the dark-theme version — a hexagonal crest with
 * a double rule and three member nodes converging on one apex node — but the
 * treatment is now ink on paper: graphite outline, bottle-green fill, and white
 * nodes knocked out of the green. That keeps the mark legible at 16px in a tab
 * and still survives being printed in one colour.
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
      <g stroke="#FBFAF6" strokeOpacity="0.75" strokeWidth="1.5" strokeLinecap="round">
        <path d="M13.6 26.6 20 13.6" />
        <path d="M20 26.6V13.6" />
        <path d="M26.4 26.6 20 13.6" />
      </g>
      <circle cx="20" cy="13.6" r="3.1" fill="#FBFAF6" />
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
      <BrandMark className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-rotate-3" />
      <span className="leading-none">
        <span
          className={cn(
            "block font-brand text-[15px] font-semibold uppercase tracking-[0.16em] text-ink",
            wordmarkClassName,
          )}
        >
          Commons
        </span>
        {subtitle ? (
          <span className="mt-[5px] block text-[8.5px] font-medium uppercase tracking-[0.22em] text-text-secondary">
            {t("brand.tagline")}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
