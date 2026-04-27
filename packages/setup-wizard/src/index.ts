#!/usr/bin/env node
/**
 * =============================================================================
 * setup-wizard CLI
 * =============================================================================
 *
 * Interactive setup wizard.
 * Replaces "configure 15+ env vars manually" with "answer 10 questions."
 *
 * Usage:
 *   npx setup-wizard@latest [project-name]
 *   npx setup-wizard --preset indie
 *   npx setup-wizard --from-env .env.production
 *   npx setup-wizard --dry-run
 *   npx setup-wizard --resume
 *
 * =============================================================================
 */

import { Command } from "commander";
import * as p from "@clack/prompts";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { INTRO_BANNER, OUTRO_SUCCESS, VERSION, elapsedMessage } from "./messages.js";
import { ENV_CONFLICT_MSG, ENV_CONFLICT_OPTIONS } from "./messages.js";
import { RESUME_FOUND_MSG, RESUME_CLEARED } from "./messages.js";
import type { ConflictAction } from "./messages.js";
import { runPrompts } from "./prompts.js";
import { writeEnvFiles, hasExistingEnvFile, generateEnvContent, generateEnvExampleContent } from "./generator.js";
import { runPostSetup } from "./installer.js";
import { CancelError, SetupWizardError } from "./errors.js";
import { loadCheckpoint, clearCheckpoint, hasCheckpoint } from "./state.js";
import { getPreset, getPresetNames, applyPreset, formatPresetHelp } from "./presets.js";
import { parseEnvFile } from "./env-parser.js";
import type { SetupAnswers } from "./types.js";

// =============================================================================
// SIGINT HANDLER — clean exit on Ctrl+C
// =============================================================================

process.on("SIGINT", () => {
  p.cancel("Interrupted.");
  process.exit(130);
});

// =============================================================================
// CLI DEFINITION
// =============================================================================

const program = new Command();

