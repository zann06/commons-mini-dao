import { expect, type Page } from "@playwright/test";

/**
 * The app defaults to Indonesian. The lifecycle specs assert English copy, so they pin
 * the stored locale before the first script runs. This also exercises the persistence
 * path: `I18nProvider` reads `commons.locale` on mount.
 */
export const LOCALE_STORAGE_KEY = "commons.locale";

/**
 * Seeds the stored locale exactly once per browser context.
 *
 * `addInitScript` runs again on every navigation, including `page.reload()`. Writing
 * unconditionally would therefore undo any language change the test made through the
 * UI and silently invalidate "the choice persists" assertions. A sessionStorage marker
 * makes the seed one-shot: it is written on the first document only, and survives
 * reloads of that same tab.
 */
async function seedLocaleOnce(page: Page, locale: "en" | "id") {
  await page.addInitScript(
    ({ key, value, marker }) => {
      try {
        if (window.sessionStorage.getItem(marker)) return;
        window.localStorage.setItem(key, value);
        window.sessionStorage.setItem(marker, "1");
      } catch {
        // Storage can be unavailable on about:blank or in private mode; the app falls
        // back to its default locale, which is what an unsupported browser would see.
      }
    },
    { key: LOCALE_STORAGE_KEY, value: locale, marker: `${LOCALE_STORAGE_KEY}.seeded` },
  );
}

export async function useEnglish(page: Page) {
  await seedLocaleOnce(page, "en");
}

export async function useIndonesian(page: Page) {
  await seedLocaleOnce(page, "id");
}

/**
 * Connects one of the deterministic Anvil demo signers through the header dialog.
 *
 * Shared by both lifecycle specs: the wallet dialog is the only supported way to get a
 * signer in a headless browser, since the injected-wallet flow needs a real extension.
 */
export async function connectDemoAccount(page: Page, key: "alice" | "bob" | "charlie") {
  await page.locator("header").getByTestId("wallet-button").click();
  const dialog = page.getByTestId("wallet-dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByTestId(`demo-account-${key}`).click();
  await expect(dialog).toBeHidden();
}
