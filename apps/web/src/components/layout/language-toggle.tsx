"use client";

import { Languages } from "lucide-react";
import { useI18n, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SHORT: Record<Locale, string> = { id: "ID", en: "EN" };

/**
 * Two-state language switch.
 *
 * Rendered as a segmented control rather than a dropdown: there are only two
 * languages, and a single click should be enough to change the whole interface.
 * The active segment is drawn with the pencil-ruled chip used elsewhere, so it
 * reads as part of the print theme instead of a floating widget.
 */
export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border-[1.5px] border-ink/35 bg-surface/70 p-0.5",
        className,
      )}
      role="group"
      aria-label={t("locale.label")}
      data-testid="language-toggle"
    >
      <Languages className="ml-1.5 mr-1 h-3.5 w-3.5 shrink-0 text-text-secondary" aria-hidden />
      {(["id", "en"] as const).map((value) => {
        const active = locale === value;
        const label = value === "id" ? t("locale.indonesian") : t("locale.english");
        return (
          <button
            key={value}
            type="button"
            onClick={() => setLocale(value)}
            aria-pressed={active}
            title={t("locale.switchTo", { language: label })}
            data-testid={`language-${value}`}
            className={cn(
              "rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors",
              active
                ? "bg-elevated text-ink underline decoration-primary decoration-2 underline-offset-2"
                : "text-text-secondary hover:text-ink",
            )}
          >
            <span className="sr-only">{label}</span>
            <span aria-hidden>{SHORT[value]}</span>
          </button>
        );
      })}
    </div>
  );
}
