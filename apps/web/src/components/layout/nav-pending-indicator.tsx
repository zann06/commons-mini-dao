"use client";

import { useLinkStatus } from "next/link";

/**
 * Pending affordance for a navigation link.
 *
 * Next's client router gives no visible feedback between "click" and "the new
 * segment is ready": the click handler runs, the old page stays on screen, and on
 * a cold route that gap is long enough to look like the click was ignored, so
 * people click again.
 *
 * `useLinkStatus` is the router's own answer: it flips `pending` true when this
 * link's navigation starts and false when the new segment commits. It only works
 * inside a `<Link>`, which is why this is a child component and not a hook in
 * `NavLinks`.
 *
 * The resting mark is a solid square on the active row; while pending it becomes
 * a dashed ring in civic blue, the same "in progress" vocabulary the rest of the
 * sheet uses for pending work. It keeps the same footprint in both states so the
 * row never reflows mid-click.
 */
export function NavPendingIndicator({ active }: { active: boolean }) {
  const { pending } = useLinkStatus();

  if (pending) {
    return (
      <span
        className="pending-ring h-2.5 w-2.5 shrink-0 rounded-full border-[1.5px] border-dashed border-civic"
        aria-hidden
      />
    );
  }

  return active ? <span className="h-1.5 w-1.5 shrink-0 bg-primary" aria-hidden /> : null;
}
