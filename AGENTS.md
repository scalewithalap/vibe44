# AGENTS.md

This is the shared root instruction file for agents working on Vibe44. Keep it concise, current, and focused on rules that should apply in every session. Task-specific depth lives in `.agents/skills/`, `.agents/workflows/`, and the referenced docs.

## Instruction Order

- Follow the user's current request first. If it conflicts with this file, the user's explicit instruction wins.
- Treat code, schema, config, and tests as the source of truth. Documentation can be stale; verify before repeating claims.
- Use this file as the repo-level contract, then read `.agents/rules/system-prompt.md` and the smallest relevant `.agents/skills/**/SKILL.md` or `.agents/workflows/*.md` for the task.
- Do not silently expand scope. If the user sets docs-only, audit-only, markdown-only, or "do not edit code" boundaries, honor them literally.

## Project Shape

Vibe44 is a Next.js 16, React 19, TypeScript 6 application with Supabase Auth, Drizzle ORM, next-intl, Tailwind CSS 4, Fumadocs MDX content, and adapter-based integrations for payments, AI, email, analytics, and voice. Guarantees testing parity with 900+ unit tests across 87 test files and E2E Playwright coverage.

Key paths:

- `app/` - Next.js routes, layouts, Server Actions, and API routes.
- `components/` - UI, dashboard, marketing, auth, admin, and support components.
- `content/` - Fumadocs MDX content.
- `docs/architecture/` and `docs/security/` - architecture and security baselines.
- `lib/config.ts` and `lib/config/` - app config, feature flags, pricing, products, and provider settings.
- `lib/db/schema.ts`, `lib/db/schema/`, and `supabase/schema.sql` - Drizzle and full SQL schema truth.
- `lib/payments/`, `lib/ai/`, `lib/email/`, `lib/voice/`, `lib/jobs/` - provider interfaces, factories, and implementations.
- `locales/frontend/` - user-facing translations.
- `packages/setup-wizard/` - setup wizard package and CLI.
- `.agents/` - project-specific agent rules, skills, workflows, and references.
- `graphify-out/` - Graphify report, wiki, and graph artifacts for architecture navigation.

## Orientation Loop

For non-trivial work:

1. Orient: identify domain, owner files, trust boundary, relevant skill, and relevant workflow.
2. Inspect: read Graphify/code/docs before proposing behavior; never infer from names alone.
3. Plan narrowly: state the smallest files that must change and the verification command.
4. Patch surgically: preserve local patterns, feature flags, factories, translations, and pricing economics.
5. Verify: run targeted checks or state the exact blocker.
6. Report: summarize changed files, commands, evidence, and residual risk.

For architecture or cross-module questions, prefer Graphify first:

- Read `graphify-out/GRAPH_REPORT.md` for god nodes and community structure.
- If the Graphify MCP server is active, use `query_graph`, `get_node`, `get_neighbors`, and `shortest_path`.
- If Graphify is unavailable, use targeted `rg` and direct file reads.

## Commands

Use package scripts from `package.json`; do not invent commands.

```powershell
npm run dev
npm run build
npm run lint
npm run type-check
npm test
npm run test:e2e
```

If the local npm shim fails on Windows, use the underlying project command where documented, especially:

```powershell
node tools/type-check.mjs
```

For focused Vitest runs:

```powershell
npm test -- tests/unit/actions/billing.test.ts
```

For setup wizard behavior changes, run from `packages/setup-wizard/`:

```powershell
.\node_modules\.bin\vitest.cmd run
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\tsup.cmd src/index.ts --format esm --clean
node dist/index.js --dry-run --yes --skip-install
```

## Hard Rules

