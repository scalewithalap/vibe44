import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { PackageManager } from "./types.js";

/**
 * Package-manager helpers keep command construction centralized so post-setup
 * steps can support npm, pnpm, yarn, and bun without shell-specific branching.
 */
interface PackageJson {
  packageManager?: string;
}

/**
 * Prefer the explicit `packageManager` field, then lockfiles, then npm. The
 * result is stable for the entire wizard run and is passed through preflight.
 */
export function detectPackageManager(projectDir: string): PackageManager {
  const packageJsonPath = join(projectDir, "package.json");

  if (existsSync(packageJsonPath)) {
    try {
      const pkg = JSON.parse(readFileSync(packageJsonPath, "utf-8")) as PackageJson;
      const declared = pkg.packageManager?.split("@")[0];
      if (isPackageManager(declared)) return declared;
    } catch {
      // Fall through to lockfile detection.
    }
  }

  if (existsSync(join(projectDir, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(projectDir, "yarn.lock"))) return "yarn";
  if (existsSync(join(projectDir, "bun.lockb")) || existsSync(join(projectDir, "bun.lock"))) {
    return "bun";
  }

  return "npm";
}

export function getInstallCommand(manager: PackageManager): {
  command: string;
  args: string[];
} {
  return { command: manager, args: ["install"] };
}

/** Build the manager-specific dev dependency command without using a shell. */
export function getAddDevCommand(
  manager: PackageManager,
  packageName: string,
): { command: string; args: string[] } {
  switch (manager) {
    case "pnpm":
      return { command: "pnpm", args: ["add", "-D", packageName] };
    case "yarn":
      return { command: "yarn", args: ["add", "--dev", packageName] };
    case "bun":
      return { command: "bun", args: ["add", "--dev", packageName] };
    case "npm":
    default:
      return { command: "npm", args: ["install", "--save-dev", packageName] };
  }
}

/** Build the manager-specific equivalent of `npx <args...>`. */
export function getRunCommand(
  manager: PackageManager,
  args: string[],
): { command: string; args: string[] } {
  switch (manager) {
    case "pnpm":
      return { command: "pnpm", args: ["exec", ...args] };
    case "yarn":
      return { command: "yarn", args };
    case "bun":
      return { command: "bunx", args };
    case "npm":
    default:
      return { command: "npx", args };
  }
}

function isPackageManager(value: string | undefined): value is PackageManager {
  return value === "npm" || value === "pnpm" || value === "yarn" || value === "bun";
}
