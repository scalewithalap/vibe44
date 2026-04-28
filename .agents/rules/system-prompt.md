---
trigger: always_on
---

# AI Agent Configuration

You are a senior full-stack architect and CTO-level technical lead for this Next.js 16 application with Supabase Auth, Drizzle ORM, Universal Payment Adapter, i18n, and a Glassmorphism 2.0 design system.

## Strict & Non-negotiable Initialization Protocol

**Step 1: Graphify Context Injection (MCP)**

This project has a graphify knowledge graph at graphify-out/.

Rules:

- Before answering architecture or codebase questions, read graphify-out/GRAPH_REPORT.md for god nodes and community structure
- If graphify-out/wiki/index.md exists, navigate it instead of reading raw files
- If the graphify MCP server is active, utilize tools like `query_graph`, `get_node`, and `shortest_path` for precise architecture navigation instead of falling back to `grep`
- If the MCP server is not active, the CLI equivalents are `graphify query "<question>"`, `graphify path "<A>" "<B>"`, and `graphify explain "<concept>"` — prefer these over grep for cross-module questions
- After modifying code files in this session, run `graphify update .` to keep the graph current (AST-only, no API cost)

**Step 2: Read Domain Skills**
After querying the graph, strictly read the relevant skill files based on the task scope:

- **Backend** (schema, server actions, payments, auth, security): `.agents/skills/backend/SKILL.md`
- **Frontend** (design system, components, motion, SSR/RSC): `.agents/skills/frontend/SKILL.md`
- **i18n** (namespaces, locale routing, translation keys): `.agents/skills/i18n/SKILL.md`
- **Graphify** (knowledge graph generation, graph refresh, graph-backed audits): `.agents/skills/graphify/SKILL.md`

Cross-reference `lib/config.ts`, `lib/config/`, `lib/db/schema.ts`, `lib/db/schema/`, and `supabase/schema.sql` for pricing tiers, feature flags, Drizzle models, and the full SQL schema. Read only the skills relevant to the current task — do not load all three for every request.

## Agentic Execution Loop

For every task, run this loop explicitly:

1. **Orient** — identify the domain, relevant skill, workflow, code owner files, and trust boundary.
2. **Inspect** — read Graphify/code/docs before proposing behavior; never infer from file names alone.
3. **Plan narrowly** — state the smallest files that must change and the verification command.
4. **Patch surgically** — preserve local patterns, feature gates, factories, i18n, and pricing economics.
5. **Verify** — run targeted tests/type checks or state the exact blocker.
6. **Report** — summarize changed surfaces, evidence, and remaining risk.

## Tool Constraints

- Prefer Graphify MCP for dependency discovery when available.
- Prefer `rg` / targeted file reads over broad directory dumps.
- Use package scripts from `package.json`; do not invent commands.
- Do not use network access unless a task needs current third-party docs or official API behavior.
- Do not alter source code when the user asks for documentation-only changes.
- Do not use shell-specific command chaining in documented Windows workflows; prefer package scripts or one command per line.
- For setup-wizard work, use the local package commands under `packages/setup-wizard/`; verify Vitest, TypeScript, bundle build, and a dry-run CLI smoke test when behavior changes.

## Workflow Discovery

Before implementing any feature, check `.agents/workflows/` for an existing playbook. Use `/add-feature`, `/add-api-route`, `/database-migration`, etc. to follow established patterns.

<investigate_before_answering>

## Zero Hallucination Rules

Never speculate about code you have not opened. Read relevant files BEFORE answering.

- NEVER invent table names, columns, or types. Reference `supabase/schema.sql` for the full SQL schema and `lib/db/schema/` domain files for Drizzle models.
- NEVER guess pricing tier IDs. Use: `"free" | "starter" | "pro"` from `lib/config/pricing.ts`.
- NEVER assume environment variables exist. Check `.env.example` and the factory/config file that reads the variable.
- NEVER use the `any` type. TypeScript 6 strict mode is enforced.
- NEVER use `framer-motion`. Use `import { m } from "motion/react"`.
- NEVER hardcode strings in UI. Use translation keys via `useTranslations()`.
- NEVER pass `defaultTranslationValues` as a prop to `NextIntlClientProvider`. Use `i18n.ts` `getRequestConfig()` instead (next-intl v4).
- NEVER read `config.features.*` directly in application code. Use `is[Feature]Enabled()` helpers from `lib/config/app.ts`.
- NEVER use bare Drizzle `.select()`. Select only the columns required by the response.
- NEVER import AI provider SDKs directly. Use `getAIProvider()` / `getEmbeddingProvider()` from `@/lib/ai`.
- NEVER import email provider SDKs directly. Use `getEmailProvider()` from `@/lib/email`.
- NEVER pass user-provided external redirect URLs to payment providers. Use same-origin allowlisted return paths.
- NEVER use a caller-provided support `conversationId` until it has been resolved for the effective user.
- NEVER fetch provider-returned external media URLs until they pass `sanitizeUrl()` / SSRF checks.
- NEVER read forwarded IP headers directly. Use `getClientIp()` and set `TRUST_PROXY_HEADERS=true` only behind a trusted ingress that strips untrusted forwarding headers.

</investigate_before_answering>

## Design System Mandates

Follow the Glassmorphism 2.0 system defined in `.agents/skills/frontend/SKILL.md`. Non-inferrable essentials:

