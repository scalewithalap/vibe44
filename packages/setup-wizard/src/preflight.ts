import { constants, existsSync, accessSync } from "node:fs";
import { join } from "node:path";
import { detectPackageManager } from "./package-manager.js";
import type { PackageManager } from "./types.js";

/**
 * Preflight checks stay local and deterministic. They block only conditions the
 * wizard can prove up front; recoverable setup gaps are emitted as warnings.
 */
export type PreflightStatus = "pass" | "warn" | "fail";

export interface PreflightCheck {
  id: string;
  label: string;
  status: PreflightStatus;
  message: string;
  remediation?: string;
}

export interface PreflightReport {
  ready: boolean;
  packageManager: PackageManager;
  checks: PreflightCheck[];
}

export interface PreflightOptions {
  includeDatabaseChecks?: boolean;
}

/** Run readiness checks before prompting, writing env files, or spawning tools. */
export function runPreflight(
  projectDir: string,
  options: PreflightOptions = {},
): PreflightReport {
  const checks: PreflightCheck[] = [];
  const packageManager = detectPackageManager(projectDir);
  const includeDatabaseChecks = options.includeDatabaseChecks ?? true;

  checks.push(checkProjectDir(projectDir));
  checks.push(checkNodeVersion());
  checks.push(checkEnvConflict(projectDir));
  if (includeDatabaseChecks) checks.push(checkSupabaseConfig(projectDir));

  return {
    ready: checks.every((check) => check.status !== "fail"),
    packageManager,
    checks,
  };
}

/** Ensure the wizard runs from an existing writable project directory. */
function checkProjectDir(projectDir: string): PreflightCheck {
  if (!existsSync(projectDir)) {
    return {
      id: "project-dir",
      label: "Project directory",
      status: "fail",
      message: `Project directory does not exist: ${projectDir}`,
      remediation: "Run the wizard from an existing project root.",
    };
  }

  try {
    accessSync(projectDir, constants.R_OK | constants.W_OK);
    return {
      id: "project-dir",
      label: "Project directory",
      status: "pass",
      message: "Project directory is writable.",
    };
  } catch {
    return {
      id: "project-dir",
      label: "Project directory",
      status: "fail",
      message: `Project directory is not writable: ${projectDir}`,
      remediation: "Check file permissions or run from a writable checkout.",
    };
  }
}

/** Node 20+ is required by the package and generated Next.js app. */
function checkNodeVersion(): PreflightCheck {
  const major = Number.parseInt(process.versions.node.split(".")[0] ?? "0", 10);
  if (major >= 20) {
    return {
      id: "node-version",
      label: "Node.js",
      status: "pass",
      message: `Node ${process.versions.node} is supported.`,
    };
  }

  return {
    id: "node-version",
    label: "Node.js",
    status: "fail",
    message: `Node ${process.versions.node} is not supported.`,
    remediation: "Install Node.js 20 or newer.",
  };
}

/** Surface `.env.local` conflicts before any write operation is planned. */
function checkEnvConflict(projectDir: string): PreflightCheck {
  if (existsSync(join(projectDir, ".env.local"))) {
    return {
      id: "env-conflict",
      label: ".env.local",
      status: "warn",
      message: ".env.local already exists; the wizard will ask how to merge or back it up.",
    };
  }

  return {
    id: "env-conflict",
    label: ".env.local",
    status: "pass",
    message: "No existing .env.local conflict.",
  };
}

/** Warn when database push may require `supabase init` or `supabase link`. */
function checkSupabaseConfig(projectDir: string): PreflightCheck {
  if (existsSync(join(projectDir, "supabase", "config.toml"))) {
    return {
      id: "supabase-config",
      label: "Supabase config",
      status: "pass",
      message: "Supabase config is present.",
    };
  }

  return {
    id: "supabase-config",
    label: "Supabase config",
    status: "warn",
    message: "No supabase/config.toml found; database push may require supabase init/link first.",
    remediation: "Run supabase init and supabase link before pushing remote migrations.",
  };
}
