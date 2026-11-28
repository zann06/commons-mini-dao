import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("panel", className)} {...props} />;
}

export function CardHeader({
  title,
  description,
  action,
  eyebrow,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  eyebrow?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("flex flex-wrap items-start justify-between gap-3 px-5 pb-3 pt-4", className)}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="hand mb-1 text-[19px] leading-none text-primary">{eyebrow}</p>
        ) : null}
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-text-secondary">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}

/** Divider drawn as a pencil rule rather than a hairline border. */
export function CardRule({ className }: { className?: string }) {
  return <div className={cn("rule-soft mx-5 opacity-70", className)} aria-hidden />;
}

export function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-5 pb-4 pt-2", className)} {...props}>
      <div className="rule-soft mb-3 opacity-70" aria-hidden />
      <div className="flex flex-wrap items-center justify-between gap-2">{children}</div>
    </div>
  );
}
