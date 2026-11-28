"use client";

import anime from "animejs";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "./use-reduced-motion";

type RevealOptions = {
  delay?: number;
  /** Vertical travel distance in pixels. */
  offset?: number;
  duration?: number;
  /** Replay the reveal every time the element scrolls back into view. */
  repeatOnScroll?: boolean;
  /** Fraction of the element that must be visible before revealing. */
  threshold?: number;
};

// `useLayoutEffect` runs before paint, so the element is hidden before a first-time
// visitor can see it. On the server it degrades to `useEffect` to avoid React's warning.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Anime.js reveal that starts when the element actually enters the viewport.
 *
 * A one-shot animation on mount is wrong for long pages: the tween finishes while the
 * content is still off-screen, so nobody ever sees it. Observing intersection fixes that.
 */
export function useAnimeReveal<T extends HTMLElement>(options: RevealOptions = {}) {
  const {
    delay = 0,
    offset = 18,
    duration = 720,
    repeatOnScroll = false,
    threshold = 0.05,
  } = options;
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();

  useIsoLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const hide = () => {
      element.style.opacity = "0";
      element.style.transform = `translate3d(0, ${offset}px, 0)`;
      element.style.willChange = "opacity, transform";
    };

    const show = () => {
      element.style.opacity = "1";
      element.style.transform = "translate3d(0, 0, 0)";
      element.style.willChange = "auto";
    };

    // Reduced motion, or an environment without IntersectionObserver (tests, very old
    // browsers): show the content immediately rather than risk leaving it invisible.
    if (reduced || typeof IntersectionObserver === "undefined") {
      show();
      return;
    }

    hide();

    let animation: anime.AnimeInstance | undefined;

    const play = () => {
      animation?.pause();
      animation = anime({
        targets: element,
        opacity: [0, 1],
        translateY: [offset, 0],
        duration,
        delay,
        easing: "easeOutCubic",
        complete: () => {
          element.style.willChange = "auto";
        },
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            play();
            if (!repeatOnScroll) observer.unobserve(entry.target);
          } else if (repeatOnScroll) {
            animation?.pause();
            hide();
          }
        }
      },
      { threshold, rootMargin: "0px 0px -32px 0px" },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      animation?.pause();
    };
  }, [delay, duration, offset, repeatOnScroll, reduced, threshold]);

  return ref;
}
