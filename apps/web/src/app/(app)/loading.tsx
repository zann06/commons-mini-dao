"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n";

/**
 * Route-level loading state for every workspace page.
 *
 * Next renders this while a segment is being fetched. Without it, navigating to a
 * dynamic route such as `/proposal/[id]` shows the previous page frozen until the
 * server responds. The shape mirrors the real pages (header, stat row, two panes) so the
 * jump to content is small.
 *
 * Client component because the announcement is translated; the provider lives in the
 * root layout, which is still mounted here.
 */
export default function WorkspaceLoading() {
  const { t } = useI18n();

  return (
    <div className="space-y-7" aria-busy="true" data-testid="workspace-loading">
      <p className="sr-only" role="status">
        {t("loading.page")}
      </p>

      <div className="space-y-2.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-2/3 max-w-md" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-20" />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-64 lg:col-span-2" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
