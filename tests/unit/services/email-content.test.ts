/**
 * =============================================================================
 * EMAIL CONTENT UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/email/content.ts — interpolate() utility.
 * Pure function with no side effects — ideal for unit testing.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { interpolate } from "@/lib/email/content";

// =============================================================================
// TESTS
// =============================================================================

describe("Email Content — interpolate()", () => {
  // ---------------------------------------------------------------------------
  // Basic replacement
  // ---------------------------------------------------------------------------

  it("should replace a single variable", () => {
    const result = interpolate("Hello {{name}}!", { name: "John" });
    expect(result).toBe("Hello John!");
  });

  it("should replace multiple distinct variables", () => {
    const result = interpolate("Hi {{name}}, your plan is {{plan}}.", {
      name: "Alice",
      plan: "Pro",
    });
    expect(result).toBe("Hi Alice, your plan is Pro.");
  });

  it("should replace the same variable appearing multiple times", () => {
    const result = interpolate("{{name}} said hello. {{name}} is here.", {
      name: "Bob",
    });
    expect(result).toBe("Bob said hello. Bob is here.");
  });

  // ---------------------------------------------------------------------------
  // Numeric values
  // ---------------------------------------------------------------------------

  it("should coerce numeric values to strings", () => {
    const result = interpolate("You have {{count}} credits.", { count: 42 });
    expect(result).toBe("You have 42 credits.");
  });

  it("should handle zero as a valid numeric value", () => {
    const result = interpolate("Credits: {{credits}}", { credits: 0 });
    expect(result).toBe("Credits: 0");
  });

  // ---------------------------------------------------------------------------
  // Missing / undefined variables
  // ---------------------------------------------------------------------------

  it("should preserve the placeholder for missing variables", () => {
    const result = interpolate("Hello {{name}}, your role is {{role}}.", {
      name: "Eve",
    });
    expect(result).toBe("Hello Eve, your role is {{role}}.");
  });

  it("should preserve all placeholders when variables object is empty", () => {
    const result = interpolate("{{greeting}} {{name}}", {});
    expect(result).toBe("{{greeting}} {{name}}");
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("should return the original string when no placeholders exist", () => {
    const result = interpolate("No variables here", { name: "Ignored" });
    expect(result).toBe("No variables here");
  });

  it("should handle empty string template", () => {
    const result = interpolate("", { name: "Test" });
    expect(result).toBe("");
  });

  it("should handle adjacent placeholders without spacing", () => {
    const result = interpolate("{{first}}{{last}}", {
      first: "Jane",
      last: "Doe",
    });
    expect(result).toBe("JaneDoe");
  });

  it("should not replace malformed placeholders (single braces)", () => {
    const result = interpolate("{name} and {{name}}", { name: "Test" });
    expect(result).toBe("{name} and Test");
  });

  it("should not replace placeholders with spaces in the key", () => {
    const result = interpolate("{{full name}}", { "full name": "Test" });
    // \w+ only matches word chars — spaces break the match, so placeholder stays
    expect(result).toBe("{{full name}}");
  });

  it("should handle special regex characters in the value safely", () => {
    const result = interpolate("Price: {{price}}", { price: "$99.00" });
    expect(result).toBe("Price: $99.00");
  });

  it("should handle HTML content in values", () => {
    const result = interpolate("Content: {{html}}", {
      html: "<strong>bold</strong>",
    });
    expect(result).toBe("Content: <strong>bold</strong>");
  });
});
