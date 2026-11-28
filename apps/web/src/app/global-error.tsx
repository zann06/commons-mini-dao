"use client";

import "./globals.css";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/caveat/600.css";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { ErrorState } from "@/components/errors/error-state";
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  isLocale,
  translate,
  type Locale,
  type TranslationKey,
} from "@/lib/i18n";

/**
 * Last-resort fallback.
 *
 * Reached only when `app/layout.tsx` itself fails, which means the i18n provider and the
 * SVG filter defs are both unavailable. So this file:
 *
 *  - renders its own `<html>` / `<body>`, as the App Router requires;
 *  - imports the stylesheet and fonts directly, because the root layout's imports do not
 *    apply once the root layout is the thing that crashed;
 *  - uses the pure `translate()` helper against a locale read from storage, instead of
 *    `useI18n()`, which would throw without a provider;
 *  - passes plain buttons to `ErrorState`, since the themed `.btn-print` relies on the
 *    same missing filter defs.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored)) setLocale(stored);
    } catch {
      // Storage blocked: the default locale is still correct.
    }
  }, []);

  const t = (key: TranslationKey) => translate(locale, key);

  return (
    <html lang={locale}>
      <body className="bg-background text-text-primary antialiased">
        <div className="flex min-h-screen items-center justify-center px-4 py-16">
          <ErrorState
            hand={t("errorPage.fatalHand")}
            title={t("errorPage.fatalTitle")}
            body={t("errorPage.fatalBody")}
            detail={error.message || null}
            digest={error.digest}
            detailLabel={t("errorPage.detailLabel")}
            digestLabel={t("errorPage.digestLabel")}
            actions={
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-10 items-center gap-2 rounded-sm border-[1.5px] border-ink bg-ink px-4 text-sm font-medium text-background"
              >
                <RotateCcw className="h-4 w-4" aria-hidden />
                {t("errorPage.retry")}
              </button>
            }
            footer={
              // A full document load is intentional: the app shell is what failed, so
              // client-side routing through the router would be unsafe.
              // eslint-disable-next-line @next/next/no-html-link-for-pages
              <a href="/" className="text-primary hover:underline">
                {t("errorPage.home")}
              </a>
            }
          />
        </div>
      </body>
    </html>
  );
}
