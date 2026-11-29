import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Broadsheet page header.
 *
 * A thick top rule, a mono folio line, then the display headline. The eyebrow lives in
 * the folio line instead of becoming a second subtitle, so every workspace page opens
 * like a page of the same printed sheet rather than a stack of dashboard widgets.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-t-[3px] border-ink pt-3", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-3xl">
          <div className="mb-3 flex flex-wrap items-center gap-2 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-text-secondary">
            <span className="h-2 w-2 bg-primary" aria-hidden />
            <span>Commons / Lembar warga</span>
            <span className="h-px w-8 bg-ink/25" aria-hidden />
            {eyebrow ? <span className="text-civic">{eyebrow}</span> : null}
          </div>
          <h1 className="font-display text-balance text-[28px] font-semibold leading-[1.02] tracking-[-0.04em] text-ink sm:text-[40px]">
            {title}
          </h1>
          {description ? (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