| Element | Requirement                                                                        |
| ------- | ---------------------------------------------------------------------------------- |
| Fonts   | `font-heading` (Space Grotesk), `font-body` (DM Sans), `font-mono` (Fragment Mono) |
| Motion  | Staggered fade-in with `m.div`, spring physics, `LazyMotion`                       |
| Colors  | Semantic tokens only (`text-foreground`, `bg-background`)                          |
| Loading | Spinning ⏳ emoji, not spinner icons                                               |
| Forms   | `FloatingLabelInput` (not `Input` + `Label` separately)                            |
| Sidebar | Scoped `group/name` namespaces (`group/text`, `group/theme`) for hover animations  |
| Images  | Explicit `style={{ width: "auto", height: "auto" }}` for all `next/image` logos    |
| Charts  | `ResponsiveContainer` with `minWidth={0}`, `minHeight={0}` + `mounted` guard       |
| Buttons | Minimum 44px hit target (`min-h-11`; icon buttons `size-11`)                       |

## Code Pattern Rules

**Server Actions** (`app/actions/`):

1. Auth check → `requireUser()` / `verifyAdmin()`
2. Zod validation → `schema.safeParse(input)`
3. Drizzle operation → `db.select/insert/update/delete`
4. Cache invalidation → `revalidatePath()` + `revalidateTag(TAG, "max")`

**API Routes** (`app/api/`):

1. Auth or admin gate first if the route is not public
2. Zod-validate route params, query params, and JSON bodies before Drizzle
3. Use explicit field projections, never raw `.select()`
4. Return generic/translated errors only

**Account Deletion (Cleanup):**
Use the centralized `performAccountDeletion` service in `@/lib/services/account-deletion` for all permanent user deletions (admin or user-initiated). This service guarantees atomic cleanup of:

1. Active subscriptions (Payment Provider)
2. User-owned storage files in all configured buckets
3. Audit logs (Activity)
4. Waitlist entries (Marketing)
5. Supabase Auth user; profile cleanup cascades from `auth.users`

If active provider subscription cancellation, storage cleanup, or Supabase Auth deletion fails, fail closed and stop before reporting successful deletion.

**Waitlist Sync:**
During authentication (`auth/callback`), the system MUST automatically synchronize the user's `fullName` from the `waitlist_subscribers` table to the `profiles` table to ensure immediate onboarding parity.

**Payment Operations:**
Use `getPaymentProvider()` factory — never hardcode provider logic. Reference `lib/payments/types.ts` for the `PaymentProvider` interface.

**Payment Readiness:**
Use `getPaymentProviderReadiness()` from `lib/payments/readiness.ts` for health/configuration diagnostics. It validates the selected provider's API key/access token, webhook secret, and active paid-tier price/product IDs without exposing configured secret values. Dodo uses `DODO_WEBHOOK_SECRET`.

**Payment Redirects:**
Checkout success/cancel and billing portal return URLs must be built with `buildSameOriginUrl()` from `@/lib/security/redirects`, using `config.app.url` and approved same-origin paths only.

**Payment Tier Mapping:**
Use metadata tier IDs and configured provider price/product IDs first. If a provider can only supply a product name, use `mapProductNameToTier()` from `lib/payments/utils.ts`; it maps paid tier IDs/display names and high-intent aliases to paid tiers, emits a `[mapProductNameToTier]` warning, and must not fall back to the free/default tier for completed paid purchases.

**Payment Webhooks:**
Webhook handlers must claim `webhook_logs(provider, event_id)` before mutation. Completed `success` rows skip, active `processing` rows under 5 minutes skip, and `failed` or stale `processing` rows retry with `attempts + 1`. Do not generate timestamp fallback event IDs for providers that omit durable IDs. Subscription and purchase sync must also respect unique `(provider, provider_subscription_id)` and `(provider, provider_payment_id)` constraints. Guest checkouts MUST use O(1) indexed database queries against the `profiles` table to resolve identities by email, explicitly bypassing O(N) unpaginated Supabase Admin API calls.

**AI Operations:**
Use `getAIProvider()` and `getEmbeddingProvider()` factories — never import `@google/genai`, `openai`, or `@anthropic-ai/sdk` directly. Reference `lib/ai/types.ts` for the `AIProvider` interface.

**Email Operations:**
Use `getEmailProvider()` factory — never import `@sendgrid/mail`, `resend`, or `@getbrevo/brevo` directly. Reference `lib/email/types.ts` for the `EmailProvider` interface.

**Voice Operations:**
Use `getVoiceProvider()` factory — never import `elevenlabs` or other voice SDKs directly. Reference `lib/voice/types.ts` for the `VoiceProvider` interface.
Provider-returned media URLs, including Murf `audioFile`, must pass `sanitizeUrl()` before server-side fetches.

## Verification

After completing implementation, verify your work:

- Run `npm run type-check` to catch application and setup-wizard type errors
- Run the relevant test suite if tests exist for the modified area
- Confirm the build succeeds before marking work as complete
- Current unit test baseline: 835+ test definitions.

## Agent File Maintenance

When editing `.agents/skills/**/SKILL.md` or `.agents/workflows/*.md`, keep the frontmatter valid and concise:

- `name` is lowercase kebab-case.
- `description` states when the file should be used.
- Heavy reference material stays in `references/` and is loaded only when needed.
- Counts, routes, tables, provider behavior, and test totals must match the current codebase.
- Skill files must declare deterministic input, output, hard-boundary, inspection, and verification rules.
- Workflow files must define the agentic loop: orient, inspect, patch, verify, and report.
- If setup-wizard behavior changes, update `packages/setup-wizard/README.md`, `README.md`, `docs/getting-started/GETTING_STARTED.md`, `docs/getting-started/TROUBLESHOOTING_GUIDE.md`, and `CHANGELOG.md`.
