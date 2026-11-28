"use client";

import { RouteError } from "@/components/errors/route-error";

/**
 * Workspace boundary.
 *
 * Lives at the `(app)` segment boundary, so a failing page keeps the sidebar, header and
 * wallet control mounted. Without this, a single bad contract read would unmount the
 * whole shell through the root boundary.
 */
export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RouteError error={error} reset={reset} />;
}
