/**
 * =============================================================================
 * POST-SETUP INSTALLER
 * =============================================================================
 *
 * Handles dependency installation, database schema push (via psql), and
 * summary output as structured, resumable step results.
 *
 * =============================================================================
 */

import * as p from "@clack/prompts";
import { runCommand as defaultRunCommand, formatElapsed } from "./exec.js";
import { detectPackageManager, getInstallCommand } from "./package-manager.js";
import type { RunResult } from "./exec.js";
import type {
  PackageManager,
  PostSetupOptions,
  SetupAnswers,
  StepResult,
} from "./types.js";
import {
  INSTALL_FAIL,
  INSTALL_SUCCESS,
  INSTALLING_DEPS,
  ORGS_PATCH_NOTE,
  summaryBox,
} from "./messages.js";

export interface InstallerDependencies {
  runCommand?: typeof defaultRunCommand;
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
