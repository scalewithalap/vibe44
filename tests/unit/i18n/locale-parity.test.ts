/**
 * =============================================================================
 * i18n LOCALE KEY PARITY TESTS
 * =============================================================================
 *
 * Automated regression test to guarantee 100% translation key parity across all
 * supported frontend locales: English (en), Spanish (es), and French (fr).
 *
 * WHY THIS IS CRITICAL:
 * Missing translation keys in secondary locales cause next-intl fallback errors
 * or missing UI strings in production. This test traverses nested translation
 * objects and ensures every key in English exists in Spanish and French, and
 * that no stale/extraneous keys exist in any language catalog.
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import en from "@/locales/frontend/en";
import es from "@/locales/frontend/es";
import fr from "@/locales/frontend/fr";

/**
 * Recursively extracts all flattened dot-notation key paths from a translation object.
 * Example: `{ auth: { login: { title: "Login" } } }` -> `["auth.login.title"]`
 *
 * @param obj - The translation messages object
 * @param prefix - Accumulated key prefix during recursion
 * @returns Array of fully qualified dot-notated key strings
 */
function getDeepKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  let keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      keys = keys.concat(getDeepKeys(value as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

describe("i18n Locale Key Parity", () => {
  // Precompute flattened key sets for O(1) set membership lookups
  const enKeys = new Set(getDeepKeys(en as unknown as Record<string, unknown>));
  const esKeys = new Set(getDeepKeys(es as unknown as Record<string, unknown>));
  const frKeys = new Set(getDeepKeys(fr as unknown as Record<string, unknown>));

  it("should have all English keys present in Spanish", () => {
    const missingInEs = [...enKeys].filter((key) => !esKeys.has(key));
    expect(missingInEs).toEqual([]);
  });

  it("should have all English keys present in French", () => {
    const missingInFr = [...enKeys].filter((key) => !frKeys.has(key));
    expect(missingInFr).toEqual([]);
  });

  it("should not have extraneous keys in Spanish not in English", () => {
    const extraInEs = [...esKeys].filter((key) => !enKeys.has(key));
    expect(extraInEs).toEqual([]);
  });

  it("should not have extraneous keys in French not in English", () => {
    const extraInFr = [...frKeys].filter((key) => !enKeys.has(key));
    expect(extraInFr).toEqual([]);
  });
});
