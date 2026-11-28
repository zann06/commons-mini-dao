"use client";

import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared error surface.
 *
 * Deliberately built from plain Tailwind rather than the `.panel` / `.btn-print`
 * primitives: this component also has to render inside `global-error.tsx`, where the
 * root layout (and therefore the SVG `#pencil` filter defs rendered by `<PencilFilters>`)
 * may be the thing that failed. A `filter: url(#missing)` would make the whole card
 * disappear in Chromium, so the fallback carries its own borders and shadow.
 *
 * Actions are passed in as children so the in-app boundaries can use the themed
 * `Button` while the fatal fallback uses plain elements.
 */
export function ErrorState({
  hand,
  title,
  body,
  detail,
  digest,
  detailLabel,
  digestLabel,
  actions,
  footer,
  className,
}: {
  /** Handwritten kicker above the title, matching the `Card` eyebrow style. */
  hand?: string;
  title: string;
  body: string;
  /** Raw error message, shown in a mono block. Omitted when there is nothing useful. */
  detail?: string | null;
  /** Next.js error digest, the only identifier that survives production error redaction. */
  digest?: string;
  detailLabel?: string;
  digestLabel?: string;
  actions?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full max-w-lg rounded-sm border-[1.5px] border-ink/35 bg-surface p-6 shadow-[6px_6px_0_0_rgba(38,38,34,0.14)]",
        className,
      )}
      data-testid="error-state"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-sm border-[1.5px] border-danger/45 bg-danger/[0.06] text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden />
      </div>

      {hand ? <p className="mt-4 text-[20px] leading-none text-primary">{hand}</p> : null}
      <h1 className="mt-1.5 text-balance text-xl font-semibold tracking-tight text-ink">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-text-secondary">{body}</p>

      {detail ? (
        <div className="mt-4 rounded-sm border-[1.5px] border-ink/20 bg-background/60 p-3">
          {detailLabel ? (
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
              {detailLabel}
            </p>
          ) : null}
          <p className="mt-1 break-words font-mono text-[11px] leading-relaxed text-ink">
            {detail}
          </p>
          {digest ? (
            <p className="mt-1.5 break-all font-mono text-[10px] text-text-secondary">
              {digestLabel ? `${digestLabel}: ` : ""}
              {digest}
            </p>
          ) : null}
        </div>
      ) : null}

      {actions ? <div className="mt-5 flex flex-wrap gap-2">{actions}</div> : null}
      {footer ? (
        <div className="mt-4 text-xs leading-relaxed text-text-secondary">{footer}</div>
      ) : null}
    </div>
  );
}
