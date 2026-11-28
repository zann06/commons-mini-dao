"use client";

import { useEffect, useRef } from "react";
import anime from "animejs";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * The filled portion of a progress/tally bar. It eases from 0 to its target width once it
 * scrolls into view, so a tally reads as "being counted" instead of appearing static.
 *
 * The parent element owns the accessible role and values; this component is purely visual.
 */
export function AnimatedBar({
  percent,
  className,
  delay = 0,
  duration = 900,
}: {
  percent: number;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const target = Math.max(0, Math.min(100, percent));

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (reduced || typeof IntersectionObserver === "undefined") {
      element.style.width = `${target}%`;
      return;
    }

    element.style.width = "0%";
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      anime({
        targets: element,
        width: `${target}%`,
        duration,
        delay,
        easing: "easeOutQuart",
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            run();
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [delay, duration, reduced, target]);

  return (
    <div
      ref={ref}
      className={cn("h-full rounded-full", className)}
      style={{ width: reduced ? `${target}%` : 0 }}
    />
  );
}
