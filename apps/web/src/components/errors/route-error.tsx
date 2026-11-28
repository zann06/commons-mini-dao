"use client";

import { useEffect } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorState } from "@/components/errors/error-state";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Error boundary body shared by both route-level `error.tsx` files.
 *
 * `fullPage` is used by the root boundary, which replaces the whole viewport; the
 * workspace boundary renders inside `AppShell`, so it must not try to cover the screen
 * that is already around it.
 */
export function RouteError({
  error,
  reset,
  fullPage = false,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  fullPage?: boolean;
}) {
  const { t } = useI18n();

  useEffect(() => {
    // Keep the full error in the console: the UI shows a redacted message on purpose.
    console.error(error);
  }, [error]);

  return (
    <div
      className={cn(
        "flex w-full justify-center px-4",
        fullPage ? "min-h-screen items-center py-16" : "py-14",
      )}
    >
      <ErrorState
        hand={t("errorPage.hand")}
        title={t("errorPage.title")}
        body={t("errorPage.body")}
        detail={error.message || null}
        digest={error.digest}
        detailLabel={t("errorPage.detailLabel")}
        digestLabel={t("errorPage.digestLabel")}
        actions={
          <>
            <Button onClick={reset} icon={<RotateCcw className="h-4 w-4" aria-hidden />}>
              {t("errorPage.retry")}
            </Button>
            <ButtonLink
              href="/dashboard"
              variant="secondary"
              icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
            >
              {t("errorPage.dashboard")}
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
