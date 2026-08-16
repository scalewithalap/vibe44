/**
 * =============================================================================
 * AFFILIATE UI CONTRACT TESTS
 * =============================================================================
 *
 * Source-level contracts for affiliate UI flows that are not covered by a DOM
 * test harness in this repository.
 *
 * =============================================================================
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

function read(path: string) {
  return readFileSync(join(root, path), "utf8");
}

describe("affiliate UI source contracts", () => {
  it("submits affiliate applications through the server action", () => {
    const source = read("components/dashboard/affiliate/application-card.tsx");

    expect(source).toContain("applyForAffiliate");
    expect(source).toContain("payoutMethod");
    expect(source).toContain("payoutEmail");
    expect(source).not.toContain("setTimeout");
  });

  it("generates referral links through the tracking endpoint", () => {
    const source = read("app/actions/affiliate.ts");

    expect(source).toContain("/api/affiliate/track");
    expect(source).toContain('link.searchParams.set("redirect", "/")');
  });

  it("centralizes the affiliate payout threshold in app config", () => {
    const configSource = read("lib/config/app.ts");
    const actionSource = read("app/actions/affiliate.ts");

    expect(configSource).toContain("minimumPayoutThresholdInCents");
    expect(actionSource).toContain("config.affiliate.minimumPayoutThresholdInCents");
    expect(actionSource).not.toContain("< 5000");
    expect(actionSource).not.toContain("gte(affiliates.pendingEarnings, 5000)");
  });
});
