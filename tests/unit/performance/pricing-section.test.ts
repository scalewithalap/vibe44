import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Pricing billing reads are intentionally validated as source contracts because
 * the component depends on browser Supabase clients that are expensive to mount
 * in the default Node Vitest environment.
 */
const root = process.cwd();

function read(path: string): string {
  return readFileSync(join(root, path), "utf8");
}

describe("pricing section performance", () => {
  it("resolves authenticated billing context in parallel before committing state", () => {
    const source = read("components/marketing/common/pricing-section.tsx");

    expect(source).toContain("Promise.all([");
    expect(source).toContain("profileResult");
    expect(source).toContain("lifetimePurchaseResult");
    expect(source).toContain("subscriptionResult");
    expect(source).toContain("setBillingContext({");
    expect(source.indexOf("Promise.all([")).toBeLessThan(
      source.indexOf("setBillingContext({"),
    );
  });
});
