import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runPreflight } from "../preflight.js";

// Locks local readiness checks that run before prompts, writes, or installs.
let testDir: string;

describe("preflight checks", () => {
  beforeEach(() => {
    testDir = mkdtempSync(join(tmpdir(), "setup-wizard-preflight-"));
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  it("detects package manager, env conflicts, and supabase project files", () => {
    writeFileSync(join(testDir, "package-lock.json"), "{}");
    writeFileSync(join(testDir, ".env.local"), "EXISTING=true");
    mkdirSync(join(testDir, "supabase"), { recursive: true });
    writeFileSync(join(testDir, "supabase", "schema.sql"), "CREATE TABLE IF NOT EXISTS test (id int);\n");

    const report = runPreflight(testDir);

    expect(report.packageManager).toBe("npm");
    expect(report.checks.find((check) => check.id === "env-conflict")?.status).toBe("warn");
    expect(report.checks.find((check) => check.id === "supabase-schema")?.status).toBe("pass");
  });

  it("marks a non-writable project path as a blocking failure", () => {
    const report = runPreflight(join(testDir, "missing"));

    expect(report.ready).toBe(false);
    expect(report.checks.find((check) => check.id === "project-dir")?.status).toBe("fail");
  });

  it("omits Supabase config checks when database work is disabled", () => {
    const report = runPreflight(testDir, { includeDatabaseChecks: false });

    expect(report.checks.some((check) => check.id === "supabase-schema")).toBe(false);
    expect(report.ready).toBe(true);
  });
});
