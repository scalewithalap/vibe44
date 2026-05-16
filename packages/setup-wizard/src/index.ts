#!/usr/bin/env node
/**
 * =============================================================================
 * setup-wizard CLI
 * =============================================================================
 *
 * Interactive setup wizard.
 *
 * =============================================================================
 */

import { Command } from "commander";
import * as p from "@clack/prompts";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  INTRO_BANNER,
  OUTRO_SUCCESS,
  VERSION,
  elapsedMessage,
  ENV_CONFLICT_MSG,
  ENV_CONFLICT_OPTIONS,
  RESUME_CLEARED,
  RESUME_FOUND_MSG,
} from "./messages.js";
import type { ConflictAction } from "./messages.js";
import { runPrompts } from "./prompts.js";
import {
  generateEnvContent,
  generateEnvExampleContent,
  hasExistingEnvFile,
  planEnvWrites,
  writeEnvFiles,
} from "./generator.js";
import { runPostSetup } from "./installer.js";
import { CancelError, SetupWizardError } from "./errors.js";
import { clearCheckpoint, hasCheckpoint, loadCheckpoint, saveCheckpoint } from "./state.js";
import { applyPreset, formatPresetHelp, getPreset, getPresetNames } from "./presets.js";
import { parseEnvFile } from "./env-parser.js";
import { ensureGeneratedSecrets } from "./secrets.js";
import { runPreflight } from "./preflight.js";
import type { SetupAnswers, StepResult } from "./types.js";

process.on("SIGINT", () => {
  p.cancel("Interrupted.");
  process.exit(130);
});

const program = new Command();

