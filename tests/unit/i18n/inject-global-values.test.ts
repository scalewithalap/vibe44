/**
 * =============================================================================
 * i18n GLOBAL VALUES INJECTION TESTS
 * =============================================================================
 *
 * Unit tests for `injectGlobalValues` utility.
 *
 * PURPOSE:
 * Replaces global app configuration placeholders (e.g. `{company}`, `{app_name}`)
 * across flat and deeply nested translation dictionaries before messages are
 * passed to next-intl, ensuring consistent dynamic branding without hardcoding.
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { injectGlobalValues } from "@/lib/i18n/inject-global-values";

describe("injectGlobalValues", () => {
  // Test global branding values to interpolate
  const values = { company: "Scale with Alap", app_name: "Vibe44" };

  it("replaces placeholders in flat string values", () => {
    const messages = {
      greeting: "Welcome to {company}!",
      subtitle: "Powered by {app_name}",
    };
    const result = injectGlobalValues(messages, values);
    expect(result).toEqual({
      greeting: "Welcome to Scale with Alap!",
      subtitle: "Powered by Vibe44",
    });
  });

  it("recursively processes nested objects", () => {
    const messages = {
      nav: {
        footer: {
          copyright: "© 2026 {company}. All rights reserved.",
        },
      },
    };
    const result = injectGlobalValues(messages, values);
    expect(result).toEqual({
      nav: {
        footer: {
          copyright: "© 2026 Scale with Alap. All rights reserved.",
        },
      },
    });
  });

  it("handles strings with multiple placeholders", () => {
    const messages = {
      mixed: "{company} builds {app_name} for you",
    };
    const result = injectGlobalValues(messages, values);
    expect(result).toEqual({
      mixed: "Scale with Alap builds Vibe44 for you",
    });
  });

  it("handles multiple occurrences of the same placeholder", () => {
    const messages = {
      repeated: "{company} loves {company}",
    };
    const result = injectGlobalValues(messages, values);
    expect(result).toEqual({
      repeated: "Scale with Alap loves Scale with Alap",
    });
  });

  it("leaves strings without placeholders untouched", () => {
    const messages = {
      plain: "No placeholders here",
      nested: { also: "Nothing to replace" },
    };
    const result = injectGlobalValues(messages, values);
    expect(result).toEqual(messages);
  });

  it("returns messages unchanged when values is empty", () => {
    const messages = { greeting: "Hello {company}" };
    const result = injectGlobalValues(messages, {});
    expect(result).toEqual({ greeting: "Hello {company}" });
  });

  it("handles empty messages object", () => {
    const result = injectGlobalValues({}, values);
    expect(result).toEqual({});
  });

  it("preserves ICU parameters that are not in the values map", () => {
    const messages = {
      withParam: "Hello {name}, welcome to {company}",
    };
    const result = injectGlobalValues(messages, values);
    expect(result).toEqual({
      withParam: "Hello {name}, welcome to Scale with Alap",
    });
  });
});
