"use client";

import type { ReactNode } from "react";
import { useAnimeReveal } from "@/lib/hooks/use-anime-reveal";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  delay = 0,
  offset,
  duration,
  repeatOnScroll,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  offset?: number;
  duration?: number;
  repeatOnScroll?: boolean;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useAnimeReveal<HTMLDivElement>({ delay, offset, duration, repeatOnScroll });
  return (
    <Tag ref={ref as never} className={cn(className)}>
      {children}
    </Tag>
  );
}

/**
 * Reveals each child in sequence as the group scrolls into view.
 * Useful for card grids and list rows, where a single fade feels flat.
 */
export function RevealGroup({
  children,
  step = 70,
  offset = 16,
  className,
}: {
  children: ReactNode[];
  step?: number;
  offset?: number;
  className?: string;
}) {
  return (
    <div className={cn(className)}>
      {children.map((child, index) => (
        <Reveal key={index} delay={index * step} offset={offset}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}