program
  .name("setup-wizard")
  .description("Interactive setup wizard - get your MVP up & running in minutes.")
  .version(VERSION, "-v, --version")
  .argument("[project-name]", "Project name / slug; files are written to the current project")
  .option("--skip-install", "Skip dependency install step")
  .option("--skip-db", "Skip Supabase schema push")
  .option("--skip-validation", "Skip API key format validation")
  .option("--yes", "Accept defaults and run non-interactively")
  .option("--dry-run", "Preview generated files without writing to disk")
  .option("--show-secrets", "Show real secret values in dry-run output")
  .option("--overwrite", "Overwrite existing .env.local without prompting")
  .option("--resume", "Resume from a previous interrupted session")
  .option("--reset", "Clear saved setup state for this project before starting")
  .option("--debug", "Show extra command diagnostics")
  .option("--preset <name>", `Use a preset configuration (${getPresetNames().join(", ")})`)
  .option("--from-env <path>", "Import API keys from an existing .env file")
  .addHelpText("after", `\nAvailable presets:\n${formatPresetHelp()}`)
  .action(
    async (
      projectNameArg: string | undefined,
      options: {
        skipInstall?: boolean;
        skipDb?: boolean;
        skipValidation?: boolean;
        yes?: boolean;
        dryRun?: boolean;
        showSecrets?: boolean;
        overwrite?: boolean;
        resume?: boolean;
        reset?: boolean;
        debug?: boolean;
        preset?: string;
        fromEnv?: string;
      },
    ) => {
      const startTime = performance.now();
      const projectDir = resolve(process.cwd());

      try {
        p.intro(INTRO_BANNER);

        if (options.reset) {
          clearCheckpoint(projectDir);
          p.log.info(RESUME_CLEARED);
        }

        validatePresetOption(options.preset);
        const importedKeys = loadImportedKeys(options.fromEnv);

        const preflight = runPreflight(projectDir, {
          includeDatabaseChecks: !options.dryRun && !options.skipDb,
        });
        renderPreflight(preflight.checks);
        if (!preflight.ready) {
          throw new SetupWizardError(
            "Preflight failed.",
            "PREFLIGHT_FAILED",
            preflight.checks
              .filter((check) => check.status === "fail")
              .map((check) => check.remediation ?? check.message)
              .join(" "),
          );
        }

        const { resumeFrom, resumeGroups } = await resolveResumeState(
          projectDir,
          Boolean(options.resume),
          Boolean(options.yes),
        );

        let answers = await collectAnswers(projectNameArg, projectDir, options, {
          resumeFrom,
          resumeGroups,
        });

        if (Object.keys(importedKeys).length > 0) {
          answers = { ...answers, apiKeys: { ...answers.apiKeys, ...importedKeys } };
        }

        answers = ensureGeneratedSecrets(answers);

        if (options.dryRun) {
          renderDryRun(projectDir, answers, Boolean(options.showSecrets));
          clearCheckpoint(projectDir);
          p.outro(`${elapsedMessage(performance.now() - startTime)} (dry-run)`);
          return;
        }

        const conflictAction = await resolveEnvConflict(
          projectDir,
          Boolean(options.overwrite),
          Boolean(options.yes),
        );

        const writeResult = writeEnvFiles(
          projectDir,
          answers,
          { dryRun: false, overwrite: options.overwrite },
          conflictAction,
        );
        renderWriteResult(writeResult);

        const setupResults = await runPostSetup(
          projectDir,
          answers,
          {
            skipInstall: options.skipInstall ?? false,
            skipDb: options.skipDb ?? false,
            packageManager: preflight.packageManager,
            assumeYes: options.yes ?? false,
            debug: options.debug ?? false,
          },
        );

        const failures = setupResults.filter((result) => result.status === "failed");
        if (failures.length > 0) {
          saveCheckpoint(projectDir, 2, answers, {
            phase: failures[0]?.phase ?? "install",
            failures,
          });
          renderFailures(failures);
          process.exitCode = 1;
          return;
        }

        clearCheckpoint(projectDir);
        p.outro(`${elapsedMessage(performance.now() - startTime)}  ${OUTRO_SUCCESS}`);
      } catch (err) {
        if (err instanceof CancelError) {
          p.cancel("Setup cancelled.");
          process.exit(0);
        }

        if (err instanceof SetupWizardError) {
          p.log.error(err.message);
          if (err.remediation) p.log.info(`Hint: ${err.remediation}`);
          process.exit(1);
        }

        p.log.error("An unexpected error occurred:");
        console.error(err);
        process.exit(1);
      }
    },
  );

program.parse();

function validatePresetOption(presetName: string | undefined): void {
  if (!presetName) return;
  if (getPreset(presetName)) return;

  throw new SetupWizardError(
    `Unknown preset "${presetName}".`,
    "UNKNOWN_PRESET",
    `Available presets: ${getPresetNames().join(", ")}`,
  );
}

function loadImportedKeys(fromEnv: string | undefined): Record<string, string> {
  if (!fromEnv) return {};

  const envPath = resolve(fromEnv);
  if (!existsSync(envPath)) {
    throw new SetupWizardError(
      `File not found: ${envPath}`,
      "FROM_ENV_NOT_FOUND",
      "Pass a valid .env file path.",
    );
  }

  const imported = parseEnvFile(envPath);
  const keyCount = Object.keys(imported).filter((key) => imported[key]).length;
  p.log.info(`Imported ${keyCount} keys from ${fromEnv}`);
  return imported;
}

async function resolveResumeState(
  projectDir: string,
  resumeRequested: boolean,
  assumeYes: boolean,
): Promise<{
  resumeFrom?: Partial<SetupAnswers>;
  resumeGroups: number;
}> {
  if (!hasCheckpoint(projectDir)) return { resumeGroups: 0 };

  const checkpoint = loadCheckpoint(projectDir);
  if (!checkpoint) return { resumeGroups: 0 };

  if (assumeYes || resumeRequested) {
    p.log.info(
      `Resuming from step ${checkpoint.completedGroups + 1} (${checkpoint.completedGroups} group${checkpoint.completedGroups === 1 ? "" : "s"} restored)`,
    );
    return {
      resumeFrom: checkpoint.partialAnswers,
      resumeGroups: checkpoint.completedGroups,
    };
  }

  const shouldResume = await p.confirm({
    message: RESUME_FOUND_MSG,
    initialValue: true,
  });

  if (p.isCancel(shouldResume)) throw new CancelError();
  if (shouldResume) {
    return {
      resumeFrom: checkpoint.partialAnswers,
      resumeGroups: checkpoint.completedGroups,
    };
  }

  clearCheckpoint(projectDir);
  p.log.info(RESUME_CLEARED);
  return { resumeGroups: 0 };
}

