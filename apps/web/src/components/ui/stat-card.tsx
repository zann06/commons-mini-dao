"use client";

import { useEffect, useRef, type ReactNode } from "react";
import anime from "animejs";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { Skeleton } from "./skeleton";

/**
 * A stat tile that fades its value in when it first scrolls into view.
 *
 * The value is always the exact contract-derived string passed by the caller; only the
 * entrance is animated, so nothing here can display a fabricated number.
 */
export function StatCard({
  label,
  value,
  hint,
  icon,
  loading,
  className,
  testId,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  loading?: boolean;
  className?: string;
  testId?: string;
}) {
  const valueRef = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = valueRef.current;
    if (!element || loading) return;

    if (reduced || typeof IntersectionObserver === "undefined") {
      element.style.opacity = "1";
      element.style.transform = "none";
      return;
    }

    element.style.opacity = "0";
    element.style.transform = "translate3d(0, 6px, 0)";

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          anime({
            targets: element,
            opacity: [0, 1],
            translateY: [6, 0],
            duration: 520,
            easing: "easeOutCubic",
          });
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [loading, reduced, value]);

  return (
    <div className={cn("panel p-5", className)} data-testid={testId}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-text-secondary">
          {label}
        </p>
        {icon ? <span className="text-text-secondary/70">{icon}</span> : null}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-24" />
      ) : (
        <p
          ref={valueRef}
          className="mono mt-2 text-2xl font-semibold tabular-nums tracking-tight text-ink"
        >
          {value}
        </p>
      )}
      {hint ? <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">{hint}</p> : null}
    </div>
  );
}
