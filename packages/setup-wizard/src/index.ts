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
 *   npx setup-wizard --help
 *
 * =============================================================================
 */

import { Command } from "commander";
import * as p from "@clack/prompts";
import { resolve } from "node:path";
import { INTRO_BANNER, OUTRO_SUCCESS, VERSION } from "./messages.js";
import { runPrompts } from "./prompts.js";
import { writeEnvFiles } from "./generator.js";
import { runPostSetup } from "./installer.js";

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
  .option("--skip-validation", "Skip API key validation")
  .option("--yes", "Accept all defaults (non-interactive mode for CI)")
  .action(
    async (
      projectNameArg: string | undefined,
      options: {
        skipInstall?: boolean;
        skipDb?: boolean;
        skipValidation?: boolean;
        yes?: boolean;
      },
    ) => {
      p.intro(INTRO_BANNER);

      // ─── COLLECT ANSWERS ──────────────────────────────────────────────
      const answers = await runPrompts(projectNameArg, options.yes);

      // ─── DETERMINE PROJECT ROOT ───────────────────────────────────────
      // The CLI runs inside the project directory — use cwd
      const projectDir = resolve(process.cwd());

      // ─── GENERATE ENV FILES ───────────────────────────────────────────
      const filesWritten = writeEnvFiles(projectDir, answers);
      for (const file of filesWritten) {
        p.log.success(`Created ${file}`);
      }

      // ─── POST-SETUP ───────────────────────────────────────────────────
      await runPostSetup(projectDir, answers, {
        skipInstall: options.skipInstall ?? false,
        skipDb: options.skipDb ?? false,
      });

      p.outro(OUTRO_SUCCESS);
    },
  );

program.parse();
