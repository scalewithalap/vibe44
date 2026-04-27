# setup-wizard

> Production-grade interactive CLI for [Vibe44](https://vibe44.com) — configure your AI SaaS environment in minutes, not hours.

Replaces manual `.env` file configuration with a guided, resilient wizard that collects project info, selects providers, validates API keys, writes environment files, and optionally runs install + Supabase schema push. Features state recovery, 6 preset configurations, env file import, dry-run mode, and 4-strategy file conflict resolution.

## Quick Start

From the root of your downloaded Vibe44 repository:

```bash
npm run setup-wizard
```

For experienced users — skip the interactive flow:

```bash
npm run setup-wizard -- --preset indie --from-env .env.production
```

For CI/automated pipelines:

```bash
npm run setup-wizard -- --yes --overwrite --skip-install --skip-db
```

## How It Works

The CLI runs in-place and executes this exact pipeline:

1. **Commander** parses flags (`--preset`, `--from-env`, `--dry-run`, `--resume`, `--overwrite`, `--yes`)
2. **Preset validation** — if `--preset` is set, resolve it against the 6-preset registry or exit with error
3. **Env import** — if `--from-env` is set, parse the file and stage imported keys for injection
4. **Resume check** — if `--resume` is set and `~/.vibe44/state.json` exists, offer to restore previous session
5. **`runPrompts()`** collects answers via the 3-group interactive flow (or applies preset defaults)
6. **Key injection** — imported keys from `--from-env` merge into collected answers
7. **Dry-run gate** — if `--dry-run`, print generated files to stdout and exit
8. **Conflict resolution** — if `.env.local` exists, prompt for Merge / Backup & Overwrite / Overwrite / Abort
9. **`writeEnvFiles()`** writes `.env.local` and `.env.local.example`
10. **`runPostSetup()`** optionally installs dependencies, pushes database schema, prints summary
11. **Checkpoint cleanup** — clear `~/.vibe44/state.json` on success

## Interactive Flow

The prompt layer is a **3-group wizard** powered by [@clack/prompts](https://github.com/bombshell-dev/clack) with branded Vibe44 ASCII art:

### Step 1 — Project Identity

| Prompt        | Description                              | Default        |
| ------------- | ---------------------------------------- | -------------- |
| Project name  | Lowercase slug (`a-z`, `0-9`, hyphens)   | `my-saas`      |
| Display name  | Used in browser tab, emails, marketing   | Auto-generated |
| Support email | Contact email for transactional messages | —              |

### Step 2 — Infrastructure

| Prompt           | Options                                         | Default      |
| ---------------- | ----------------------------------------------- | ------------ |
| Payment provider | Stripe · Polar · Lemon Squeezy · Dodo · Creem   | `stripe`     |
| AI provider      | Gemini · OpenAI · Anthropic · DeepSeek           | `gemini`     |
| Email provider   | Resend · Postmark · SendGrid · Brevo             | `resend`     |
| Multi-tenancy    | Enable/disable organizations and team workspaces | Enabled      |
| Voice (TTS/STT)  | Enable voice features (TTS & STT)               | Disabled     |
| Voice provider   | ElevenLabs · Murf AI (only if voice is enabled)  | `elevenlabs` |

### Step 3 — API Keys

The wizard dynamically prompts **only for the keys your selections require** and validates each key's format in real time:

| Always Required                        | Conditional                          |
| -------------------------------------- | ------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`             | Payment provider key(s)              |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | AI provider key                      |
| `SUPABASE_SECRET_KEY`                  | Email provider key                   |
| `UPSTASH_REDIS_REST_URL`               | `ELEVENLABS_API_KEY` (if ElevenLabs) |
| `UPSTASH_REDIS_REST_TOKEN`             | `MURFAI_API_KEY` (if Murf AI)        |

> **Tip:** Press `Enter` to skip any key — you can always add it to `.env.local` later.

Each prompt includes a direct link to the provider's dashboard for quick access.

## Presets

Skip the interactive flow with `--preset <name>`. Presets configure provider selections only — API keys are still entered interactively (or injected via `--from-env`).

| Preset       | Payment | AI        | Email    | Orgs | Voice | Best For                     |
| ------------ | ------- | --------- | -------- | ---- | ----- | ---------------------------- |
| `minimal`    | Stripe  | Gemini    | Resend   | ❌   | ❌    | Bare-bones MVP               |
| `indie`      | Stripe  | Gemini    | Resend   | ✅   | ❌    | Solo founders                |
| `starter`    | Polar   | Gemini    | Resend   | ✅   | ❌    | Quick start (MoR payments)   |
| `eu`         | Polar   | Gemini    | Brevo    | ✅   | ❌    | EU founders (GDPR-friendly)  |
| `agency`     | Stripe  | OpenAI    | SendGrid | ✅   | ✅    | Full-featured agency stack   |
| `enterprise` | Stripe  | Anthropic | Postmark | ✅   | ✅    | Enterprise-grade setup       |

```bash
# Use a preset with custom project name
npm run setup-wizard -- --preset eu my-eu-saas

# Combine preset with env import
npm run setup-wizard -- --preset agency --from-env .env.staging
```

## CLI Flags

| Flag                | Description                                                    |
| ------------------- | -------------------------------------------------------------- |
| `--preset <name>`   | Use a preset configuration (minimal, indie, starter, eu, agency, enterprise) |
| `--from-env <path>` | Import API keys from an existing `.env` file                   |
| `--dry-run`         | Preview generated files without writing to disk                |
| `--resume`          | Resume from a previous interrupted session (`~/.vibe44/state.json`) |
| `--overwrite`       | Overwrite existing `.env.local` without prompting              |
| `--skip-install`    | Skip the `npm install` step                                    |
| `--skip-db`         | Skip Supabase schema push                                      |
| `--skip-validation` | Skip API key format validation                                 |
| `--yes`             | Accept all defaults (non-interactive / CI)                     |
| `-v, --version`     | Print CLI version                                              |
| `-h, --help`        | Print usage information and preset list                        |

## State Recovery

The wizard persists progress checkpoints to `~/.vibe44/state.json` after each prompt group completes. If the wizard crashes or is interrupted (Ctrl+C), resume with:

```bash
npm run setup-wizard -- --resume
```

**Security:** API keys are **never** persisted to the checkpoint file. Only provider selections and project identity are saved. Keys must always be re-entered on resume.

## File Conflict Resolution

When `.env.local` already exists, the wizard prompts with 4 strategies:

| Strategy            | Behavior                                                         |
| ------------------- | ---------------------------------------------------------------- |
| **Merge**           | Parse existing file, preserve non-empty values, add new keys only |
| **Backup & Overwrite** | Save `.env.local.backup.{timestamp}`, then overwrite          |
| **Overwrite**       | Replace the entire file                                          |
| **Abort**           | Keep existing file, skip writing                                 |

In CI pipelines (`--yes`), use `--overwrite` to force replacement without prompting.

## API Key Validation

The wizard validates API key formats in real time using a registry of 20+ format validators. No network calls — validation is prefix/pattern-based:

| Provider       | Validation Rule                                |
| -------------- | ---------------------------------------------- |
| Supabase URL   | Must match `https://*.supabase.*`              |
| Supabase Key   | Must start with `sb_publishable_` or `eyJ`     |
| Stripe         | Must start with `sk_` / `pk_`                  |
| Polar          | Token format check                             |
| Gemini         | Must start with `AIza`                         |
| OpenAI         | Must start with `sk-`                          |
| Anthropic      | Must start with `sk-ant-`                      |
| Resend         | Must start with `re_`                          |
| SendGrid       | Must start with `SG.`                          |
| Upstash        | URL must match `https://*.upstash.io`          |

Validation warnings are non-blocking — keys with format issues are still written, with a warning displayed.

## Env File Import

Import API keys from an existing `.env` file to avoid re-entering them:

```bash
npm run setup-wizard -- --from-env .env.production
```

Imported keys override the wizard's collected answers. This pairs well with `--preset`:

```bash
# Full non-interactive setup with existing keys
npm run setup-wizard -- --preset indie --from-env .env.staging --yes --overwrite
```

## Provider Reference

<details>
<summary><b>💳 Payment Providers</b></summary>

| Provider      | Keys Required                                   | Dashboard                                                     |
| ------------- | ----------------------------------------------- | ------------------------------------------------------------- |
| Stripe        | `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`   | [stripe.com/apikeys](https://dashboard.stripe.com/apikeys)    |
| Polar         | `POLAR_ACCESS_TOKEN`                            | [polar.sh/settings](https://polar.sh/settings)                |
| Lemon Squeezy | `LEMONSQUEEZY_API_KEY`, `LEMONSQUEEZY_STORE_ID` | [lemonsqueezy.com](https://app.lemonsqueezy.com/settings/api) |
| Dodo          | `DODO_API_KEY`                                  | [dodopayments.com](https://dashboard.dodopayments.com)        |
| Creem         | `CREEM_API_KEY`                                 | [creem.io](https://creem.io/dashboard)                        |

</details>

<details>
<summary><b>🤖 AI Providers</b></summary>

| Provider  | Key                 | Embeddings         | Dashboard                                                            |
| --------- | ------------------- | ------------------ | -------------------------------------------------------------------- |
| Gemini    | `GEMINI_API_KEY`    | ✅ Built-in        | [aistudio.google.com](https://aistudio.google.com/apikey)            |
| OpenAI    | `OPENAI_API_KEY`    | ✅ Built-in        | [platform.openai.com](https://platform.openai.com/api-keys)          |
| Anthropic | `ANTHROPIC_API_KEY` | ❌ Needs fallback¹ | [console.anthropic.com](https://console.anthropic.com/settings/keys) |
| DeepSeek  | `DEEPSEEK_API_KEY`  | ❌ Needs fallback¹ | [platform.deepseek.com](https://platform.deepseek.com/api_keys)      |

¹ Anthropic and DeepSeek don't support embeddings. The CLI auto-sets `EMBEDDING_PROVIDER=gemini` when these are selected.

</details>

<details>
<summary><b>📧 Email Providers</b></summary>

| Provider | Key                | Dashboard                                                  |
| -------- | ------------------ | ---------------------------------------------------------- |
| Resend   | `RESEND_API_KEY`   | [resend.com](https://resend.com/api-keys)                  |
| Postmark | `POSTMARK_API_KEY` | [postmarkapp.com](https://account.postmarkapp.com/servers) |
| SendGrid | `SENDGRID_API_KEY` | [sendgrid.com](https://app.sendgrid.com/settings/api_keys) |
| Brevo    | `BREVO_API_KEY`    | [brevo.com](https://app.brevo.com/settings/keys/api)       |

</details>

<details>
<summary><b>🎙️ Voice Providers</b></summary>

| Provider   | Key                  | Capabilities | Dashboard                                                    |
| ---------- | -------------------- | ------------ | ------------------------------------------------------------ |
| ElevenLabs | `ELEVENLABS_API_KEY` | TTS + STT    | [elevenlabs.io](https://elevenlabs.io/app/settings/api-keys) |
| Murf AI    | `MURFAI_API_KEY`     | TTS only     | [murf.ai](https://murf.ai/api/api-keys)                     |

</details>

## Generated Environment Sections

The wizard generates `.env.local` with the following sections, matching the structure of `.env.example`:

| Section                        | Description                                                    |
| ------------------------------ | -------------------------------------------------------------- |
| **Application**                | `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_NAME` (generated; runtime branding still comes from `lib/config/app.ts`) |
| **Security**                   | `CSRF_SECRET`, `NEXT_AUTH_SECRET` (dev defaults)               |
| **Environment**                | `NODE_ENV=development`                                         |
| **Supabase**                   | Project URL, publishable key, secret key                       |
| **Database**                   | `DATABASE_URL` (fill from Supabase Dashboard)                  |
| **Payment Provider**           | Selected provider keys + webhook secret + tier price IDs       |
| **Email Provider**             | Selected provider key + `EMAIL_FROM`, `EMAIL_REPLY_TO`         |
| **AI Services**                | Selected provider key + `EMBEDDING_PROVIDER` (if needed)       |
| **Voice Provider**             | `VOICE_PROVIDER` + selected provider key (if voice enabled)    |
| **Analytics** _(commented)_    | Provider options stub — configure after setup                  |
| **Upstash**                    | Redis REST URL/token + QStash keys (commented)                 |
| **Sentry** _(commented)_      | DSN + auth token stubs — configure after setup                 |
| **Trigger.dev** _(commented)_  | Project ID stub — configure after setup                        |
| **E2E Testing** _(commented)_  | Test user credentials stub — configure after setup             |

## Generated Files

| File                      | Description                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------- |
| `.env.local`              | Fully populated environment variables with real keys, security placeholders, and `DATABASE_URL` |
| `.env.local.example`      | Placeholder version — safe to commit to version control                                         |
| `lib/config/app.ts.patch` | Only generated if multi-tenancy is disabled — manual patch required                             |

### Security Secrets

The generated `.env.local` includes pre-populated security fields:

| Variable           | Default (dev)                             | Production                 |
| ------------------ | ----------------------------------------- | -------------------------- |
| `CSRF_SECRET`      | `dev_secret_csrf_do_not_use_in_prod`      | `openssl rand -base64 32`  |
| `NEXT_AUTH_SECRET` | `dev_secret_next_auth_do_not_use_in_prod` | `openssl rand -base64 32`  |
| `DATABASE_URL`     | _(empty — fill from Supabase Dashboard)_  | Supabase connection string |

## Post-Setup Steps

After the wizard writes files, `runPostSetup()` optionally:

1. **Runs `npm install`** — installs all dependencies unless `--skip-install` is set
2. **Checks Supabase key presence** — requires `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY` before offering DB push
3. **Prompts for schema push** — asks "Push database schema to Supabase now?" unless `--skip-db` is set or keys are missing
4. **Installs Supabase CLI** — runs `npm install --save-dev supabase@latest` only after you accept the schema push prompt
5. **Pushes Supabase schema** — runs `npx supabase db push`
6. **Warns about org patching** — prints the manual `config.features.organizations = false` note when organizations were disabled
7. **Prints a summary** — shows selected provider configuration with color-coded status badges and next steps

> The CLI runs in-place — no `cd` navigation is required. Your `.env.local` is generated in the current directory.

## Error Handling

The wizard uses a typed error hierarchy for structured failure reporting:

| Error Class          | Code               | Trigger                                        |
| -------------------- | ------------------ | ---------------------------------------------- |
| `SetupWizardError`   | (base class)       | Generic wizard failure with remediation hint    |
| `CancelError`        | `CANCELLED`        | User pressed Ctrl+C or cancelled a prompt      |
| `FileSystemError`    | `FS_ERROR`         | Disk full, permission denied, path too long     |
| `ValidationError`    | `VALIDATION_ERROR` | API key format mismatch                         |
| `TimeoutError`       | `TIMEOUT_ERROR`    | Child process exceeded time limit               |

All errors display user-friendly messages with actionable remediation hints. The SIGINT handler ensures clean exit on Ctrl+C.

## Project Structure

```
packages/setup-wizard/
├── src/
│   ├── index.ts        # CLI entry point (Commander + pipeline orchestrator)
│   ├── prompts.ts      # 3-group interactive wizard (@clack/prompts)
│   ├── generator.ts    # .env file content generation (pure functions)
│   ├── installer.ts    # Post-setup: npm install, Supabase push, summary
│   ├── messages.ts     # All user-facing strings, ASCII art, and branding
│   ├── presets.ts      # 6 preset configurations (minimal → enterprise)
│   ├── env-parser.ts   # .env file parser + merge engine
│   ├── state.ts        # Checkpoint persistence (~/.vibe44/state.json)
│   ├── errors.ts       # Typed error hierarchy (SetupWizardError tree)
│   ├── exec.ts         # Async spawn wrapper with streaming + timeout
│   ├── validator.ts    # API key format validation (20+ provider patterns)
│   ├── types.ts        # Canonical type definitions (SetupAnswers, providers)
│   └── __tests__/      # Unit tests (7 test files, 81 test definitions)
│       ├── generator.test.ts  # Env generation + idempotency (dry-run, merge, backup)
│       ├── presets.test.ts    # Preset registry + applyPreset
│       ├── validator.test.ts  # API key format validation
│       ├── state.test.ts      # Checkpoint save/load/clear
│       ├── errors.test.ts     # Error class construction
│       ├── exec.test.ts       # Spawn wrapper + timeout
│       └── env-parser.test.ts # .env parsing + merge engine
├── dist/               # Build output (tsup ESM, ~58KB)
├── package.json
├── tsconfig.json
└── vitest.config.ts    # Plain object export (Node16-compatible)
```

## Tech Stack

| Dependency                                                     | Purpose                       |
| -------------------------------------------------------------- | ----------------------------- |
| [commander](https://www.npmjs.com/package/commander)           | CLI argument parsing & flags  |
| [@clack/prompts](https://www.npmjs.com/package/@clack/prompts) | Beautiful interactive prompts |
| [picocolors](https://www.npmjs.com/package/picocolors)         | Terminal color output         |
| [tsup](https://www.npmjs.com/package/tsup)                     | TypeScript bundler (ESM)      |
| [vitest](https://www.npmjs.com/package/vitest)                 | Unit testing                  |

## Development

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Watch mode (auto-rebuild on changes)
npm run dev

# Run tests
npm run test
```

## Requirements

- **Node.js** ≥ 20.0.0
- **npm** ≥ 9.0.0 (ships with Node 20+)

## License

UNLICENSED — This is a commercial, proprietary product. All rights reserved. Please refer to `LICENSE.md` in the project root for permitted usage.

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
