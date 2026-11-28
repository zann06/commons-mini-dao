"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { en, type TranslationKey } from "./en";
import { id } from "./id";

export type Locale = "id" | "en";

export const LOCALES: Locale[] = ["id", "en"];
export const DEFAULT_LOCALE: Locale = "id";
export const LOCALE_STORAGE_KEY = "commons.locale";

export const DICTIONARIES: Record<Locale, Record<TranslationKey, string>> = { id, en };

/** `Intl` locale tags. Indonesian formatting differs from English for dates and numbers. */
export const INTL_LOCALE: Record<Locale, string> = { id: "id-ID", en: "en-US" };

/** BCP-47 tags for `<html lang>`. */
export const HTML_LANG: Record<Locale, string> = { id: "id", en: "en" };

export type TranslationVars = Record<string, string | number>;

export type Translate = (key: TranslationKey, vars?: TranslationVars) => string;

function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name];
    return value === undefined ? match : String(value);
  });
}

/**
 * Resolve a key against a locale.
 *
 * Missing keys fall back to English and then to the key itself, so a partially
 * translated dictionary degrades to readable text instead of blanks. The type system
 * already prevents that for the bundled dictionaries; this guard exists for the
 * runtime case where a stale `localStorage` value or a future dictionary drifts.
 */
export function translate(locale: Locale, key: TranslationKey, vars?: TranslationVars): string {
  const template = DICTIONARIES[locale]?.[key] ?? en[key] ?? key;
  return interpolate(template, vars);
}

export function isLocale(value: unknown): value is Locale {
  return value === "id" || value === "en";
}

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: Translate;
  intlLocale: string;
  /** False until the stored locale has been read, so the UI can avoid a flash. */
  ready: boolean;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: ReactNode;
  /**
   * Locale used for the first render. Production always wants the default (Indonesian);
   * tests pin this to `en` so they can assert the English copy.
   */
  initialLocale?: Locale;
}) {
  // The server and the first client render must agree, otherwise React reports a
  // hydration mismatch. Start from the default and adopt the stored value in an effect.
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored)) setLocaleState(stored);
    } catch {
      // Private mode or a blocked storage API: keep the default locale.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Persisting is a convenience, not a requirement.
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "id" ? "en" : "id");
  }, [locale, setLocale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t: (key, vars) => translate(locale, key, vars),
      intlLocale: INTL_LOCALE[locale],
      ready,
    }),
    [locale, ready, setLocale, toggleLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used inside I18nProvider");
  return context;
}

/** Convenience hook for components that only need `t`. */
export function useTranslate(): Translate {
  return useI18n().t;
}

export type { TranslationKey };
