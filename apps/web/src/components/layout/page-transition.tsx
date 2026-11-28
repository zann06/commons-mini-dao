"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import anime from "animejs";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Fades and lifts the route content on every navigation.
 *
 * Next.js keeps the layout mounted across route changes, so animating a wrapper keyed on
 * the pathname gives each page a consistent entrance without remounting the shell.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const previous = useRef<string | null>(null);

  useIsoLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    // The very first paint is covered by the per-section reveals on each page, so only
    // animate subsequent client-side navigations.
    if (previous.current === null) {
      previous.current = pathname;
      return;
    }
    if (previous.current === pathname) return;
    previous.current = pathname;

    if (reduced) {
      element.style.opacity = "1";
      element.style.transform = "none";
      return;
    }

    const animation = anime({
      targets: element,
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 380,
      easing: "easeOutQuad",
    });

    return () => animation.pause();
  }, [pathname, reduced]);

  return <div ref={ref}>{children}</div>;
}
