"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * COMMONS seal.
 *
 * A circular rubber stamp with a knocked-out ballot check, a dashed inner rule,
 * and a turmeric registration dot. It is drawn to survive one-colour printing and
 * to stay legible at 16px in a tab: the check is the only detail that matters at
 * that size. The old hexagon-and-nodes crest read like a generic network logo;
 * a stamp reads like a decision that has been recorded.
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
      <circle cx="20" cy="20" r="18" fill="#185C3D" stroke="#262622" strokeWidth="1.6" />
      <circle
        cx="20"
        cy="20"
        r="14.4"
        stroke="#FBFAF6"
        strokeOpacity="0.5"
        strokeWidth="0.9"
        strokeDasharray="1.6 2.2"
      />
      <path
        d="M12.4 20.4 17.2 25.2 27.8 13.8"
        stroke="#FBFAF6"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="30.6" cy="10.4" r="2" fill="#E8C56A" stroke="#262622" strokeWidth="0.8" />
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
