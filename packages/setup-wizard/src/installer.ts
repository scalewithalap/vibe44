/**
 * =============================================================================
 * POST-SETUP INSTALLER
 * =============================================================================
 *
 * Handles dependency installation, Supabase CLI installation, database dry-run,
 * database push, and summary output as structured, resumable step results.
 *
 * =============================================================================
 */

import * as p from "@clack/prompts";
import { runCommand as defaultRunCommand, formatElapsed } from "./exec.js";
import { CancelError } from "./errors.js";
import {
  detectPackageManager,
  getAddDevCommand,
  getInstallCommand,
  getRunCommand,
} from "./package-manager.js";
import type { RunResult } from "./exec.js";
import type {
  PackageManager,
  PostSetupOptions,
  SetupAnswers,
  StepResult,
} from "./types.js";
import {
  DB_PUSH_FAIL,
  DB_PUSH_PROMPT,
  DB_PUSH_SUCCESS,
  DB_PUSHING,
  INSTALL_FAIL,
  INSTALL_SUCCESS,
  INSTALLING_DEPS,
  ORGS_PATCH_NOTE,
  SUPABASE_CLI_FAIL,
  SUPABASE_CLI_INSTALLED,
  SUPABASE_CLI_INSTALLING,
  summaryBox,
} from "./messages.js";

export interface InstallerDependencies {
  runCommand?: typeof defaultRunCommand;
  confirmDbPush?: () => Promise<boolean>;
  renderTasks?: boolean;
  renderSummary?: boolean;
}

export async function runNpmInstall(
  projectDir: string,
  packageManager: PackageManager = detectPackageManager(projectDir),
  deps: InstallerDependencies = {},
): Promise<StepResult> {
  const install = getInstallCommand(packageManager);
  const result = await runCommandStep(
    "install",
    INSTALLING_DEPS,
    `${INSTALL_SUCCESS}`,
    `${INSTALL_FAIL}`,
    projectDir,
    install.command,
    install.args,
    1000_000,
    deps,
  );

  return result;
}

export async function runDbPush(
  projectDir: string,
  options: {
    packageManager?: PackageManager;
    assumeYes?: boolean;
    databaseUrl?: string;
  } = {},
  deps: InstallerDependencies = {},
): Promise<StepResult[]> {
  const packageManager =
    options.packageManager ?? detectPackageManager(projectDir);
  const shouldPush =
    (options.assumeYes ?? false) ? true : await confirmDbPush(deps);

  if (!shouldPush) {
    return [
      {
        phase: "db-push",
        status: "skipped",
        message: "Database push skipped.",
      },
    ];
  }

  const installCliCommand = getAddDevCommand(packageManager, "supabase@latest");
  const cliInstall = await runCommandStep(
    "supabase-link",
    SUPABASE_CLI_INSTALLING,
    SUPABASE_CLI_INSTALLED,
    SUPABASE_CLI_FAIL,
    projectDir,
    installCliCommand.command,
    installCliCommand.args,
    120_000,
    deps,
  );

  if (cliInstall.status === "failed") return [cliInstall];

  // Build db push args — use --db-url when available so `supabase link` is not required
  const dbPushDryArgs = ["supabase", "db", "push", "--dry-run"];
  if (options.databaseUrl) dbPushDryArgs.push("--db-url", options.databaseUrl);

  const dryRunCommand = getRunCommand(packageManager, dbPushDryArgs);
  const dryRun = await runCommandStep(
    "db-dry-run",
    "Checking Supabase migrations...",
    "Supabase migration dry-run passed.",
    "Supabase migration dry-run failed.",
    projectDir,
    dryRunCommand.command,
    dryRunCommand.args,
    180_000,
    deps,
  );

  if (dryRun.status === "failed") return [cliInstall, dryRun];

  const dbPushArgs = ["supabase", "db", "push"];
  if (options.databaseUrl) dbPushArgs.push("--db-url", options.databaseUrl);

  const pushCommand = getRunCommand(packageManager, dbPushArgs);
  const push = await runCommandStep(
    "db-push",
    DB_PUSHING,
    DB_PUSH_SUCCESS,
    DB_PUSH_FAIL,
    projectDir,
    pushCommand.command,
    pushCommand.args,
    180_000,
    deps,
  );

  return [cliInstall, dryRun, push];
}

