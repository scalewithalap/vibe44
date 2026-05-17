/**
 * =============================================================================
 * ENV PARSER & MERGE ENGINE TESTS
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { parseEnvString, mergeEnvContent } from "../env-parser.js";

describe("parseEnvString", () => {
  it("parses simple key=value pairs", () => {
    const result = parseEnvString("FOO=bar\nBAZ=qux");
    expect(result).toEqual({ FOO: "bar", BAZ: "qux" });
  });

  it("skips comments and blank lines", () => {
    const result = parseEnvString("# comment\n\nFOO=bar\n# another\nBAZ=qux");
    expect(result).toEqual({ FOO: "bar", BAZ: "qux" });
  });

  it("handles empty values", () => {
    const result = parseEnvString("FOO=\nBAR=");
    expect(result).toEqual({ FOO: "", BAR: "" });
  });

  it("handles values with equals signs", () => {
    const result = parseEnvString("URL=https://example.com?a=1&b=2");
    expect(result).toEqual({ URL: "https://example.com?a=1&b=2" });
  });

  it("strips surrounding double quotes", () => {
    const result = parseEnvString('FOO="hello world"');
    expect(result).toEqual({ FOO: "hello world" });
  });

  it("strips surrounding single quotes", () => {
    const result = parseEnvString("FOO='hello world'");
    expect(result).toEqual({ FOO: "hello world" });
  });

  it("ignores lines without equals sign", () => {
    const result = parseEnvString("INVALID_LINE\nFOO=bar");
    expect(result).toEqual({ FOO: "bar" });
  });

  it("returns empty record for empty input", () => {
    expect(parseEnvString("")).toEqual({});
    expect(parseEnvString("   \n  \n  ")).toEqual({});
  });
});

describe("mergeEnvContent", () => {
  it("appends new keys not in existing", () => {
    const existing = "FOO=existing_value";
    const newContent = "FOO=new_value\nBAR=brand_new";
    const result = mergeEnvContent(existing, newContent);

    expect(result.added).toEqual(["BAR"]);
    expect(result.preserved).toEqual(["FOO"]);
    expect(result.content).toContain("FOO=existing_value");
    expect(result.content).toContain('BAR="brand_new"');
  });

  it("preserves existing non-empty values", () => {
    const existing = "STRIPE_SECRET_KEY=sk_live_real_secret";
    const newContent = "STRIPE_SECRET_KEY=sk_test_new";
    const result = mergeEnvContent(existing, newContent);

    expect(result.preserved).toContain("STRIPE_SECRET_KEY");
    expect(result.content).toContain("sk_live_real_secret");
    expect(result.content).not.toContain("sk_test_new");
  });

  it("updates empty existing keys with new values", () => {
    const existing = "DATABASE_URL=";
    const newContent = "DATABASE_URL=postgresql://localhost:5432/db";
    const result = mergeEnvContent(existing, newContent);

    expect(result.updated).toContain("DATABASE_URL");
    expect(result.content).toContain('DATABASE_URL="postgresql://localhost:5432/db"');
  });

  it("handles complex merge scenario", () => {
    const existing = [
      "# Application",
      "APP_URL=http://localhost:3000",
      "STRIPE_SECRET_KEY=sk_live_configured",
      "DATABASE_URL=",
      "RESEND_API_KEY=re_configured",
    ].join("\n");

    const newContent = [
      "APP_URL=http://localhost:3000",
      "STRIPE_SECRET_KEY=sk_test_wizard",
      "DATABASE_URL=postgresql://new",
      "RESEND_API_KEY=re_wizard",
      "NEW_KEY=new_value",
    ].join("\n");

    const result = mergeEnvContent(existing, newContent);

    expect(result.preserved).toContain("STRIPE_SECRET_KEY");
    expect(result.preserved).toContain("RESEND_API_KEY");
    expect(result.updated).toContain("DATABASE_URL");
    expect(result.added).toContain("NEW_KEY");
    expect(result.content).toContain("sk_live_configured");
    expect(result.content).toContain("re_configured");
    expect(result.content).toContain('DATABASE_URL="postgresql://new"');
    expect(result.content).toContain('NEW_KEY="new_value"');
  });
});
