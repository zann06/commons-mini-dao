import { cn } from "@/lib/utils";

export function Progress({
  value,
  max = 100,
  variant = "violet",
  className,
  label,
}: {
  value: number;
  max?: number;
  variant?: "violet" | "success" | "warning" | "danger" | "neutral";
  className?: string;
  label?: string;
}) {
  const percent = max <= 0 ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  const colors = {
    violet: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
    neutral: "bg-text-secondary",
  } as const;

  return (
    <div
      className={cn(
        "h-2 w-full overflow-hidden rounded-full border border-ink/25 bg-elevated",
        className,
      )}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-label={label}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", colors[variant])}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