export async function runPostSetup(
  projectDir: string,
  answers: SetupAnswers,
  options: PostSetupOptions,
  deps: InstallerDependencies = {},
): Promise<StepResult[]> {
  const packageManager =
    options.packageManager ?? detectPackageManager(projectDir);
  const results: StepResult[] = [];

  if (!options.skipInstall) {
    const install = await runNpmInstall(projectDir, packageManager, deps);
    results.push(install);

    if (install.status === "failed") {
      maybeRenderSummary(projectDir, answers, options, deps);
      return results;
    }
  } else {
    results.push({
      phase: "install",
      status: "skipped",
      message: "Dependency installation skipped.",
    });
  }

  const hasSupabaseKeys =
    answers.apiKeys["NEXT_PUBLIC_SUPABASE_URL"] &&
    answers.apiKeys["SUPABASE_SECRET_KEY"];
  const databaseUrl = answers.apiKeys["DATABASE_URL"] || undefined;

  if (!options.skipDb && hasSupabaseKeys) {
    results.push(
      ...(await runDbPush(
        projectDir,
        { packageManager, assumeYes: options.assumeYes, databaseUrl },
        deps,
      )),
    );
  } else {
    results.push({
      phase: "db-push",
      status: "skipped",
      message: options.skipDb
        ? "Database push skipped by flag."
        : "Database push skipped because Supabase keys are missing.",
    });
  }

  if (!answers.orgsEnabled) {
    p.log.warn(ORGS_PATCH_NOTE);
  }

  maybeRenderSummary(projectDir, answers, options, deps);
  return results;
}

async function runCommandStep(
  phase: StepResult["phase"],
  startMessage: string,
  successMessage: string,
  failureMessage: string,
  projectDir: string,
  command: string,
  args: string[],
  timeout: number,
  deps: InstallerDependencies,
): Promise<StepResult> {
  const renderTasks = deps.renderTasks ?? !deps.runCommand;
  const spinner = renderTasks ? p.spinner({ indicator: "timer" }) : null;
  spinner?.start(startMessage);

  const runner = deps.runCommand ?? defaultRunCommand;
  const result = await runner(command, args, {
    cwd: projectDir,
    timeout,
  });

  if (result.exitCode !== 0 || result.timedOut) {
    const message = result.timedOut
      ? `${failureMessage} (timed out after ${formatElapsed(result.elapsed)})`
      : failureMessage;
    spinner?.error(message);
    renderCommandError(result, renderTasks);

    return {
      phase,
      status: "failed",
      message,
      elapsed: result.elapsed,
      retryable: true,
      error: summarizeCommandError(result),
      remediation: `Run manually: ${[command, ...args].join(" ")}`,
    };
  }

  const message = `${successMessage} (${formatElapsed(result.elapsed)})`;
  spinner?.stop(message);

  return {
    phase,
    status: "success",
    message,
    elapsed: result.elapsed,
  };
}

async function confirmDbPush(deps: InstallerDependencies): Promise<boolean> {
  if (deps.confirmDbPush) return deps.confirmDbPush();

  const shouldPush = await p.confirm({
    message: DB_PUSH_PROMPT,
    initialValue: true,
  });

  if (p.isCancel(shouldPush)) throw new CancelError();
  return shouldPush;
}

function maybeRenderSummary(
  _projectDir: string,
  answers: SetupAnswers,
  options: PostSetupOptions,
  deps: InstallerDependencies,
): void {
  const renderSummary = deps.renderSummary ?? options.renderSummary ?? true;
  if (!renderSummary) return;

  p.note(
    summaryBox({
      projectName: answers.projectName,
      paymentProvider: answers.paymentProvider,
      aiProvider: answers.aiProvider,
      emailProvider: answers.emailProvider,
      analyticsProvider: answers.analyticsProvider,
      backgroundJobsProvider: answers.backgroundJobsProvider,
      orgsEnabled: answers.orgsEnabled,
      voiceEnabled: answers.voiceEnabled,
      voiceProvider: answers.voiceProvider,
    }),
    "Setup Complete",
  );
}

function renderCommandError(result: RunResult, renderTasks: boolean): void {
  if (!renderTasks) return;

  const lines = result.stderr.trim().split("\n").slice(-5).join("\n");
  if (lines) p.log.error(lines);
}

function summarizeCommandError(result: RunResult): string {
  const stderr = result.stderr.trim();
  if (stderr) return stderr.split("\n").slice(-5).join("\n");
  if (result.timedOut) return "Command timed out.";
  return `Command exited with code ${result.exitCode ?? "unknown"}.`;
}
