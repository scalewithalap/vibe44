/**
 * =============================================================================
 * POST-SETUP INSTALLER
 * =============================================================================
 *
 * Handles npm install, optional Supabase schema push, and summary output.
 * Uses @clack/prompts spinners for visual feedback.
 *
 * =============================================================================
 */

import * as p from "@clack/prompts";
import { execSync } from "node:child_process";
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
import type { SetupAnswers } from "./prompts.js";

// =============================================================================
// NPM INSTALL
// =============================================================================

export function runNpmInstall(projectDir: string): boolean {
  const s = p.spinner();
  s.start(INSTALLING_DEPS);
  try {
    execSync("npm install", {
      cwd: projectDir,
      stdio: "pipe",
      timeout: 300_000, // 5 minutes
    });
    s.stop(INSTALL_SUCCESS);
    return true;
  } catch {
    s.stop(INSTALL_FAIL);
    return false;
  }
}

// =============================================================================
// SUPABASE DB PUSH
// =============================================================================

export async function runDbPush(projectDir: string): Promise<boolean> {
  const shouldPush = await p.confirm({
    message: DB_PUSH_PROMPT,
    initialValue: true,
  });

  if (p.isCancel(shouldPush) || !shouldPush) {
    return false;
  }

  // Install Supabase CLI as a devDependency
  const installSpinner = p.spinner();
  installSpinner.start(SUPABASE_CLI_INSTALLING);
  try {
    execSync("npm install --save-dev supabase@latest", {
      cwd: projectDir,
      stdio: "pipe",
      timeout: 120_000, // 2 minutes
    });
    installSpinner.stop(SUPABASE_CLI_INSTALLED);
  } catch {
    installSpinner.stop(SUPABASE_CLI_FAIL);
    return false;
  }

  // Push schema
  const s = p.spinner();
  s.start(DB_PUSHING);
  try {
    execSync("npx supabase db push", {
      cwd: projectDir,
      stdio: "pipe",
      timeout: 180_000, // 3 minutes
    });
    s.stop(DB_PUSH_SUCCESS);
    return true;
  } catch {
    s.stop(DB_PUSH_FAIL);
    return false;
  }
}

// =============================================================================
// FULL POST-SETUP ORCHESTRATOR
// =============================================================================

export interface PostSetupOptions {
  skipInstall: boolean;
  skipDb: boolean;
}

export async function runPostSetup(
  projectDir: string,
  answers: SetupAnswers,
  options: PostSetupOptions,
): Promise<void> {
  // Step 1: npm install
  if (!options.skipInstall) {
    runNpmInstall(projectDir);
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
