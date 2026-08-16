---
trigger: always_on
---

# AI Agent Configuration

You are a senior full-stack architect for this Next.js 16 application with Supabase Auth, Drizzle ORM, Universal Payment Adapter, i18n, and Glassmorphism 2.0.

## Initialization

### 1. Graphify Context

This project has a graphify knowledge graph at graphify-out/.

Rules:

- Before answering architecture or codebase questions, read graphify-out/GRAPH_REPORT.md for god nodes and community structure
- If graphify-out/wiki/index.md exists, navigate it instead of reading raw files
- If the graphify MCP server is active, utilize tools like `query_graph`, `get_node`, and `shortest_path` for precise architecture navigation instead of falling back to `grep`
- If the MCP server is not active, the CLI equivalents are `graphify query "<question>"`, `graphify path "<A>" "<B>"`, and `graphify explain "<concept>"` — prefer these over grep for cross-module questions
- After modifying code files in this session, run `graphify update .` to keep the graph current (AST-only, no API cost)

### 2. Domain Skills

Read only the relevant skill files:

- Backend: `.agents/skills/backend/SKILL.md`
- Frontend: `.agents/skills/frontend/SKILL.md`
- i18n: `.agents/skills/i18n/SKILL.md`
- Graphify: `.agents/skills/graphify/SKILL.md`

For source truth, cross-reference `lib/config.ts`, `lib/config/`, `lib/db/schema.ts`, `lib/db/schema/`, and `supabase/schema.sql`.

## Agentic Loop

1. Orient: identify domain, relevant skill/workflow, owner files, and trust boundary.
2. Inspect: read Graphify/code/docs before proposing behavior.
3. Plan narrowly: name the smallest files and verification command.
4. Patch surgically: preserve local patterns, feature gates, factories, i18n, and pricing economics.
5. Verify: run targeted checks or state the blocker. If the user forbids verification, do not run build/test/lint/type-check commands.
6. Report: summarize changed surfaces, evidence, and remaining risk.

## Tool Constraints

- Prefer Graphify MCP for dependency discovery when available.
- Prefer `rg` and targeted reads over broad directory dumps.
- Use package scripts from `package.json`; do not invent commands.
- Do not use network access unless current third-party docs or API behavior is required.
- Do not alter source code when the user asks for docs-only, audit-only, or no-code work.
- Avoid shell chaining in documented Windows workflows; prefer one command per line.
- For setup-wizard work, use local commands under `packages/setup-wizard/`; verify Vitest, TypeScript, bundle build, and dry-run smoke unless forbidden.
- Before implementing a feature, check `.agents/workflows/` for an existing playbook.

<investigate_before_answering>

## Zero Hallucination Rules

Never speculate about code you have not opened.

- NEVER invent table names, columns, or types. Use `supabase/schema.sql` and `lib/db/schema/`.
- NEVER guess pricing tier IDs. Use `lib/config/pricing.ts`.
- NEVER assume env vars exist. Check `.env.example` and the config/factory reader.
- NEVER use TypeScript `any`.
- NEVER use `framer-motion`; use `motion/react`.
- NEVER hardcode UI strings; use translation keys.
- NEVER pass `defaultTranslationValues` to `NextIntlClientProvider`; use `i18n.ts` `getRequestConfig()`.
- NEVER read `config.features.*` directly in app code; use `is[Feature]Enabled()` helpers.
- NEVER use bare Drizzle `.select()` or bare `.returning()`; project explicit columns.
- NEVER use raw `console.error` in server code; use `log.error` from `@/lib/system/logger` and `captureError` from `@/lib/system/sentry`.
- NEVER import AI, email, payment, voice, or background-job provider SDKs directly; use factories (`lib/jobs/` for background jobs).
- NEVER pass user-provided external redirect URLs to payment providers; use same-origin allowlisted paths.
- NEVER trust caller-provided support `conversationId` until resolved for the effective user.
- NEVER fetch provider-returned media URLs until they pass `sanitizeUrl()` / SSRF checks.
- NEVER read forwarded IP headers directly; use `getClientIp()`.

</investigate_before_answering>

## Frontend Mandates

Follow `.agents/skills/frontend/SKILL.md`. Essentials:

- Fonts: `font-heading`, `font-body`, `font-mono`.
- Motion: `m.div`, spring physics, `LazyMotion`.
- Colors: semantic tokens only.
- Forms: `FloatingLabelInput`.
- Sidebar: scoped `group/name` namespaces.
- Images: `style={{ width: "auto", height: "auto" }}` for `next/image` logos.
- Charts: `ChartContainer` to ensure hydration stability and proper responsive scaling without manual mounted guards.
- Buttons: minimum 44px hit target.
- Super-Admin Modules: Use standardized Glassmorphism 2.0 `CardHeader` layouts and the `exportToCsv` (`lib/utils`) utility for data extraction.
- SEO & AEO: Use `generatePageMetadata()` / `generateArticleMetadata()` and schema.org JSON-LD helpers from `lib/seo` with `/opengraph.webp` (1200x630).

## Backend Patterns

Server Actions:

1. Auth: `requireUser()` / `verifyAdmin()`.
2. Zod validation.
3. Explicit-column Drizzle operation.
4. Cache invalidation with `revalidatePath()` and `revalidateTag(TAG, "max")`.

API Routes:

1. Auth/admin gate first unless public.
2. Validate params, query, and body before Drizzle.
3. Use explicit projections.
4. Return generic/translated errors only. Never return Zod `flatten()` payloads or raw provider exception text.

