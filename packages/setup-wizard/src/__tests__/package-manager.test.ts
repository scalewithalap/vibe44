import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { detectPackageManager, getInstallCommand, getRunCommand } from "../package-manager.js";

// Locks manager detection precedence and shell-free command mapping.
let testDir: string;

describe("package manager detection", () => {
  beforeEach(() => {
    testDir = mkdtempSync(join(tmpdir(), "setup-wizard-pm-"));
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  it("prefers packageManager metadata over lockfiles", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ packageManager: "pnpm@10.0.0" }),
    );
    writeFileSync(join(testDir, "package-lock.json"), "{}");

    expect(detectPackageManager(testDir)).toBe("pnpm");
  });

  it("falls back to lockfiles and then npm", () => {
    writeFileSync(join(testDir, "yarn.lock"), "");
    expect(detectPackageManager(testDir)).toBe("yarn");

    rmSync(join(testDir, "yarn.lock"));
    expect(detectPackageManager(testDir)).toBe("npm");
  });

  it("builds package-manager-specific install and exec commands", () => {
    expect(getInstallCommand("npm")).toEqual({ command: "npm", args: ["install"] });
    expect(getInstallCommand("pnpm")).toEqual({ command: "pnpm", args: ["install"] });
    expect(getRunCommand("yarn", ["supabase", "db", "push"])).toEqual({
      command: "yarn",
      args: ["supabase", "db", "push"],
    });
  });
});
