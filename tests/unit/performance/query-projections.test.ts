import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * These tests lock down performance-sensitive source invariants that are easy
 * to regress during route/action edits: explicit projections, bounded list
 * reads, fixed image sizing, and stable production Next.js config.
 */
const root = process.cwd();

function read(path: string): string {
  return readFileSync(join(root, path), "utf8");
}

describe("performance query projections", () => {
  it.each([
    "lib/webhooks/logs.ts",
    "lib/qstash/handlers/trial-expiring.ts",
    "lib/qstash/handlers/subscription-reminder.ts",
    "lib/trigger/handlers/trial-expiring.ts",
    "lib/trigger/handlers/subscription-reminder.ts",
    "app/actions/dashboard.ts",
  ])("%s avoids bare Drizzle select calls", (path) => {
    expect(read(path)).not.toMatch(/\.select\(\)/);
  });

  it("webhook log list queries clamp admin-controlled limits", () => {
    const source = read("lib/webhooks/logs.ts");

    expect(source).toContain("clampWebhookLogLimit");
    expect(source).toContain("Math.min(");
    expect(source).toContain("100");
  });
});

describe("fixed image layout stability", () => {
  it.each([
    "components/dashboard/settings/mfa-settings.tsx",
    "app/(protected)/onboarding/page.tsx",
  ])("%s uses explicit auto sizing on fixed next/image assets", (path) => {
    const source = read(path);

    expect(source).toContain('style={{ width: "auto", height: "auto" }}');
  });
});

describe("stable Next.js configuration", () => {
  it("does not enable experimental Next.js options for production performance work", () => {
    expect(read("next.config.ts")).not.toContain("experimental:");
  });
});
