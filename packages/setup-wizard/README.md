# setup-wizard

Production-grade interactive CLI for configuring a Vibe44 checkout in minutes.

The wizard collects project metadata, provider choices, API keys, generated app
secrets, writes `.env.local` / `.env.local.example`, and can run dependency
installation plus Supabase migration push with resumable state.

## Quick Start

From the root of a downloaded Vibe44 repository:

```bash
npm run setup-wizard
```

The root command executes `packages/setup-wizard/launcher.mjs`, which runs
dependency installation, package build, and the compiled CLI as separate child
processes. It does not use shell command chaining, so the same command works in
Windows PowerShell, cmd.exe, and POSIX shells.
The launcher also bridges npm-consumed flags such as `npm run setup-wizard
--dry-run` into compiled CLI flags, so users are not required to remember npm's
`--` separator for common wizard options.

Use a preset and import existing keys:

```bash
npm run setup-wizard -- --preset indie --from-env .env.production
```

Noninteractive run:

```bash
npm run setup-wizard -- --yes --overwrite --skip-install --skip-db
```

## Execution Flow

The CLI entrypoint is `src/index.ts`. It executes the setup run in this order:

1. Register `SIGINT` handling and parse flags with Commander.
2. Resolve `projectDir` to the current working directory. The optional positional `project-name` is used only as the default project slug; the wizard does not create or `cd` into a child directory.
3. Clear the current project checkpoint when `--reset` is present.
4. Validate `--preset <name>` against the preset registry.
5. Parse `--from-env <path>` with the env parser and stage imported key/value pairs for merge into answers.
6. Run preflight checks:
   - project directory exists and is readable/writable;
   - Node.js major version is `>=20`;
   - package manager is detected from `package.json#packageManager`, then lockfiles, then npm;
   - `.env.local` conflict is reported as a warning;
   - `supabase/config.toml` absence is reported as a warning only when database checks are relevant. `--dry-run` and `--skip-db` suppress this check because no database mutation can run.
7. Resolve resume state for the current project hash:
   - `--resume` loads the project checkpoint automatically;
   - interactive mode asks before resuming;
   - `--yes` starts fresh unless `--resume` is explicit;
   - checkpoints are stored under `~/.vibe44/setup-wizard/{projectHash}.json`, or `SETUP_WIZARD_STATE_DIR` when that env var is set.
8. Collect answers from one source:
   - `--preset` returns preset answers without prompts;
   - `--yes` returns defaults without prompts;
   - otherwise `runPrompts()` executes the Clack flow: group 1 project identity, group 2 infrastructure, group 3 API keys, then step 4 local key-format validation.
   - checkpoints are saved after groups 1 and 2 only. API keys are never persisted to checkpoint state.
9. Merge imported env keys over collected answers. Imported keys override prompted/default `apiKeys` values only.
10. Generate `CSRF_SECRET` and `NEXT_AUTH_SECRET` when missing. Existing imported or prompted values are preserved. The wizard does not generate `IMPERSONATION_COOKIE_SECRET`; production impersonation signing can use `NEXT_AUTH_SECRET` or `CSRF_SECRET` unless a separate key is configured.
11. If `--dry-run` is set:
    - build the env write plan;
    - print `.env.local` and `.env.local.example`;
    - redact sensitive values unless `--show-secrets` is set;
    - clear the checkpoint and exit without writing files or running installs.
12. Resolve `.env.local` conflict behavior:
    - no existing file: create;
    - `--overwrite`: overwrite;
    - `--yes`: merge;
    - interactive mode: prompt for merge, backup-and-overwrite, overwrite, or abort.
13. Write env artifacts:
    - `.env.local`;
    - `.env.local.example`;
    - optional `lib/config/app.ts.patch` when organizations are disabled.
    - generated analytics comments include both `NEXT_PUBLIC_DATAFAST_WEBSITE_ID` and `NEXT_PUBLIC_DATAFAST_DOMAIN` for the DataFast adapter contract.
14. Run post-setup steps unless skipped:
    - install project dependencies with the detected package manager;
    - install `supabase@latest` as a dev dependency;
    - run `supabase db push --dry-run`;
    - run `supabase db push` only if the dry-run succeeds.
15. Convert every operational step to a `StepResult`. Failed post-setup results keep the checkpoint, set exit code `1`, and print remediation. A fully clean run clears the checkpoint.

This sequence is the source-code flow, not a marketing summary. Update this
section whenever `src/index.ts`, `src/prompts.ts`, `src/generator.ts`,
`src/installer.ts`, `src/preflight.ts`, or `src/state.ts` changes behavior.

## Execution Invariants

