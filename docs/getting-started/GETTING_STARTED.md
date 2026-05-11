# 🚀 Getting Started

> Zero to running in under 10 minutes. Prerequisites, install, env setup, database, first run.

## Prerequisites

| Requirement | Version | Verify                               |
| :---------- | :------ | :----------------------------------- |
| Node.js     | 20+     | `node -v`                            |
| npm         | 10+     | `npm -v`                             |
| Git         | Latest  | `git --version`                      |
| Supabase    | —       | [supabase.com](https://supabase.com) |

---

## 1. Clone & Install

```bash
git clone https://github.com/scalewithalap/vibe44.git my-saas-app
cd my-saas-app
npm run setup-wizard # Run the interactive CLI wizard.
```

The wizard runs a preflight-first prompt flow powered by [@clack/prompts](https://github.com/bombshell-dev/clack):

1. **Preflight** - verify project writability, Node.js `>=20`, package-manager detection, `.env.local` conflict status, and Supabase config presence.
2. **Project Identity** - project slug, display name, and support email.
3. **Infrastructure** - payment provider (5), AI provider (4), email provider (4), organization toggle, voice toggle, and voice provider when voice is enabled.
4. **API Keys** - only the Supabase, provider, voice, and Upstash Redis keys required by your previous choices. Keys are validated locally against provider-specific patterns.
5. **Generated Secrets** - inject `CSRF_SECRET` and `NEXT_AUTH_SECRET` when they are absent. Impersonation cookie signing can use those secrets unless `IMPERSONATION_COOKIE_SECRET` is configured separately.
6. **Write Plan** - preview or write `.env.local`, `.env.local.example`, and the optional organization feature patch.

The wizard generates two files:

- `.env.local` — your fully configured environment (with auto-generated `CSRF_SECRET`, `NEXT_AUTH_SECRET`, and `DATABASE_URL` placeholders)
- `.env.local.example` — a reference copy with placeholder instructions

> [!TIP]
> **Pro Tip**
> The wizard runs in-place — no `cd` navigation is required.

**Skip the interactive flow with presets:**

```bash
npm run setup-wizard -- --preset indie       # Solo founder (Stripe + Gemini + Resend)
npm run setup-wizard -- --preset eu          # EU-optimized (Polar + Gemini + Brevo)
npm run setup-wizard -- --preset agency      # Full-featured (Stripe + OpenAI + SendGrid + voice)
```

**Import keys from an existing environment:**

```bash
npm run setup-wizard -- --from-env .env.production
```

For CI/automated environments:

```bash
npm run setup-wizard -- --yes --overwrite --skip-install --skip-db
```

`--yes` accepts defaults. `--overwrite` forces file replacement. Existing `.env.local` files merge by default when `--yes` is used without `--overwrite`. `--skip-install` skips dependency installation and `--skip-db` skips Supabase schema push.

Preview the generated files without writing or running installs:

```bash
npm run setup-wizard -- --dry-run
```

The root launcher also bridges npm-consumed flags, so `npm run setup-wizard --dry-run` works as the same preview command.

Dry-run output redacts sensitive values by default. Add `--show-secrets` only when the terminal output is safe to expose.

> [!NOTE]
> **Resuming Progress**
> If interrupted, resume with `npm run setup-wizard -- --resume`. Progress is checkpointed per project at `~/.vibe44/setup-wizard/{projectHash}.json` (API keys are never persisted).

Everything beyond Supabase is optional. The app gracefully degrades — payments, AI, email, analytics, voice features activate only when configured.

### Optional Services

| Service       | Env Var                                                          | Setup                                                                    |
| :------------ | :--------------------------------------------------------------- | :----------------------------------------------------------------------- |
| Payments      | `PAYMENT_PROVIDER` + keys                                        | [PAYMENTS.md](../architecture/PAYMENTS.md)                               |
| AI Chat       | `AI_PROVIDER` + provider key                                     | [AI_AND_VOICE.md](../ai/AI_AND_VOICE.md)                                 |
| Voice         | `VOICE_PROVIDER` + provider key                                  | [AI_AND_VOICE.md](../ai/AI_AND_VOICE.md)                                 |
| Email         | `EMAIL_PROVIDER` + provider key                                  | [EMAIL.md](../architecture/EMAIL.md)                                     |
| Rate Limiting | `UPSTASH_REDIS_REST_URL` + token                                 | [console.upstash.com](https://console.upstash.com/redis)                 |
| Analytics     | `NEXT_EXTERNAL_ANALYTICS_PROVIDER` + provider env vars + consent | [CUSTOMIZATION.md](./CUSTOMIZATION.md#analytics-universal-adapter)       |
| Errors        | `SENTRY_DSN`                                                     | [sentry.io](https://sentry.io)                                           |

## 3. Database

```bash
npm run db:push
```

Creates the current Supabase SQL schema: 32 tables, indexes, RLS policies, SQL functions, and pgvector support. If you choose the setup wizard's database push path, it installs Supabase CLI (`supabase@latest`) as a devDependency with the detected package manager, runs `supabase db push --dry-run`, then runs `supabase db push` only after the dry-run succeeds. The standalone `npm run db:push` command uses Drizzle Kit. See [DATABASE.md](../architecture/DATABASE.md).

### Apply RLS

Run `supabase/schema.sql` in Supabase Dashboard → SQL Editor. Enables Row-Level Security.

## 4. Super-Admin Account

1. `npm run dev`
2. Navigate to `http://localhost:3000/signup`, create account
3. Verify email (check Supabase Auth dashboard if needed)
4. Promote to super-admin:

```sql
-- Supabase SQL Editor
UPDATE profiles SET role = 'super-admin' WHERE email = 'your@email.com';
```

> [!IMPORTANT]
> **Important**
> Role value is `'super-admin'` (hyphenated). `'admin'` and `'super_admin'` do NOT work.


## 5. Run

```bash
npm run dev
```

`http://localhost:3000`

### Key URLs

| URL               | Purpose                |
| :---------------- | :--------------------- |
| `/`               | Landing page           |
| `/login`          | Sign in                |
| `/signup`         | Create account         |
| `/dashboard`      | Dashboard              |
| `/billing`        | Subscriptions          |
| `/super-admin`    | Admin panel            |
| `/system`         | System status          |
| `/docs`           | Docs (Fumadocs)        |
| `/api-references` | API reference (Scalar) |

## 6. Commands

```bash
# Dev
npm run dev          # Dev server
npm run build        # Production build
npm run start        # Production server
npm run type-check   # Application + setup-wizard TypeScript validation

# Database
npm run db:push      # Push schema
npm run db:generate  # Migration SQL
npm run db:studio    # Drizzle Studio

# AI Assistants
python -m graphify update . # Refresh Graphify AST

# Testing
npm run test         # Unit (Vitest)
npm run test:e2e     # E2E (Playwright)

# i18n
npx tsx scripts/find-missing-locale-keys.ts   # Missing keys
npx tsx scripts/find-missing-translations.ts  # Parity check
```

## 7. Remove Mock Data

Demo data populates the dashboard out of the box. When ready:

**Quick:** Keep `NEXT_PUBLIC_USE_MOCK_DATA=false` in `.env.local` and production environment variables.

**Full:** Follow `/remove-mock-data` workflow.

> Mock data only appears when tables are empty. Real data auto-replaces it.

---

## ➡️ What's Next?

| Goal               | Read                                                               |
| :----------------- | :----------------------------------------------------------------- |
| AI Agent Setup     | `AGENTS.md`, `CLAUDE.md`, [GRAPHIFY.md](../ai/GRAPHIFY.md)         |
| Architecture       | [ARCHITECTURE.md](../architecture/ARCHITECTURE.md)                 |
| Branding & theming | [CUSTOMIZATION.md](./CUSTOMIZATION.md)                             |
| Payments           | [PAYMENTS.md](../architecture/PAYMENTS.md)                         |
| Email              | [EMAIL.md](../architecture/EMAIL.md)                               |
| Deploy             | [DEPLOYMENT.md](../operations/DEPLOYMENT.md)                       |
| Add features       | [WORKFLOWS.md](../operations/WORKFLOWS.md)                         |
| Security audit     | [SECURITY_AUDIT.md](../security/SECURITY_AUDIT.md)                 |

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
