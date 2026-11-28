"use client";

import { CopyButton } from "./copy-button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Terminal excerpt, drawn as a pencilled spec block rather than a macOS window.
 * The three dots are kept as a small nod to the convention but re-inked in the
 * earthy status colours so they read as annotation marks on paper.
 */
export function CommandBlock({
  commands,
  title,
  className,
}: {
  commands: string[];
  title?: string;
  className?: string;
}) {
  const { t } = useI18n();

  return (
    <div
      className={cn(
        "overflow-hidden rounded-sm border-[1.5px] border-ink bg-surface shadow-[4px_4px_0_0_rgba(38,38,34,0.10)]",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b-[1.5px] border-ink/25 px-3 py-2">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
          <span className="flex gap-1" aria-hidden>
            <span className="h-1.5 w-1.5 rounded-full bg-danger/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-warning/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-success/70" />
          </span>
          {title ?? t("common.terminal")}
        </span>
        <CopyButton value={commands.join("\n")} label={t("common.copyCommands")} />
      </div>
      <pre className="overflow-x-auto p-4 text-xs leading-relaxed text-text-secondary">
        <code className="mono">
          {commands.map((command) => (
            <span key={command} className="block">
              <span className="select-none text-primary">$ </span>
              <span className="text-ink">{command}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