- The optional positional `project-name` is a default slug only. The wizard writes into the current repository and does not create a child project directory.
- Checkpoints persist only groups 1 and 2. API keys are intentionally excluded from checkpoint state.
- Imported `.env` values override collected API key answers only. They do not replace project identity or provider choices.
- `--dry-run` builds the same write plan as a real run, redacts secrets by default, clears the checkpoint, and exits before file writes or installs.
- Database mutation is gated by a successful `supabase db push --dry-run`.
- Post-setup failures are retryable `StepResult` records; the checkpoint remains so the run can resume after manual remediation.

## CLI Flags

| Flag                | Description                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `--preset <name>`   | Use a preset configuration: `minimal`, `indie`, `starter`, `eu`, `agency`, `enterprise`.                            |
| `--from-env <path>` | Import API keys from an existing `.env` file.                                                                       |
| `--dry-run`         | Preview file actions and generated content without writing to disk. Secrets are redacted by default.                |
| `--show-secrets`    | Show real secret values in dry-run output.                                                                          |
| `--resume`          | Resume the current project checkpoint.                                                                              |
| `--reset`           | Clear the current project checkpoint before starting.                                                               |
| `--overwrite`       | Overwrite existing `.env.local` without prompting.                                                                  |
| `--skip-install`    | Skip dependency installation.                                                                                       |
| `--skip-db`         | Skip Supabase schema push.                                                                                          |
| `--skip-validation` | Skip local API key format validation.                                                                               |
| `--yes`             | Accept defaults and run non-interactively. Existing `.env.local` files are merged unless `--overwrite` is provided. |
| `--debug`           | Enable extra command diagnostics.                                                                                   |
| `-v, --version`     | Print CLI version.                                                                                                  |
| `-h, --help`        | Print usage and preset list.                                                                                        |

## Interactive Flow

### Project Identity

| Prompt        | Description                            | Default        |
| ------------- | -------------------------------------- | -------------- |
| Project name  | Lowercase slug                         | `my-saas`      |
| Display name  | Used in app name, emails, and metadata | Auto-generated |
| Support email | Reply-to and alert destination         | Required       |

### Infrastructure

| Prompt           | Options                                   | Default    |
| ---------------- | ----------------------------------------- | ---------- |
| Payment provider | Stripe, Polar, Lemon Squeezy, Dodo, Creem | Stripe     |
| AI provider      | Gemini, OpenAI, Anthropic, DeepSeek       | Gemini     |
| Email provider   | Resend, Postmark, SendGrid, Brevo         | Resend     |
| Organizations    | Enable team/multi-tenant mode             | Enabled    |
| Voice            | Enable TTS/STT                            | Disabled   |
| Voice provider   | ElevenLabs, Murf AI                       | ElevenLabs |

### Secrets And Keys

The wizard asks only for keys required by the selected providers. Press `Enter`
to skip a key and fill it later.

Always requested:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Generated automatically when missing:

- `CSRF_SECRET`
- `NEXT_AUTH_SECRET`

## Recovery

Checkpoints are project-scoped and never store `apiKeys`.

```bash
npm run setup-wizard -- --resume
npm run setup-wizard -- --reset
```

For deterministic tests or isolated automation, override the checkpoint directory:

```bash
SETUP_WIZARD_STATE_DIR=.tmp/setup-state npm run setup-wizard -- --yes
```

If dependency install or Supabase migration push fails, the checkpoint remains
and the failed step includes a manual remediation command.

## File Conflict Behavior

When `.env.local` already exists:

| Strategy           | Behavior                                                              |
| ------------------ | --------------------------------------------------------------------- |
| Merge              | Preserve existing non-empty values and append new keys.               |
| Backup & overwrite | Save `.env.local.backup.{timestamp}` then overwrite.                  |
| Overwrite          | Replace `.env.local`.                                                 |
| Abort              | Skip `.env.local`; still write safe generated files where applicable. |

In `--yes` mode, the default is `merge`, not silent abort.

## Supabase Behavior

Database setup runs only when Supabase keys are present and `--skip-db` is not
set. The wizard installs the Supabase CLI as a dev dependency with the detected
package manager, runs:

```bash
supabase db push --dry-run
supabase db push
```

The dry-run must pass before mutation.

If required Supabase env keys are absent, database setup is skipped with a
structured `StepResult` instead of prompting for credentials during post-setup.

## Development

```bash
npm install
npm run type-check
npm test
npm run build
```

Focused suites:

```bash
npm run test:contracts
npm run test:installer
```

The root repository gate also runs this package's TypeScript check through
`tools/type-check.mjs`, so setup-wizard type drift blocks the same launch gate
as the application.

## Source Map

```text
src/
  index.ts           CLI orchestration
  prompts.ts         Clack prompt flow
  preflight.ts       Local readiness checks
  state-machine.ts   Ordered setup phases and result recording
  state.ts           Project-scoped checkpoint persistence
  secrets.ts         Secret generation and redaction helpers
  generator.ts       Env generation, planning, merge/write behavior
  installer.ts       Structured dependency and Supabase post-setup
  exec.ts            Bounded async command execution
  package-manager.ts Package manager detection and command mapping
```

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
