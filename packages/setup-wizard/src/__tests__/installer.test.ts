import { describe, expect, it } from "vitest";
import { runPostSetup } from "../installer.js";
import type { RunResult } from "../exec.js";
import type { SetupAnswers } from "../types.js";

// Locks structured post-setup results and database mutation gating.
function answers(apiKeys: Record<string, string> = {}): SetupAnswers {
  return {
    projectName: "demo",
    displayName: "Demo",
    paymentProvider: "stripe",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: true,
    voiceEnabled: false,
    voiceProvider: "elevenlabs",
    analyticsProvider: "mixpanel",
    backgroundJobsProvider: "qstash",
    sentryEnabled: false,
    mockDataEnabled: false,
    digitalProductsEnabled: false,
    apiKeys,
  };
}

function commandResult(partial: Partial<RunResult> = {}): RunResult {
  return {
    exitCode: 0,
    stdout: "",
    stderr: "",
    timedOut: false,
    elapsed: 12,
    errorKind: null,
    outputTruncated: false,
    ...partial,
  };
}

describe("post-setup installer", () => {
  it("returns degraded results and skips database work when dependency install fails", async () => {
    const calls: string[] = [];

    const results = await runPostSetup(
      "C:/repo/app",
      answers({
        NEXT_PUBLIC_SUPABASE_URL: "https://demo.supabase.co",
        SUPABASE_SECRET_KEY: "sb_secret_demo",
      }),
      { skipInstall: false, skipDb: false, assumeYes: true, renderSummary: false },
      {
        runCommand: async (command, args) => {
          calls.push([command, ...args].join(" "));
          return commandResult({ exitCode: 1, stderr: "install failed" });
        },
      },
    );

    expect(results.some((result) => result.phase === "install" && result.status === "failed")).toBe(true);
    expect(results.some((result) => result.phase === "db-push")).toBe(false);
    expect(calls).toEqual(["npm install"]);
  });

  it("runs supabase db query -f schema.sql to push schema", async () => {
    const calls: string[] = [];

    const results = await runPostSetup(
      "C:/repo/app",
      answers({
        NEXT_PUBLIC_SUPABASE_URL: "https://demo.supabase.co",
        SUPABASE_SECRET_KEY: "sb_secret_demo",
      }),
      { skipInstall: true, skipDb: false, assumeYes: true, renderSummary: false },
      {
        runCommand: async (command, args) => {
          calls.push([command, ...args].join(" "));
          return commandResult();
        },
      },
    );

    expect(calls).toEqual([
      "npm install --save-dev supabase@latest",
      "npx supabase db query -f supabase/schema.sql",
    ]);
    expect(results.map((result) => result.phase)).toContain("db-push");
  });

  it("passes --db-url when DATABASE_URL is provided", async () => {
    const calls: string[] = [];
    const dbUrl = "postgresql://user:pass@host:5432/db";

    const results = await runPostSetup(
      "C:/repo/app",
      answers({
        NEXT_PUBLIC_SUPABASE_URL: "https://demo.supabase.co",
        SUPABASE_SECRET_KEY: "sb_secret_demo",
        DATABASE_URL: dbUrl,
      }),
      { skipInstall: true, skipDb: false, assumeYes: true, renderSummary: false },
      {
        runCommand: async (command, args) => {
          calls.push([command, ...args].join(" "));
          return commandResult();
        },
      },
    );

    expect(calls).toEqual([
      "npm install --save-dev supabase@latest",
      `npx supabase db query -f supabase/schema.sql --db-url ${dbUrl}`,
    ]);
    expect(results.map((result) => result.phase)).toContain("db-push");
  });
});
