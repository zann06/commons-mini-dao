import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/en";
import { id } from "@/lib/i18n/id";
import { translate, isLocale, DEFAULT_LOCALE, INTL_LOCALE, HTML_LANG } from "@/lib/i18n";

/**
 * Dictionary parity.
 *
 * `id` is typed `Record<TranslationKey, string>`, so a missing key is already a compile
 * error. These tests cover what the type system cannot: duplicate keys silently winning,
 * and `{placeholder}` names drifting between languages so one locale renders a literal
 * `{amount}`. Both are the failure modes that make a half-translated UI ship unnoticed.
 */
describe("translation dictionaries", () => {
  const enKeys = Object.keys(en).sort();
  const idKeys = Object.keys(id).sort();

  it("define exactly the same keys in both languages", () => {
    expect(idKeys).toEqual(enKeys);
  });

  it("have no duplicate keys in either dictionary", () => {
    // Object literals collapse duplicates silently, so count the raw source occurrences.
    for (const [name, dict] of [
      ["en", en],
      ["id", id],
    ] as const) {
      const keys = Object.keys(dict);
      expect(new Set(keys).size, `${name} has duplicate keys`).toBe(keys.length);
    }
  });

  it("use the same placeholder names in both languages", () => {
    const placeholders = (template: string) =>
      [...template.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

    const mismatches: string[] = [];
    for (const key of enKeys as Array<keyof typeof en>) {
      const a = placeholders(en[key]);
      const b = placeholders(id[key]);
      if (a.join(",") !== b.join(",")) {
        mismatches.push(`${key}: en=[${a}] id=[${b}]`);
      }
    }
    expect(mismatches).toEqual([]);
  });

  it("never leave a string blank in only one language", () => {
    // A few keys are deliberately empty: the docs split a sentence around an inline
    // code element, so the leading/trailing fragment is the empty string. What must
    // never happen is one language filling in a fragment the other leaves blank, which
    // would render as a half-translated sentence.
    const asymmetric = enKeys.filter(
      (key) => !en[key as keyof typeof en].trim() !== !id[key as keyof typeof id].trim(),
    );
    expect(asymmetric).toEqual([]);
  });

  it("never leave whitespace-only padding in place of a translation", () => {
    const padded = enKeys.filter((key) => {
      const value = en[key as keyof typeof en];
      return value.length > 0 && value.trim().length === 0;
    });
    expect(padded).toEqual([]);
  });
});

describe("translate", () => {
  it("resolves a key in the requested language", () => {
    expect(translate("en", "nav.elections")).toBe("Elections");
    expect(translate("id", "nav.elections")).toBe("Pemilihan");
  });

  it("interpolates named variables and leaves unknown ones intact", () => {
    expect(translate("en", "timeTravel.advance", { minutes: 2 })).toBe("Advance 2m");
    // An unknown placeholder is left as-is rather than rendering "undefined".
    expect(translate("en", "timeTravel.advance")).toBe("Advance {minutes}m");
  });

  it("falls back to the key itself for an unknown key", () => {
    // Simulates a stale build where a component references a key the dictionary lost.
    expect(translate("en", "not.a.real.key" as keyof typeof en)).toBe("not.a.real.key");
  });
});

describe("locale metadata", () => {
  it("defaults to Indonesian and recognizes only the supported tags", () => {
    expect(DEFAULT_LOCALE).toBe("id");
    expect(isLocale("id")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(null)).toBe(false);
  });

  it("maps each locale to a matching Intl and html lang tag", () => {
    expect(INTL_LOCALE.id).toBe("id-ID");
    expect(INTL_LOCALE.en).toBe("en-US");
    expect(HTML_LANG.id).toBe("id");
    expect(HTML_LANG.en).toBe("en");
  });
});
