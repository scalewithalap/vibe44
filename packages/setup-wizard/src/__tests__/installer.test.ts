import { describe, expect, it } from "vitest";
import { runPostSetup } from "../installer.js";
import type { RunResult } from "../exec.js";
import type { SetupAnswers } from "../types.js";

// Locks structured post-setup results and database mutation gating.
function answers(apiKeys: Record<string, string> = {}): SetupAnswers {
  return {
    projectName: "demo",
    displayName: "Demo",
    supportEmail: "support@example.com",
    paymentProvider: "stripe",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: true,
    voiceEnabled: false,
    voiceProvider: "elevenlabs",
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

  it("runs supabase dry-run before push and reports both steps", async () => {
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
      "npx supabase db push --dry-run",
      "npx supabase db push",
    ]);
    expect(results.map((result) => result.phase)).toContain("db-dry-run");
    expect(results.map((result) => result.phase)).toContain("db-push");
  });
});
