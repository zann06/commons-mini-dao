"use client";

import { Brand } from "@/components/brand/brand";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n";

/**
 * Root loading state, used for the landing page and anything outside the workspace
 * shell. Kept minimal on purpose: the landing page renders from static HTML, so this is
 * only visible if the segment has to be fetched.
 */
export default function RootLoading() {
  const { t } = useI18n();

  return (
    <div className="min-h-screen" aria-busy="true" data-testid="root-loading">
      <header className="border-b-[1.5px] border-ink/25">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
          <Brand />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-16 sm:px-6">
        <p className="sr-only" role="status">
          {t("loading.page")}
        </p>
        <Skeleton className="h-10 w-2/3 max-w-xl" />
        <Skeleton className="h-4 w-full max-w-2xl" />
        <Skeleton className="h-64 w-full" />
      </main>
    </div>
  );
}
