# ⚡ God-Level Prompts

> Copy-paste prompts for AI coding assistants. Each injects exact architectural context to produce correct, pattern-consistent code. Zero prompt engineering required — context injection is built in.

## 🔧 How to Use

1. **Paste the Master System Prompt** into your AI IDE's custom instructions (Cursor Rules, `.cursorrules`, Windsurf Rules, etc.)
2. **Copy any workflow prompt** below and paste into AI chat
3. **Fill in `[BRACKETS]`** with your requirements
4. The prompt handles context loading, pattern enforcement, verification

---

## ⚡ Quick Jump

| I want to...        | Use this                                                   |
| :------------------ | :--------------------------------------------------------- |
| Build a feature     | [The Feature Builder](#-the-feature-builder)               |
| Add/switch payments | [The Payment Integrator](#-the-payment-integrator)         |
| Create a component  | [The UI Architect](#-the-ui-architect)                     |
| Debug an issue      | [The Bug Hunter](#-the-bug-hunter)                         |
| Security review     | [The Security Auditor](#-the-security-auditor)             |
| Sync docs           | [The Documentation Guardian](#-the-documentation-guardian) |
| Optimize perf       | [The Performance Engineer](#-the-performance-engineer)     |
| Build an API        | [The API Architect](#-the-api-architect)                   |
| Add translations    | [The i18n Translator](#-the-i18n-translator)               |
| Refactor safely     | [The Refactoring Engineer](#-the-refactoring-engineer)     |
| Write tests         | [The Testing Strategist](#-the-testing-strategist)         |
| White-label         | [The White-Label Rebrander](#-the-white-label-rebrander)   |
| Scale to prod       | [The Production Scaler](#-the-production-scaler)           |

---

## 🧠 Master System Prompt

> Paste into your AI IDE's custom instructions. Ensures every generation adheres to this codebase's architecture.

```text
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
```

---

## 🏗️ The Feature Builder

> **Workflow:** `.agents/workflows/add-feature.md` | **Framework:** CO-STAR

```text
## Context

This codebase: Next.js 16 App Router, Server Actions, Drizzle ORM (PostgreSQL/Supabase), Glassmorphism 2.0 design system, Universal Payment Adapter, i18n via next-intl.

## Objective

Build a complete full-stack feature: "[FEATURE NAME]"

The feature should: [DESCRIBE WHAT IT DOES, WHO USES IT, AND KEY BEHAVIORS]

## Style

Production-ready. TypeScript strict (zero `any`). JSDoc on all exports.
Follow existing patterns — read lib/db/schema/ and app/actions/ for conventions.

## Tone

Technical. Self-documenting code. No tutorial-style comments.

## Audience

Senior developers maintaining a production codebase.

## Response — Execute In Order

### Step 1: Schema

Read `.agents/skills/backend/SKILL.md` Section: "Database Schema"
Read existing domain files in `lib/db/schema/` for conventions.

Create the table in the appropriate domain file under `lib/db/schema/`:
- Table name: [TABLE_NAME]
- Columns: [LIST COLUMNS WITH TYPES]
- Foreign keys: Link to `profiles.id` if user-owned
- Indexes: Composite indexes matching expected query patterns
- Relations: Drizzle relations for type-safe joins
- Re-export from `lib/db/schema.ts`

### Step 2: Server Actions

Read `.agents/workflows/add-feature.md` for the 4-step pattern.

Create `app/actions/[feature-name].ts`:
1. "use server" directive
2. Zod validation schema (strict input types)
3. Auth check → `const user = await requireUser()` or `const admin = await verifyAdmin()`
4. Drizzle CRUD with ownership filter → `eq(table.userId, user.id)`
5. Return `{ success: boolean, data?: T, error?: string }`
6. `revalidatePath()` and `revalidateTag(..., "max")` on mutations

### Step 3: UI Components

Read `.agents/skills/frontend/SKILL.md` Sections: "Glass 2.0", "Motion Physics"

Create `components/[feature-name]/`:
- Main component → Crystal Card pattern with iridescent shine overlay
- Form → react-hook-form + zodResolver + FloatingLabelInput
- List → staggered `m.div` with containerVariants/itemVariants
- Empty state → illustration + CTA

Design tokens:
- Surface: `bg-white/5 backdrop-blur-2xl border border-white/10`
- Motion: `import { m } from "motion/react"` (NOT framer-motion)
- Colors: Semantic tokens only (no hardcoded colors)
- Loading: `<span className="animate-spin">⏳</span>`

### Step 4: Page & Navigation

Create `app/(protected)/dashboard/[feature-name]/page.tsx`:
- Server Component fetching data via Server Action
- Suspense boundary with skeleton loader
- `error.tsx` for error handling
- SEO: `generatePageMetadata()` with `noIndex: true`

Update `components/dashboard/layout/nav-main.tsx`:
- Add navigation item with appropriate Lucide icon

### Step 5: RLS Policies

Add to `supabase/schema.sql`:
- `ALTER TABLE [name] ENABLE ROW LEVEL SECURITY;`
- SELECT: `USING ((select auth.uid()) = user_id)`
- INSERT: `WITH CHECK ((select auth.uid()) = user_id)`
- UPDATE/DELETE: ownership verification
- Admin override: `EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')`

### Step 6: i18n

Read `.agents/skills/i18n/SKILL.md` for namespace routing.

Add keys to ALL 3 locale files simultaneously:
- `locales/frontend/en.ts` (English — source of truth)
- `locales/frontend/es.ts` (Spanish translation)
- `locales/frontend/fr.ts` (French translation)

Place keys in the correct sub-module (dashboard, navigation, common, etc.).

### Step 7: Verification

1. `npm run type-check` - type check
2. `npm run lint` — lint check
3. `npx tsx scripts/find-missing-translations.ts` — locale parity
4. Manual test in `npm run dev`
```

---

## 💳 The Payment Integrator

> **Workflow:** `.agents/workflows/add-payment-provider.md` | **Framework:** RTF

```text
## Role

Payment systems architect implementing the Universal Payment Adapter (Strategy Pattern).

## Task — Choose One:

### A: Switch Payment Provider

1. Change `PAYMENT_PROVIDER` in `.env.local`:
   PAYMENT_PROVIDER="stripe"  # or: polar, lemon-squeezy, dodo, creem

2. Configure provider-specific env vars (API keys, webhook secret).
3. Create products/prices in provider dashboard matching PRICING_TIERS in lib/config/pricing.ts.
4. Set webhook URL: `{YOUR_DOMAIN}/api/webhooks/{provider}`
5. Test: signup → checkout → webhook → subscription active.

### B: Add New Tier

Read `lib/config/pricing.ts`.

1. Add tier to PRICING_TIERS: `id` = key, prices in cents, limits, credits, rate limits
2. Update `PricingTierId` type union
3. Add env vars to `.env.example`
4. Verify pricing UI renders

### C: Add New Provider

Read `.agents/workflows/add-payment-provider.md`.

1. Create `lib/payments/providers/[provider].ts` implementing `PaymentProvider`
2. Implement: createCheckoutSession, createBillingPortalSession, handleWebhook, getSubscription, cancelSubscription
3. Register in `lib/payments/index.ts`
4. Create `app/api/webhooks/[provider]/route.ts`
5. HMAC-SHA256 signature verification
6. Add env vars to `.env.example`
7. Map product names in `lib/payments/utils.ts`

## Format

Full file paths. TypeScript with explicit types. Reference existing providers as patterns.
```

---

## 🎨 The UI Architect

> **Workflow:** `.agents/workflows/add-ui-component.md` | **Framework:** Chain-of-Thought

```text
## Step 1: Load Design System (Mandatory)

Read: .agents/skills/frontend/SKILL.md
Focus: "Glass 2.0 Surface System", "Motion Physics", "Implementation Checklist"

## Step 2: Define

Component Name: [COMPONENT_NAME]
Purpose: [WHAT IT DOES]
Location: components/[ui | dashboard | marketing | super-admin | auth | global]/

## Step 3: Apply Tokens

Surface (Crystal Card):
<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/5 hover:bg-white/10 transition-all duration-500">
  <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />
  <div className="relative z-10">{children}</div>
</div>

Motion (Staggered):
import { m } from "motion/react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

Typography: font-heading (bold, tracking-tight) | font-body (leading-relaxed) | font-mono (xs, uppercase)
Colors: ✅ text-foreground, bg-background | ❌ text-white, bg-black

## Step 4: Write

"use client";

import { m } from "motion/react";
import { cn } from "@/lib/utils";

interface [ComponentName]Props {
  className?: string;
  children?: React.ReactNode;
}

export function [ComponentName]({ className, children }: [ComponentName]Props) {
  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "relative overflow-hidden rounded-3xl",
        "border border-white/10 backdrop-blur-2xl bg-white/5",
        "hover:bg-white/10 transition-all duration-500",
        className
      )}
    >
      <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />
      <div className="relative z-10 p-6">{children}</div>
    </m.div>
  );
}

## Step 5: Validate

- [ ] `m.div` from `motion/react`
- [ ] Glass: bg-white/5 backdrop-blur-2xl border-white/10
- [ ] Iridescent overlay
- [ ] Semantic colors only
- [ ] font-heading / font-body
- [ ] cn() utility
- [ ] JSDoc
- [ ] aria-label on icon-only buttons
- [ ] Enter key on dialogs
- [ ] CornerDownLeft on actions
- [ ] Spinning ⏳ loading
- [ ] Dark mode verified
- [ ] Mobile responsive
- [ ] t() translation keys
```

---

## 🐛 The Bug Hunter

> **Workflow:** `.agents/workflows/debugging.md` | **Framework:** Systematic Triage

```text
## Issue

Error: [PASTE ERROR]
Expected: [WHAT SHOULD HAPPEN]
Actual: [WHAT HAPPENS]
Area: [Frontend | Backend | Database | Payments | Auth | AI]

## Step 1: Read Workflow

Read: .agents/workflows/debugging.md

## Step 2: Logs

Payment/Webhook:
  SELECT * FROM webhook_logs WHERE created_at > NOW() - INTERVAL '24 hours' ORDER BY created_at DESC LIMIT 20;

User activity:
  SELECT * FROM activity_logs WHERE user_id = '[USER_ID]' AND created_at > NOW() - INTERVAL '24 hours' ORDER BY created_at DESC;

API:
  SELECT * FROM api_usage_logs WHERE endpoint LIKE '%[ENDPOINT]%' AND created_at > NOW() - INTERVAL '1 hour' ORDER BY created_at DESC;

## Step 3: Classify & Fix

TypeScript Build Error:
  1. npm run type-check
  2. Check imports (case-sensitive on Linux)
  3. Verify types match lib/db/schema/
  4. Check missing "use client"

RLS Policy Violation:
  1. Check supabase/schema.sql
  2. Verify `(select auth.uid())`
  3. Test with SET request.jwt.claims

Webhook Failure:
  1. Signature header matches
  2. Webhook secret in .env.local
  3. webhook_logs status = 'failed'

Payment Flow:
  1. PAYMENT_PROVIDER env var
  2. Test vs live keys
  3. Review provider implementation

Hydration Mismatch:
  1. Date/Math.random() in server path
  2. useEffect for dynamic values
  3. Radix useId() — stable IDs in sidebar

Password Reset 401/PKCE:
  1. /auth/callback calls exchangeCodeForSession(code)
  2. redirectTo: {APP_URL}/auth/callback?next=/reset-password
  3. /reset-password NOT in AUTH_ROUTES
  4. signOut() after reset

MFA Bypass:
  1. proxy.ts calls getAuthenticatorAssuranceLevel()
  2. If AAL2 not met → redirect
  3. Passkey login mounts MfaChallenge inline

## Step 4: Verify

1. Minimal fix
2. Defensive checks (Zod, null guards)
3. npm run type-check
4. npm run lint
5. npm test
6. Manual test
```

---

## 🛡️ The Security Auditor

> **Workflow:** `.agents/workflows/security-audit.md`

```text
## Pre-Audit

Read: .agents/workflows/security-audit.md
Read: .agents/skills/backend/SKILL.md Section: "Security Best Practices"

## Audit 1: Authentication

Every Server Action in app/actions/ MUST call `requireUser()` or `verifyAdmin()` first.
Flag: missing auth, inline auth drift, using cookies(), trusting client-provided user ID.

## Audit 2: Authorization (Ownership)

Every mutation verifies ownership:
  .where(and(eq(table.id, resourceId), eq(table.userId, user.id)))
Flag: update/delete without userId check.

## Audit 3: RLS Completeness

Cross-reference lib/db/schema/ with supabase/schema.sql:
- Every table: ALTER TABLE ENABLE ROW LEVEL SECURITY
- SELECT/INSERT/UPDATE/DELETE: `(select auth.uid())` checks
- Flag: disabled RLS, missing policies, `true` policy

## Audit 4: Input Validation

Every action/route: Zod schema validation.
Flag: raw input, z.any(), overly permissive lengths.

## Audit 5: Webhook Security

Each webhook in app/api/webhooks/:
- HMAC-SHA256 verification
- webhook_logs claim with success skip, active-processing skip, failed/stale retry
- Flag: missing signature, missing idempotency

## Audit 6: Secret Exposure

- No SUPABASE_SECRET_KEY in client
- Only NEXT_PUBLIC_* in browser
- CSP nonce + strict-dynamic

## Report

### Critical (Block Deploy)
| Issue | File | Line | Fix |

### Warnings
| Issue | File | Fix |

### Passed ✅
- List all passed checks
```

---

## 📝 The Documentation Guardian

> **Purpose:** Keep SKILL.md and docs synchronized with code

```text
## Trigger

- Added/modified tables in lib/db/schema/
- Changed payment patterns in lib/payments/
- Added component patterns
- Modified design tokens in app/globals.css
- Created workflows or API routes
- Modified translation keys

## Step 1: Identify

| Change | Update |
|---|---|
| Schema | backend SKILL.md, DATABASE.md |
| Payments | backend SKILL.md, PAYMENTS.md |
| UI | frontend SKILL.md, FRONTEND.md |
| Tokens | frontend SKILL.md, CUSTOMIZATION.md |
| i18n | i18n SKILL.md |
| API | BACKEND.md |
| Auth | AUTHENTICATION.md |
| Security | SECURITY_AUDIT.md |

## Step 2: Update

1. Update references, examples, inventories
2. Verify file paths
3. Match actual implementation
4. Remove stale info

## Step 3: Verify

1. Code examples compile
2. Paths resolve
3. No stale references
4. npm run type-check
```

---

## ⚡ The Performance Engineer

> **Purpose:** Core Web Vitals, bundle reduction, rendering efficiency

```text
## Phase 1: Bundle

1. npm run build → analyze .next
2. Flag client chunks > 50KB gzipped
3. Fix: dynamic import, named exports, eliminate barrels

## Phase 2: Client/Server Boundary

Search "use client" directives:
1. Actually needs useState/useEffect/onClick?
2. Data fetching → lift to Server Component?
3. Split: Server wrapper + Client Island?

Correct:
  // page.tsx (Server — zero JS)
  export default async function Page() {
    const data = await getData();
    return <ClientIsland data={data} />;
  }

## Phase 3: Motion

1. LazyMotion (not full bundle)
2. Zero "framer-motion" imports
3. containerVariants/itemVariants pattern

## Phase 4: Images & Fonts

1. next/image with width/height
2. next/font/google with display: "swap"
3. lucide-react named imports

## Phase 5: Database

1. N+1 → Promise.all()
2. .limit() on all lists
3. Index coverage
4. Cursor pagination (max 100)

## Report

### Critical
| Issue | File | Impact | Fix |

### Optimizations
| Issue | File | Savings | Fix |

### Metrics
- Bundle: [before] → [after]
- LCP: [before] → [after]
```

---

## 🔌 The API Architect

> **Workflow:** `.agents/workflows/add-api-route.md` | **Framework:** Think-Then-Act

```text
## THINK

1. What data? (Reference lib/db/schema/)
2. Who accesses?
   [ ] Public  [ ] Authenticated  [ ] Admin  [ ] API key
3. HTTP methods? [ ] GET  [ ] POST  [ ] PATCH  [ ] DELETE
4. Existing oRPC procedure?

## ACT

### Option A: oRPC (Preferred)

// lib/rpc/routers/[feature].ts
import { z } from "zod";
import { protectedProcedure } from "@/lib/rpc/server";

export const featureRouter = {
  list: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      cursor: z.uuid().optional(),
    }))
    .handler(async ({ input, context }) => {
      const { user } = context;
      return await db.select({ id: table.id, name: table.name, createdAt: table.createdAt }).from(table)
        .where(eq(table.userId, user.id))
        .limit(input.limit);
    }),
};

### Option B: Route Handler (Webhooks, uploads, external)

// app/api/[feature]/route.ts
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const results = await db
    .select({ id: table.id, name: table.name, createdAt: table.createdAt })
    .from(table)
    .where(eq(table.userId, user.id));
  return NextResponse.json({ data: results });
}

## Checklist

- [ ] Auth first
- [ ] Zod input
- [ ] Drizzle ORM
- [ ] Explicit select projections
- [ ] Rate limiting (public)
- [ ] No internal leaks
- [ ] Explicit return types
- [ ] OpenAPI spec (if public)
```

---

## 🌐 The i18n Translator

> **Workflow:** `.agents/workflows/add-locale.md`

```text
## Pre-Work

Read: .agents/skills/i18n/SKILL.md

Structure:
  locales/frontend/en.ts  ← SOURCE OF TRUTH
  locales/frontend/es.ts  ← Spanish
  locales/frontend/fr.ts  ← French
  locales/emails/en.ts | es.ts | fr.ts

## Task A: New Language

1. cp locales/frontend/en.ts locales/frontend/[CODE].ts
2. Translate all values (keep keys, preserve {variables}, native script)
3. cp locales/emails/en.ts locales/emails/[CODE].ts
4. Register in lib/i18n.ts, locale switcher, lib/config.ts
5. npm run type-check

## Task B: New Keys

1. Add to ALL 3 locales simultaneously
2. Correct sub-module:

| Content | Sub-module | Example |
|---|---|---|
| Login/signup | auth | auth.loginButton |
| Shared | common | common.save |
| Nav | navigation | navigation.dashboard |
| Dashboard | dashboard | dashboard.overview |
| Marketing | marketing | marketing.heroTitle |
| Static | pages | pages.about.title |
| Admin | admin | admin.userManagement |
| Legal | legal | legal.privacyPolicy |
| Forms | form | form.validation.required |
| SEO | seo | seo.homeTitle |
| Support | support | support.newTicket |

3. Use: `const t = useTranslations("dashboard"); <h1>{t("overview")}</h1>`

## Rules

- NEVER invent sub-modules. Use only the 14 in i18n SKILL.md
- NEVER single-locale additions
- NEVER concatenate strings (use {interpolation})
- NEVER translate {variable} names
- Validate: find-missing-locale-keys.ts + find-missing-translations.ts
```

---

## 🔄 The Refactoring Engineer

> **Framework:** Analyze → Plan → Execute → Verify

```text
## THINK FIRST

What: [FILE PATHS]
Why: [Performance? Readability? Pattern alignment?]

Impact:
1. What imports from targets?
2. Exported types consumers depend on?
3. Schema/RLS changes?
4. API contract changes?
5. Test breakage?

## Phase 1: Map

grep -r "from.*[target-file]" --include="*.ts" --include="*.tsx"

## Phase 2: Define

| Current | New | Reason | Breaking? |

## Phase 3: Execute

1. Rename/move → update ALL imports
2. Interface changes → update ALL implementors
3. Signatures → update ALL callers
4. Types → verify Drizzle inferred types

## Phase 4: Verify

1. npm run type-check
2. npm run lint
3. npm run build
4. npm test
5. Manual test affected flows

## Red Lines

- ❌ Rename DB column without migration
- ❌ Change API path without updating consumers
- ❌ Remove action referenced in form
- ❌ Change env names without .env.example + docs
- ❌ Modify PaymentProvider without updating all 5 providers
```

---

## 🧪 The Testing Strategist

> **Workflow:** `.agents/workflows/testing.md`

```text
## Priority Matrix

| Priority | Category | Type | Project |
|---|---|---|---|
| P0 | Auth (signup, login, reset) | E2E | chromium |
| P0 | MFA (TOTP enrollment, OTP input) | E2E | chromium-authenticated |
| P0 | Passkeys (WebAuthn registration) | E2E | chromium-authenticated |
| P0 | Checkout & payments | E2E | chromium / chromium-authenticated |
| P1 | Admin operations | E2E | chromium-authenticated |
| P1 | Org management | E2E | chromium-authenticated |
| P2 | Dashboard data | E2E | chromium-authenticated |
| P2 | Validation, utilities | Unit | — |
| P3 | Marketing pages | E2E | chromium |

## Playwright Project Architecture

Two projects in playwright.config.ts:

| Project | Auth | Scope |
|---|---|---|
| chromium | None | Public pages: login, signup, checkout |
| chromium-authenticated | Pre-saved storageState | Authenticated: admin, billing, MFA, passkeys, orgs, account deletion |

Rules:
- auth.setup.ts runs as dependency for chromium-authenticated
- mfa.spec.ts, passkeys.spec.ts, org-invite.spec.ts excluded from chromium via testIgnore
- Authenticated tests use fixtures.ts (custom authenticatedPage fixture)

## E2E — Public (chromium project)

// tests/e2e/[feature].spec.ts
import { test, expect } from "@playwright/test";

test.describe("[Feature]", () => {
  test("should [behavior]", async ({ page }) => {
    await page.goto("/[public-page]");
    await expect(page.locator('[data-testid="result"]')).toBeVisible();
  });
});

## E2E — Authenticated (chromium-authenticated project)

// tests/e2e/[feature].spec.ts
import { test } from "./fixtures";
import { expect } from "@playwright/test";

test.describe("[Feature]", () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/dashboard/settings");
    await authenticatedPage.waitForLoadState("networkidle");
    // Hydration guard: wait for React to render the settings tabs
    await authenticatedPage.getByRole("tab", { name: /profile/i }).waitFor({ timeout: 15000 });
  });

  test("should [behavior]", async ({ authenticatedPage }) => {
    await authenticatedPage.getByRole("tab", { name: /security/i }).click();
    await expect(authenticatedPage.getByText(/expected-text/i)).toBeVisible();
  });
});

## Headless-Safe Patterns

- WebAuthn ceremonies fail silently in headless mode — assert button presence/state, not ceremony success
- Use .first() when regex locators match multiple elements (e.g., MFA + passkey descriptions)
- Use exact text matches when getByText regex is too broad (e.g., "Enter the 6-digit code from your app:")
- Increase timeouts for dialogs that depend on API calls (e.g., MFA enrollment)

## Unit (Vitest)

// tests/unit/[module].test.ts
import { describe, it, expect } from "vitest";

describe("[Module]", () => {
  it("should return expected result", () => {
    expect(functionToTest(validInput)).toEqual(expectedOutput);
  });
  it("should throw for invalid input", () => {
    expect(() => functionToTest(invalidInput)).toThrow();
  });
});

## data-testid Convention

- Buttons: `[action]-button`
- Inputs: `[field]-input`
- Cards: `[item]-card`
- Modals: `[name]-modal`

## Commands

npx playwright test                         # All E2E (both projects)
npx playwright test tests/e2e/auth.spec     # Single file
npx playwright test --project=chromium-authenticated  # Authenticated only
npx vitest                                  # All unit
npx vitest run tests/unit/payments          # Single
```

---

## 🏷️ The White-Label Rebrander

> **Purpose:** Rebrand for your product in <10 minutes

```text
## Step 1: Identity — lib/config.ts

app: {
  name: "[YOUR SAAS NAME]",
  shortName: "[SHORT]",
  description: "[TAGLINE]",
  url: "https://[DOMAIN]",
  author: { name: "[COMPANY]", url: "..." },
  legal: { companyName: "[LLC]", email: "[EMAIL]" },
}

Propagates to: header, footer, emails, SEO, legal, AI chat.

## Step 2: Visual

1. Logo: public/logo.svg + favicon.ico
2. Colors: OKLCH in app/globals.css (:root + .dark)
3. Fonts (optional): next/font/google in layout.tsx

## Step 3: Pricing — lib/config/pricing.ts

Update PRICING_TIERS: names, prices (cents), provider IDs via env vars.

## Step 4: Content

1. Marketing: components/marketing/
2. Legal: /super-admin/legal (AI generator)
3. Email: lib/email/templates/ + locales/emails/

## Step 5: Social & SEO

1. public/og-image.png
2. app/robots.ts + app/sitemap.ts
3. lib/seo/ defaults

## Step 6: Verify

1. npm run dev — visual
2. Auth flow test
3. Email branding
4. npm run build — zero errors

## Don't Touch

lib/payments/ | lib/db/schema/ | .agents/ | supabase/ | proxy.ts
```

---

## 🚀 The Production Scaler

> **Purpose:** MVP to high-traffic production

```text
## Phase 1: Database

1. Pooler: port 6543, transaction mode
2. Index audit: match query patterns in lib/db/schema/
3. Queries: Promise.all() for independent, .limit() on lists

## Phase 2: Edge & CDN

1. Rate limiting: Upstash Redis connected
2. Static: immutable cache on /public/ + /_next/static/
3. Images: remotePatterns in next.config.ts

## Phase 3: Payment Readiness

1. Test → live keys
2. Production webhook URLs
3. Test duplicate delivery → verify idempotency

## Phase 4: Security

1. CSP: nonce + strict-dynamic
2. CORS: lock origins
3. Rate limits: tune per-tier
4. Circuit breaker: IP ban threshold (default: 5)
5. Secrets rotation: zero-downtime capable

## Phase 5: Monitoring

1. Sentry: error boundaries, PII config
2. Analytics: provider set, trackSignup/trackPurchase verified
3. Health: /api/health, uptime monitor
4. Database: pool alerts, slow query monitoring

## Phase 6: Go-Live

- [ ] All env vars in production
- [ ] Schema pushed to production Supabase
- [ ] RLS applied
- [ ] Payment products with live keys
- [ ] Webhook URLs → production
- [ ] DNS + SSL
- [ ] Email sender domain
- [ ] Auth redirect URLs
- [ ] npm run build — zero errors
- [ ] npm run type-check — zero errors
```

---

## 📖 Prompt Engineering Reference

### Anti-Hallucination via Context Anchoring

Every prompt forces the AI to read specific files before generating. Most effective hallucination technique.

```
❌ "Add a payments table to the database"
✅ "Read lib/db/schema/, then add a table following the subscriptions table pattern"

❌ "Create a new component"
✅ "Read frontend SKILL.md Section 1, then create using Crystal Card pattern"

❌ "Fix the auth issue"
✅ "Read debugging.md, check proxy.ts, trace from app/(auth)/login/page.tsx"
```

### Think-Then-Act

Force analysis before code. Reduces hallucination 60-80%:

```
### THINK (reasoning first)
1. What files affected?
2. Dependencies?
3. What could break?

### ACT (code after thinking)
[Code here]
```

---

## 📂 Quick Reference: File Paths

| Resource           | Path                                          |
| :----------------- | :-------------------------------------------- |
| Backend Skill      | `.agents/skills/backend/SKILL.md`             |
| Frontend Skill     | `.agents/skills/frontend/SKILL.md`            |
| i18n Skill         | `.agents/skills/i18n/SKILL.md`                |
| Schema             | `lib/db/schema/` (barrel: `lib/db/schema.ts`) |
| Config             | `lib/config.ts`                               |
| Payment Adapter    | `lib/payments/`                               |
| Server Actions     | `app/actions/`                                |
| API Routes         | `app/api/`                                    |
| Auth Components    | `components/auth/`                            |
| Dashboard          | `components/dashboard/`                       |
| Marketing          | `components/marketing/`                       |
| Admin              | `components/super-admin/`                     |
| UI (57)            | `components/ui/`                              |
| Locales (Frontend) | `locales/frontend/`                           |
| Locales (Email)    | `locales/emails/`                             |
| SEO                | `lib/seo/`                                    |
| Email Templates    | `lib/email/templates/`                        |
| Workflows (18)     | `.agents/workflows/`                          |
| E2E Tests          | `tests/e2e/`                                  |
| Unit Tests         | `tests/unit/`                                 |
| RLS Policies       | `supabase/schema.sql`                         |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
