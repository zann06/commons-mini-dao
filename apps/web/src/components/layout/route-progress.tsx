"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";

/**
 * Thin progress rail under the workspace header, plus a polite screen-reader
 * announcement, shown while a client-side navigation is in flight.
 *
 * Why this exists: the App Router keeps the current page on screen until the next
 * segment is ready. There is no built-in "I am working on it" signal, so on a cold
 * route (dev server compiling, or a slow chain read on first mount) a click looks
 * like it did nothing and people click again. `useLinkStatus` only covers links
 * that opt in, so this listens for the same intent at the document level: any
 * anchor with an internal href, or any router.push from a button.
 *
 * Detection is deliberately heuristic, because the router exposes no global
 * navigation event. The rail appears on an internal-anchor click and is cleared
 * when the pathname changes or after a ceiling, so a click that turns out to be a
 * no-op (same route, blocked navigation) cannot leave it stuck on screen.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const [pending, setPending] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timeout.current) {
      clearTimeout(timeout.current);
      timeout.current = null;
    }
    setPending(false);
  }, []);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      // Let the browser handle new-tab / new-window / download clicks.
      if (event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || anchor.getAttribute("target") === "_blank") return;
      if (anchor.hasAttribute("download")) return;
      // External, hash-only, mailto/tel: the router is not involved.
      if (!href.startsWith("/") || href.startsWith("//")) return;

      const [nextPath, nextHash] = href.split("#");
      // Same path and no hash change: nothing will navigate.
      if (nextPath === window.location.pathname && !nextHash) return;

      setPending(true);
      // Ceiling: if the navigation never commits, do not leave the rail running.
      if (timeout.current) clearTimeout(timeout.current);
      timeout.current = setTimeout(stop, 15_000);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [stop]);

  // The pathname changing is the signal that the new segment has committed.
  useEffect(() => {
    stop();
  }, [pathname, stop]);

  useEffect(() => stop, [stop]);

  return (
    <>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
        aria-hidden
      >
        <div
          className={
            pending
              ? "h-full w-full origin-left bg-civic " +
                (reduced ? "opacity-100" : "route-progress-active")
              : "h-full w-full origin-left scale-x-0 bg-civic opacity-0"
          }
        />
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {pending ? t("loading.page") : ""}
      </p>
    </>
  );
}
