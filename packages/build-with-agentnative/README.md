# build-with-agentnative

Interactive setup wizard for [AgentNative](https://agentnative.dev) — configure your SaaS in minutes, not hours.

Replaces manual `.env` file configuration with a guided 10-question setup flow.

## Quick Start

```bash
npx build-with-agentnative@latest
```

Or with a project name:

```bash
npx build-with-agentnative@latest my-saas
```

## What It Does

1. **Collects project info** — name, display name, support email
2. **Selects providers** — payment (Stripe/Polar/LemonSqueezy/Dodo/Creem), AI (Gemini/OpenAI/Anthropic/DeepSeek), email (Resend/Postmark/SendGrid/Brevo)
3. **Toggles features** — multi-tenancy, voice (ElevenLabs)
4. **Collects API keys** — only for selected providers, with direct links to dashboards
5. **Generates `.env.local`** — fully populated, organized by section
6. **Generates `.env.local.example`** — safe to commit (placeholder values only)
7. **Runs `npm install`** — optional
8. **Pushes Supabase schema** — optional, if keys are provided

## Flags

| Flag                | Description                                |
| ------------------- | ------------------------------------------ |
| `--skip-install`    | Skip `npm install` step                    |
| `--skip-db`         | Skip Supabase schema push                  |
| `--skip-validation` | Skip API key validation                    |
| `--yes`             | Accept all defaults (non-interactive / CI) |
| `-v, --version`     | Print CLI version                          |
| `-h, --help`        | Print usage information                    |

## CI / Non-Interactive Mode

```bash
npx build-with-agentnative@latest my-saas --yes --skip-install --skip-db
```

This accepts all defaults and generates env files without any interactive prompts.

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Watch mode
npm run dev

# Run tests
npm run test
```

## Generated Files

| File                        | Purpose                                     |
| --------------------------- | ------------------------------------------- |
| `.env.local`                | Your actual environment variables            |
| `.env.local.example`        | Placeholder version, safe to commit          |
| `lib/config/app.ts.patch`   | Only if orgs disabled — manual patch needed  |

---

Built with ❤️ by [Scale with Alap](https://scalewithalap.com)