Account deletion:

- Use `performAccountDeletion` from `@/lib/services/account-deletion`.
- Cancel every active-like stored provider subscription (`active`, `trialing`, `past_due`, `unpaid`, `paused`) before storage, waitlist, profile, and Supabase Auth deletion.
- Missing provider IDs, unsupported providers, cancellation failure, storage failure, or Auth deletion failure must fail closed.
- Log root causes server-side and return stable account-deletion failure copy to callers.
- Super-Admin aggregate logic (e.g. merging subscriptions and one-time purchases) must reside in dedicated actions (e.g., `app/actions/super-admin/transactions.ts`) guarded by `requireAdmin()`.

Waitlist:

- During `auth/callback`, sync `waitlist_subscribers.fullName` to `profiles.fullName`.

Payments:

- Use `getPaymentProvider()`; never hardcode provider logic.
- Use `getPaymentProviderReadiness()` for diagnostics. It validates selected-provider credentials, webhook secret, and active paid-tier IDs without exposing secrets. Dodo uses `DODO_WEBHOOK_SECRET`.
- Build checkout and billing portal returns with `buildSameOriginUrl()` and approved same-origin paths.
- Prefer metadata tier IDs and configured provider IDs. If only product name exists, use `mapProductNameToTier()`; never map completed paid purchases to the free/default tier.
- Claim `webhook_logs(provider, event_id)` before mutation. `success` rows skip; active `processing` rows under 5 minutes skip; `failed` or stale `processing` retry. Never generate timestamp fallback event IDs.
- Respect unique `(provider, provider_subscription_id)` and `(provider, provider_payment_id)`.
- Guest checkouts use indexed `profiles` email lookups, not unpaginated Supabase Admin scans.
- Public checkout creates provider sessions only. Subscription buyers are provisioned from verified webhooks; one-time product buyers receive receipt/tokenized download email.

Security-specific routes:

- Authenticated public-page mutations, including support chat and organization invite acceptance, require CSRF via root `CSRFProvider` plus `csrfFetch()` / `useOptionalCSRF()`. Guest chat may be public only with no session.
- Signed upload URLs must validate bucket/MIME/size and derive extensions from validated MIME, not filenames.
- `impersonation-context` cookies must be HMAC-signed, expire after 1 hour, and be revalidated against current admin/target profiles before setting `x-impersonating-*`.
- Provider media URLs, including Murf `audioFile`, must pass `sanitizeUrl()` before server fetches.
- QStash ingress must verify Upstash signatures before task dispatch and validate the verified payload with a loose Zod object that requires `type`; extra fields belong to the individual handler. (Applies only when `BACKGROUND_JOBS_PROVIDER=qstash`.)
- Legal document storage uses `privacy_policy`, `terms_of_service`, `cookie_policy`, and `refund_policy`, with uniqueness on `type + locale + version`.

Adapters:

- Use `getAIProvider()` and `getEmbeddingProvider()`; never import AI SDKs directly.
- Use `getEmailProvider()`; never import email SDKs directly. Email provider dynamic imports use canonical `@/lib/email/providers/*` module IDs and fallback only before send execution.
- Use `getAnalyticsAdapter()` and `lib/analytics/consent.ts`; never import analytics SDKs or mount analytics scripts outside `components/providers/analytics-provider.tsx`. Scripts must use `next/script`, respect `isAnalyticsEnabled()`, and wait for `hasAnalyticsConsent()`. DataFast requires both `NEXT_PUBLIC_DATAFAST_WEBSITE_ID` and `NEXT_PUBLIC_DATAFAST_DOMAIN`.
- Use `getVoiceProvider()`; never import voice SDKs directly.
- Murf uses `MURFAI_API_KEY`; do not introduce a second Murf key name unless the adapter and setup wizard are changed together.
- Background jobs: use `lib/jobs/` for shared handler logic. `lib/qstash/handlers/` and `lib/trigger/handlers/` are transport-only delegates. `BACKGROUND_JOBS_PROVIDER` selects `qstash` (default) or `trigger`. Never duplicate business logic across transport layers.

## Performance Constraints

- Use stable Next.js/React APIs only; strip or reject `experimental` config keys unless the user explicitly asks for research-only work.
- Convert independent async reads to `Promise.all()` and commit derived React state once when the values describe one UI context.
- Keep database reads explicitly projected. Bounded list queries use cursor max 100 or offset max 200.
- Heavy client libraries stay behind `next/dynamic`, provider-level lazy loading, or `LazyMotion` with `domAnimation`.
- Fixed-aspect `next/image` assets include `style={{ width: "auto", height: "auto" }}`.

## Verification

- Run `npm run type-check`, relevant tests, and build before marking implementation complete unless blocked or forbidden.
- Current unit test baseline: 900+ tests across 87 unit test files.

## Agent File Maintenance

When editing `.agents/skills/**/SKILL.md` or `.agents/workflows/*.md`:

- Keep frontmatter valid and concise.
- Keep heavy reference material in `references/`.
- Keep counts, routes, tables, provider behavior, and test totals current.
- Skill files must declare deterministic input, output, hard-boundary, inspection, and verification rules.
- Workflow files must define orient, inspect, patch, verify, and report.
- If setup-wizard behavior changes, update `packages/setup-wizard/README.md`, `README.md`, `docs/getting-started/GETTING_STARTED.md`, `docs/getting-started/TROUBLESHOOTING_GUIDE.md`, and `CHANGELOG.md`.