async function collectAnswers(
  projectNameArg: string | undefined,
  projectDir: string,
  options: {
    yes?: boolean;
    skipValidation?: boolean;
    preset?: string;
  },
  resume: {
    resumeFrom?: Partial<SetupAnswers>;
    resumeGroups: number;
  },
): Promise<SetupAnswers> {
  if (options.preset) {
    const preset = getPreset(options.preset)!;
    const projectName = projectNameArg ?? "my-saas";
    const displayName = projectName
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    p.log.info(
      `Using preset: ${preset.label} (${preset.paymentProvider}/${preset.aiProvider}/${preset.emailProvider})`,
    );

    return applyPreset(preset, projectName, displayName, "support@example.com");
  }

  return runPrompts(projectNameArg, {
    useDefaults: options.yes,
    skipValidation: options.skipValidation,
    resumeFrom: resume.resumeFrom,
    resumeGroups: resume.resumeGroups,
    projectDir,
  });
}

async function resolveEnvConflict(
  projectDir: string,
  overwrite: boolean,
  assumeYes: boolean,
): Promise<ConflictAction | undefined> {
  if (!hasExistingEnvFile(projectDir)) return undefined;
  if (overwrite) return "overwrite";
  if (assumeYes) return "merge";

  const action = await p.select({
    message: ENV_CONFLICT_MSG,
    options: [...ENV_CONFLICT_OPTIONS],
  });

  if (p.isCancel(action)) throw new CancelError();
  return action as ConflictAction;
}

function renderPreflight(checks: { status: string; label: string; message: string }[]): void {
  for (const check of checks) {
    const message = `${check.label}: ${check.message}`;
    if (check.status === "pass") p.log.success(message);
    else if (check.status === "warn") p.log.warn(message);
    else p.log.error(message);
  }
}

function renderDryRun(
  projectDir: string,
  answers: SetupAnswers,
  showSecrets: boolean,
): void {
  const plan = planEnvWrites(projectDir, answers);
  p.log.step("Dry-run mode - previewing generated files:");

  for (const entry of plan.entries) {
    p.log.info(`${entry.action}: ${entry.file} (${entry.reason})`);
  }

  console.log("\n-- .env.local --------------------------------\n");
  console.log(showSecrets ? generateEnvContent(answers) : plan.redactedEnvContent);
  console.log("\n-- .env.example ------------------------------\n");
  console.log(showSecrets ? generateEnvExampleContent(answers) : plan.redactedExampleContent);
}

function renderWriteResult(writeResult: {
  filesWritten: string[];
  backedUp: string[];
  merged: string[];
  skipped: string[];
}): void {
  for (const file of writeResult.filesWritten) p.log.success(`Created ${file}`);
  for (const file of writeResult.merged) p.log.info(`Merged ${file}`);
  for (const file of writeResult.backedUp) p.log.info(`Backed up -> ${file}`);
  for (const file of writeResult.skipped) p.log.warn(`Skipped ${file} (already exists)`);
}

function renderFailures(failures: StepResult[]): void {
  p.log.error("Setup completed with failed post-setup steps.");
  for (const failure of failures) {
    p.log.error(`${failure.phase}: ${failure.message}`);
    if (failure.remediation) p.log.info(failure.remediation);
  }
}