program
  .name("setup-wizard")
  .description(
    "Interactive setup wizard — get your MVP up & running in minutes.",
  )
  .version(VERSION, "-v, --version")
  .argument("[project-name]", "Project directory name")
  .option("--skip-install", "Skip npm install step")
  .option("--skip-db", "Skip Supabase schema push")
  .option("--skip-validation", "Skip API key format validation")
  .option("--yes", "Accept all defaults (non-interactive mode for CI)")
  .option("--dry-run", "Preview generated files without writing to disk")
  .option("--overwrite", "Overwrite existing .env.local without prompting")
  .option("--resume", "Resume from a previous interrupted session")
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
        overwrite?: boolean;
        resume?: boolean;
        preset?: string;
        fromEnv?: string;
      },
    ) => {
      const startTime = performance.now();

      try {
        p.intro(INTRO_BANNER);

        // ─── PRESET VALIDATION ─────────────────────────────────────────
        if (options.preset) {
          const preset = getPreset(options.preset);
          if (!preset) {
            p.log.error(
              `Unknown preset "${options.preset}". Available: ${getPresetNames().join(", ")}`,
            );
            process.exit(1);
          }
        }

        // ─── FROM-ENV VALIDATION ───────────────────────────────────────
        let importedKeys: Record<string, string> = {};
        if (options.fromEnv) {
          const envPath = resolve(options.fromEnv);
          if (!existsSync(envPath)) {
            p.log.error(`File not found: ${envPath}`);
            process.exit(1);
          }
          importedKeys = parseEnvFile(envPath);
          const keyCount = Object.keys(importedKeys).filter((k) => importedKeys[k]).length;
          p.log.info(`Imported ${keyCount} keys from ${options.fromEnv}`);
        }

        // ─── RESUME CHECK ──────────────────────────────────────────────
        let resumeFrom: SetupAnswers | undefined;
        let resumeGroups = 0;

        if (options.resume && hasCheckpoint()) {
          const checkpoint = loadCheckpoint();
          if (checkpoint) {
            const shouldResume = await p.confirm({
              message: RESUME_FOUND_MSG,
              initialValue: true,
            });

            if (p.isCancel(shouldResume)) {
              throw new CancelError();
            }

            if (shouldResume) {
              resumeFrom = checkpoint.partialAnswers as SetupAnswers;
              resumeGroups = checkpoint.completedGroups;
              p.log.info(
                `Resuming from step ${resumeGroups + 1} (${resumeGroups} group${resumeGroups === 1 ? "" : "s"} restored)`,
              );
            } else {
              clearCheckpoint();
              p.log.info(RESUME_CLEARED);
            }
          }
        }

        // ─── COLLECT ANSWERS ───────────────────────────────────────────
        let answers: SetupAnswers;

        if (options.preset) {
          const preset = getPreset(options.preset)!;
          const projectName = projectNameArg ?? "my-saas";
          const displayName = projectName
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");

          answers = applyPreset(
            preset,
            projectName,
            displayName,
            "support@example.com",
          );

          p.log.info(
            `Using preset: ${preset.label} (${preset.paymentProvider}/${preset.aiProvider}/${preset.emailProvider})`,
          );
        } else {
          answers = await runPrompts(projectNameArg, {
            useDefaults: options.yes,
            skipValidation: options.skipValidation,
            resumeFrom,
            resumeGroups,
          });
        }

        // ─── INJECT IMPORTED KEYS ──────────────────────────────────────
        if (Object.keys(importedKeys).length > 0) {
          answers.apiKeys = { ...answers.apiKeys, ...importedKeys };
        }

        // ─── DETERMINE PROJECT ROOT ────────────────────────────────────
        const projectDir = resolve(process.cwd());

        // ─── DRY-RUN MODE ──────────────────────────────────────────────
        if (options.dryRun) {
          p.log.step("Dry-run mode — previewing generated files:");
          console.log("\n── .env.local ──────────────────────────────────\n");
          console.log(generateEnvContent(answers));
          console.log("\n── .env.local.example ──────────────────────────\n");
          console.log(generateEnvExampleContent(answers));
          clearCheckpoint();
          p.outro(`${elapsedMessage(performance.now() - startTime)} (dry-run)`);
          return;
        }

        // ─── CONFLICT RESOLUTION ───────────────────────────────────────
        let conflictAction: ConflictAction | undefined;

        if (hasExistingEnvFile(projectDir) && !options.overwrite && !options.yes) {
          const action = await p.select({
            message: ENV_CONFLICT_MSG,
            options: [...ENV_CONFLICT_OPTIONS],
          });

          if (p.isCancel(action)) {
            throw new CancelError();
          }

          conflictAction = action as ConflictAction;
        } else if (options.overwrite) {
          conflictAction = "overwrite";
        }

        // ─── GENERATE ENV FILES ────────────────────────────────────────
        const writeResult = writeEnvFiles(projectDir, answers, {
          dryRun: false,
          overwrite: options.overwrite,
        }, conflictAction);

        for (const file of writeResult.filesWritten) {
          p.log.success(`Created ${file}`);
        }
        for (const file of writeResult.backedUp) {
          p.log.info(`Backed up → ${file}`);
        }
        for (const file of writeResult.skipped) {
          p.log.warn(`Skipped ${file} (already exists)`);
        }

        // ─── POST-SETUP ───────────────────────────────────────────────
        if (!options.yes) {
          await runPostSetup(projectDir, answers, {
            skipInstall: options.skipInstall ?? false,
            skipDb: options.skipDb ?? false,
          });
        }

        // ─── CLEANUP & OUTRO ──────────────────────────────────────────
        clearCheckpoint();
        p.outro(
          `${elapsedMessage(performance.now() - startTime)}  ${OUTRO_SUCCESS}`,
        );
      } catch (err) {
        // ─── ERROR BOUNDARY ──────────────────────────────────────────
        if (err instanceof CancelError) {
          p.cancel("Setup cancelled.");
          process.exit(0);
        }

        if (err instanceof SetupWizardError) {
          p.log.error(err.message);
          if (err.remediation) {
            p.log.info(`💡 ${err.remediation}`);
          }
          process.exit(1);
        }

        // Unknown error — show stack trace for debugging
        p.log.error("An unexpected error occurred:");
        console.error(err);
        process.exit(1);
      }
    },
  );

program.parse();
