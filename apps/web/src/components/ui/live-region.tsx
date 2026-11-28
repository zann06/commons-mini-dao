"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Screen-reader announcement region.
 *
 * Visually hidden and polite by default, so the message queues behind whatever the
 * user is currently reading instead of interrupting. `aria-atomic` makes the whole
 * sentence re-announce, so a counter that moves by one still reads as a complete
 * statement rather than a lone digit.
 *
 * Live numbers belong here rather than inside the number's own element: a countdown
 * that ticks every second inside a live region would flood the queue with noise.
 * Announce the meaningful events (a ballot landed, quorum crossed, results revealed)
 * and leave the ticking clock silent.
 */
export function LiveRegion({
  children,
  className,
  mode = "polite",
  testId,
}: {
  children: ReactNode;
  className?: string;
  mode?: "polite" | "assertive";
  testId?: string;
}) {
  return (
    <div
      className={cn("sr-only", className)}
      role={mode === "assertive" ? "alert" : "status"}
      aria-live={mode}
      aria-atomic="true"
      data-testid={testId}
    >
      {children}
    </div>
  );
}
