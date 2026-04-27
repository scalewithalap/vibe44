/**
 * =============================================================================
 * POST-SETUP INSTALLER (ASYNC)
 * =============================================================================
 *
 * Handles npm install, optional Supabase schema push, and summary output.
 * Uses async spawn (no execSync) for non-blocking execution with streaming
 * output, error capture, and elapsed time reporting.
 *
 * =============================================================================
 */

import * as p from "@clack/prompts";
import { runCommand, formatElapsed } from "./exec.js";
import { CancelError } from "./errors.js";
import type { SetupAnswers, PostSetupOptions } from "./types.js";
import {
  INSTALLING_DEPS,
  INSTALL_SUCCESS,
  INSTALL_FAIL,
  SUPABASE_CLI_INSTALLING,
  SUPABASE_CLI_INSTALLED,
  SUPABASE_CLI_FAIL,
  DB_PUSH_PROMPT,
  DB_PUSHING,
  DB_PUSH_SUCCESS,
  DB_PUSH_FAIL,
  ORGS_PATCH_NOTE,
  summaryBox,
} from "./messages.js";

// =============================================================================
// NPM INSTALL (ASYNC)
// =============================================================================

export async function runNpmInstall(projectDir: string): Promise<boolean> {
  const s = p.spinner();
  s.start(INSTALLING_DEPS);
  const result = await runCommand("npm", ["install"], {
    cwd: projectDir,
    timeout: 300_000, // 5 minutes
  });

  if (result.timedOut) {
    s.stop(`${INSTALL_FAIL} (timed out after ${formatElapsed(result.elapsed)})`);
    return false;
  }

  if (result.exitCode !== 0) {
    s.stop(INSTALL_FAIL);
    // Show last few lines of error output for diagnosis
    const errorLines = result.stderr.trim().split("\n").slice(-5).join("\n");
    if (errorLines) {
      p.log.error(errorLines);
    }
    return false;
  }

  s.stop(`${INSTALL_SUCCESS} (${formatElapsed(result.elapsed)})`);
  return true;
}

// =============================================================================
// SUPABASE DB PUSH (ASYNC)
// =============================================================================

export async function runDbPush(projectDir: string): Promise<boolean> {
  const shouldPush = await p.confirm({
    message: DB_PUSH_PROMPT,
    initialValue: true,
  });

  if (p.isCancel(shouldPush)) {
    throw new CancelError();
  }

  if (!shouldPush) {
    return false;
  }

  // Install Supabase CLI as a devDependency
  const installSpinner = p.spinner();
  installSpinner.start(SUPABASE_CLI_INSTALLING);

  const installResult = await runCommand(
    "npm",
    ["install", "--save-dev", "supabase@latest"],
    { cwd: projectDir, timeout: 120_000 },
  );

  if (installResult.exitCode !== 0 || installResult.timedOut) {
    installSpinner.stop(SUPABASE_CLI_FAIL);
    const errorLines = installResult.stderr.trim().split("\n").slice(-3).join("\n");
    if (errorLines) {
      p.log.error(errorLines);
    }
    return false;
  }

  installSpinner.stop(`${SUPABASE_CLI_INSTALLED} (${formatElapsed(installResult.elapsed)})`);

  // Push schema
  const s = p.spinner();
  s.start(DB_PUSHING);

  const pushResult = await runCommand("npx", ["supabase", "db", "push"], {
    cwd: projectDir,
    timeout: 180_000, // 3 minutes
  });

  if (pushResult.exitCode !== 0 || pushResult.timedOut) {
    s.stop(DB_PUSH_FAIL);
    const errorLines = pushResult.stderr.trim().split("\n").slice(-5).join("\n");
    if (errorLines) {
      p.log.error(errorLines);
    }
    return false;
  }

  s.stop(`${DB_PUSH_SUCCESS} (${formatElapsed(pushResult.elapsed)})`);
  return true;
}

// =============================================================================
// FULL POST-SETUP ORCHESTRATOR
// =============================================================================

export async function runPostSetup(
  projectDir: string,
  answers: SetupAnswers,
  options: PostSetupOptions,
): Promise<void> {
  // Step 1: npm install
  if (!options.skipInstall) {
    await runNpmInstall(projectDir);
  }

  // Step 2: Supabase schema push (only if keys are provided)
  const hasSupabaseKeys =
    answers.apiKeys["NEXT_PUBLIC_SUPABASE_URL"] &&
    answers.apiKeys["SUPABASE_SECRET_KEY"];

  if (!options.skipDb && hasSupabaseKeys) {
    await runDbPush(projectDir);
  }

  // Step 2.5: Org patch note
  if (!answers.orgsEnabled) {
    p.log.warn(ORGS_PATCH_NOTE);
  }

  // Step 3: Summary
  const summary = summaryBox({
    projectName: answers.projectName,
    paymentProvider: answers.paymentProvider,
    aiProvider: answers.aiProvider,
    emailProvider: answers.emailProvider,
    orgsEnabled: answers.orgsEnabled,
    voiceEnabled: answers.voiceEnabled,
  });

  p.note(summary, "Setup Complete");
}
