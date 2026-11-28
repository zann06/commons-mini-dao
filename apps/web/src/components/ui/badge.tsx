import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "neutral" | "violet" | "success" | "warning" | "danger" | "outline";

/**
 * Pencil-ruled chips.
 *
 * `violet` is kept as a variant name because proposal/governance code already
 * asks for it, but on paper it maps to the green accent. Every chip is a pill
 * with a wobbled outline instead of a filled tint, which is how the reference
 * marks categories.
 */
const variants: Record<BadgeVariant, string> = {
  neutral: "text-text-secondary",
  violet: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  outline: "text-text-secondary",
};

const dots: Record<BadgeVariant, string> = {
  neutral: "bg-text-secondary",
  violet: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  outline: "bg-text-secondary",
};

export function Badge({
  variant = "neutral",
  dot = false,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant; dot?: boolean }) {
  return (
    <span
      className={cn(
        "badge-print inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        variants[variant],
        className,
      )}
      {...props}
    >
      {dot ? <span className={cn("h-1.5 w-1.5 rounded-full", dots[variant])} aria-hidden /> : null}
      {children}
    </span>
  );
}