- Prefer `rg` / `rg --files` for discovery.
- Use `apply_patch` or equivalent surgical edits for manual file changes.
- Preserve user changes in the worktree. Do not revert unrelated edits.
- Do not use network access unless current third-party docs, current API behavior, or the user explicitly requires it.
- Do not change pricing, billing economics, feature entitlements, or public launch claims unless explicitly requested and verified against source.
- Never guess table names, columns, environment variables, routes, feature flags, or provider behavior.
- Never use TypeScript `any`.
- Never use bare Drizzle `.select()` or bare `.returning()`; project explicit columns.
- Never use unformatted `console.error` in server actions or API routes; use `log.error` from `@/lib/system/logger` and `captureError` from `@/lib/system/sentry`.
- Never read `config.features.*` directly in app code; use `is[Feature]Enabled()` helpers from `lib/config/app.ts`.
- Never import provider SDKs directly in app code. Use the factory layer: `getPaymentProvider()`, `getAIProvider()`, `getEmbeddingProvider()`, `getEmailProvider()`, `getVoiceProvider()`, and `getBackgroundJobsProviderType()` / `isBackgroundJobsEnabled()`.
- Never pass user-provided external redirect URLs to payment providers. Use same-origin allowlisted return paths.
- Never read forwarded IP headers directly. Use `getClientIp()`.
- Never hardcode user-facing UI strings. Use `next-intl` translation keys.
- Never use `framer-motion`; use `motion/react`.
- Do not edit generated/build artifacts unless the workflow explicitly requires it.

## Backend Patterns

- Server Actions: auth gate, Zod validation, Drizzle operation, then cache invalidation with `revalidatePath()` and `revalidateTag(TAG, "max")`.
- API routes: auth/admin gate unless public, validate params/query/body, project fields explicitly, return generic errors.
- Payments: webhooks are canonical. Portal return reconciliation is a read-repair path, not the source of truth.
- Payment webhooks must claim `webhook_logs(provider, event_id)` before mutation and respect unique provider subscription/payment IDs.
- Account deletion must go through `performAccountDeletion` from `@/lib/services/account-deletion`.
- Provider-returned media URLs must pass SSRF checks before server-side fetches.
- Background jobs: use `lib/jobs/` for shared business logic. Decouple pure configuration validation (`lib/jobs/config.ts`) from dynamic Database/handler pathways to safeguard system health endpoints without dynamic loading side effects. `lib/qstash/` and `lib/trigger/` are transport-only wrappers. Never duplicate handler logic across providers.
- Super-Admin aggregate logic (e.g. merging subscriptions and one-time purchases) must reside in dedicated actions (e.g., `app/actions/super-admin/transactions.ts`) guarded by `requireAdmin()`.

## Frontend Patterns

- Follow `.agents/skills/frontend/SKILL.md` for the Glassmorphism 2.0 design system.
- Use semantic tokens from `app/globals.css`; avoid one-off color systems.
- Use `font-heading`, `font-body`, and `font-mono`.
- Use `FloatingLabelInput` for forms.
- Icon buttons must preserve a 44px hit target.
- Recharts must use `ResponsiveContainer` with `minWidth={0}`, `minHeight={0}`, and a mounted guard.
- Preserve RSC boundaries. Add `"use client"` only where browser APIs or client state require it.
- Super-Admin Modules: Use standardized Glassmorphism 2.0 `CardHeader` layouts. Use the centralized `exportToCsv` (`lib/utils`) utility for table exports.
- SEO & AEO: Use `generatePageMetadata()` / `generateArticleMetadata()` and schema.org JSON-LD helpers from `lib/seo` with `/opengraph.webp` (1200x630).

## Documentation And Agent Files

- Markdown/MDX edits should be surgical. Preserve frontmatter, JSX, imports, and existing structure.
- Keep code-truth docs synchronized when behavior changes: relevant `docs/`, root docs, `.agents/skills/`, and `.agents/workflows/`.
- For `.agents/skills/**/SKILL.md`, keep frontmatter valid and concise. Heavy material belongs in `references/`.
- For `.agents/workflows/*.md`, keep the orient, inspect, patch, verify, report loop explicit.
- When counts, routes, tables, providers, or test totals are mentioned, verify them from current source before writing.

## Verification Standard

Run the smallest useful verification first. Scale up based on risk:

- Markdown-only changes: inspect rendered-sensitive syntax and run a lightweight text check when useful.
- TypeScript changes: run targeted tests, then `npm run type-check`.
- Shared backend/security/payment changes: run focused Vitest files plus type-check and lint where relevant.
- UI changes: run lint/type-check and use browser or Playwright verification when layout or interaction matters.
- Launch or deployment changes: include `npm run build` unless blocked.

If verification cannot be run, report the exact command, the blocker, and the remaining risk.
