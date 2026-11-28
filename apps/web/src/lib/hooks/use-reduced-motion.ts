"use client";

import { useEffect, useState } from "react";

/**
 * Tracks `prefers-reduced-motion`. Every animation in the app checks this, and CSS also
 * neutralises transitions, so motion-sensitive visitors get a static page.
 */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);

    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);

    // Older WebKit only implements the deprecated listener API.
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    }
    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }, []);

  return reduced;
}
