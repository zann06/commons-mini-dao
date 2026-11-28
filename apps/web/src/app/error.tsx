"use client";

import { RouteError } from "@/components/errors/route-error";

/**
 * Root-level boundary.
 *
 * Catches anything below `app/layout.tsx`, including the landing page and a failure in
 * the `(app)` layout itself. Rendered inside the root layout, so the i18n provider and
 * the themed buttons are available.
 */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RouteError error={error} reset={reset} fullPage />;
}
