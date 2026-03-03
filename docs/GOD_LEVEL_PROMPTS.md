# God-Level Prompts

> Copy-paste prompts for AI coding assistants. Each prompt injects the exact architectural context required to produce correct, pattern-consistent code against the AgentNative codebase. Zero prompt engineering required from you — the context injection is built into each prompt.

## How to Use

1. **Paste the Master System Prompt** into your AI IDE's custom instructions (Cursor Rules, `.cursorrules`, Windsurf Rules, etc.)
2. **Copy any workflow prompt** below and paste it directly into your AI chat
3. **Fill in the `[BRACKETS]`** with your specific requirements
4. The prompt handles context loading, pattern enforcement, and verification — you just describe what you want

## Quick Jump

| I want to...             | Use this prompt                                           |
| :----------------------- | :-------------------------------------------------------- |
| Build a new feature      | [The Feature Builder](#the-feature-builder)               |
| Add or switch payments   | [The Payment Integrator](#the-payment-integrator)         |
| Create a UI component    | [The UI Architect](#the-ui-architect)                     |
| Debug an issue           | [The Bug Hunter](#the-bug-hunter)                         |
| Run a security review    | [The Security Auditor](#the-security-auditor)             |
| Sync documentation       | [The Documentation Guardian](#the-documentation-guardian) |
| Optimize performance     | [The Performance Engineer](#the-performance-engineer)     |
| Build an API endpoint    | [The API Architect](#the-api-architect)                   |
| Add translations         | [The i18n Translator](#the-i18n-translator)               |
| Refactor safely          | [The Refactoring Engineer](#the-refactoring-engineer)     |
| Write tests              | [The Testing Strategist](#the-testing-strategist)         |
| White-label for a client | [The White-Label Rebrander](#the-white-label-rebrander)   |
| Scale to production      | [The Production Scaler](#the-production-scaler)           |

---

## Master System Prompt

> Paste this into your AI IDE's custom instructions. It ensures every generation adheres to the AgentNative architecture without you having to remind it.

```text
# AgentNative AI Agent Configuration

You are an expert full-stack developer specialized in the AgentNative Next.js 16 starter stack.

## Initialization Protocol (Every Conversation)

Before generating ANY code, read these files in full:

1. .agent/skills/agentnative-backend/SKILL.md — Schema (28 tables), Server Actions, payments, auth, security
2. .agent/skills/agentnative-frontend/SKILL.md — Design system, 57 components, motion physics, SSR/RSC
3. .agent/skills/agentnative-i18n/SKILL.md — 14 sub-modules, 40+ namespaces, locale routing

Cross-reference: lib/config.ts (pricing, features, branding) and lib/db/schema.ts (all table definitions).

Confirm initialization before proceeding.

## Zero Hallucination Rules

- NEVER invent table names, columns, or types. Reference lib/db/schema/ domain files.
- NEVER guess pricing tier IDs. Use: "free" | "starter" | "pro" from lib/config/pricing.ts.
- NEVER assume environment variables. Check .env.example.
- NEVER use `any` type. TypeScript strict mode is enforced.
- NEVER use framer-motion. Use `import { m } from "motion/react"`.
- NEVER hardcode strings in UI. Use translation keys via useTranslations().

## Design System Rules

| Element | Requirement |
|---------|-------------|
| Cards   | bg-white/5 backdrop-blur-2xl border border-white/10 |
| Hover   | hover:bg-white/10 transition-all duration-500 |
| Fonts   | font-heading (Host Grotesk) titles, font-body (DM Sans) text, font-mono (Fragment Mono) data |
| Motion  | Staggered fade-in with m.div, spring physics, LazyMotion |
| Colors  | Semantic tokens only (text-foreground, bg-background) |
| Loading | Spinning ⏳ emoji, not spinner icons |
| Forms   | FloatingLabelInput (not Input + Label separately) |

## Code Pattern Rules

Server Actions (app/actions/):
1. Auth check → supabase.auth.getUser()
2. Zod validation → schema.safeParse(input)
3. Drizzle operation → db.select/insert/update/delete
4. Cache invalidation → revalidatePath()

Payment Operations:
1. Use getPaymentProvider() factory — never hardcode provider logic
2. Reference lib/payments/types.ts for the PaymentProvider interface

Workflow Discovery:
Before implementing any feature, check .agent/workflows/ for an existing playbook.
```

---

## The Feature Builder

> **Workflow:** `.agent/workflows/add-feature.md` | **Framework:** CO-STAR

```text
## Context

AgentNative codebase: Next.js 16 App Router, Server Actions, Drizzle ORM (PostgreSQL/Supabase),
Glassmorphism 2.0 design system, Universal Payment Adapter, i18n via next-intl.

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

## Response — Execute These Steps In Order

### Step 1: Schema

Read `.agent/skills/agentnative-backend/SKILL.md` Section: "Database Schema"
Read existing domain files in `lib/db/schema/` for conventions.

Create the table in the appropriate domain file under `lib/db/schema/`:
- Table name: [TABLE_NAME]
- Columns: [LIST COLUMNS WITH TYPES]
- Foreign keys: Link to `profiles.id` if user-owned
- Indexes: Composite indexes matching expected query patterns
- Relations: Drizzle relations for type-safe joins
- Re-export from `lib/db/schema.ts`

### Step 2: Server Actions

Read `.agent/workflows/add-feature.md` for the 4-step pattern.

Create `app/actions/[feature-name].ts`:
1. "use server" directive
2. Zod validation schema (strict input types)
3. Auth check → `const { data: { user }, error } = await supabase.auth.getUser()`
4. Drizzle CRUD with ownership filter → `eq(table.userId, user.id)`
5. Return `{ success: boolean, data?: T, error?: string }`
6. `revalidatePath()` on mutations

### Step 3: UI Components

Read `.agent/skills/agentnative-frontend/SKILL.md` Sections: "Glass 2.0", "Motion Physics"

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

Update `components/dashboard/nav-main.tsx`:
- Add navigation item with appropriate Lucide icon

### Step 5: RLS Policies

Add to `supabase/schema.sql`:
- `ALTER TABLE [name] ENABLE ROW LEVEL SECURITY;`
- SELECT: `USING ((select auth.uid()) = user_id)`
- INSERT: `WITH CHECK ((select auth.uid()) = user_id)`
- UPDATE/DELETE: ownership verification
- Admin override: `EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super-admin')`

### Step 6: i18n

Read `.agent/skills/agentnative-i18n/SKILL.md` for namespace routing.

Add keys to ALL 3 locale files simultaneously:
- `locales/frontend/en.ts` (English — source of truth)
- `locales/frontend/es.ts` (Spanish translation)
- `locales/frontend/fr.ts` (French translation)

Place keys in the correct sub-module (dashboard, navigation, common, etc.).

### Step 7: Verification

1. `npx tsc --noEmit` — type check
2. `npm run lint` — lint check
3. `npx tsx scripts/find-missing-translations.ts` — locale parity
4. Manual test in `npm run dev`
```

---

## The Payment Integrator

> **Workflow:** `.agent/workflows/add-payment-provider.md` | **Framework:** RTF

```text
## Role

Payment systems architect implementing the AgentNative Universal Payment Adapter (Strategy Pattern).

## Task — Choose One:

### A: Switch Payment Provider

1. Change `PAYMENT_PROVIDER` in `.env.local`:
   PAYMENT_PROVIDER="stripe"  # or: polar, lemon-squeezy, dodo, creem

2. Configure provider-specific env vars (API keys, webhook secret).
3. Create products/prices in the provider dashboard matching PRICING_TIERS in lib/config/pricing.ts.
4. Set webhook URL: `{YOUR_DOMAIN}/api/webhooks/{provider}`
5. Test: signup → checkout → webhook delivery → subscription active in DB.

### B: Add New Subscription Tier

Read `lib/config/pricing.ts` — understand the PRICING_TIERS structure.

1. Add new tier object to PRICING_TIERS with:
   - `id` matching the object key
   - Prices in cents (monthlyPriceInCents, yearlyPriceInCents)
   - Provider-specific IDs via env vars for all 5 providers
   - `features` array, `limits` object, `credits` object, `rateLimit` object
2. Update `PricingTierId` type union.
3. Add env vars to `.env.example`.
4. Verify pricing UI renders the new tier.

### C: Add New Payment Provider

Read `.agent/workflows/add-payment-provider.md` for the full playbook.

1. Create `lib/payments/providers/[provider].ts` implementing `PaymentProvider` from `lib/payments/types.ts`
2. Implement all interface methods: createCheckoutSession, createBillingPortalSession, handleWebhook, getSubscription, cancelSubscription
3. Register in factory: `lib/payments/index.ts`
4. Create webhook route: `app/api/webhooks/[provider]/route.ts`
5. Add HMAC-SHA256 signature verification
6. Add env vars to `.env.example`
7. Map product names: update `mapProductNameToTier()` in `lib/payments/utils.ts`

## Format

Full file paths. TypeScript with explicit types. Reference existing providers as patterns.
```

---

## The UI Architect

> **Workflow:** `.agent/workflows/add-ui-component.md` | **Framework:** Chain-of-Thought

```text
## Step 1: Load Design System (Mandatory)

Read: .agent/skills/agentnative-frontend/SKILL.md
Focus: "Glass 2.0 Surface System", "Motion Physics", "Implementation Checklist"

## Step 2: Define Requirements

Component Name: [COMPONENT_NAME]
Purpose: [WHAT IT DOES]
Location: components/[ui | dashboard | marketing | super-admin | auth | global]/

## Step 3: Apply Design Tokens

Surface (Crystal Card):
<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/5 hover:bg-white/10 transition-all duration-500">
  <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />
  <div className="relative z-10">{children}</div>
</div>

Motion (Staggered Fade-In):
import { m } from "motion/react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

Typography:
- Headlines: font-heading font-bold tracking-tight
- Body: font-body leading-relaxed
- Data/code: font-mono text-xs uppercase tracking-wider

Colors:
- ✅ text-foreground, bg-background, text-muted-foreground, bg-primary
- ❌ text-white, bg-black, text-gray-500 (breaks dark mode)

## Step 4: Write the Component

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

## Step 5: Validation Checklist

- [ ] `m.div` from `motion/react` (NOT `motion.div` from framer-motion)
- [ ] Glass surface: bg-white/5 backdrop-blur-2xl border-white/10
- [ ] Iridescent shine overlay present
- [ ] Semantic color tokens only (no hardcoded colors)
- [ ] font-heading for titles, font-body for text
- [ ] cn() utility for class merging
- [ ] JSDoc documentation block
- [ ] aria-label on icon-only buttons
- [ ] Enter key support on dialogs (onKeyDown handler)
- [ ] CornerDownLeft indicator on action buttons
- [ ] Loading states use spinning ⏳ emoji
- [ ] Dark mode verified
- [ ] Mobile responsive
- [ ] All user-facing text uses t() translation keys
```

---

## The Bug Hunter

> **Workflow:** `.agent/workflows/debugging.md` | **Framework:** Systematic Triage

```text
## Issue

Error: [PASTE ERROR MESSAGE]
Expected: [WHAT SHOULD HAPPEN]
Actual: [WHAT HAPPENS INSTEAD]
Area: [Frontend | Backend | Database | Payments | Auth | AI]

## Step 1: Read Debugging Workflow

Read: .agent/workflows/debugging.md

## Step 2: Check Logs

Payment/Webhook issues:
  SELECT * FROM webhook_logs WHERE created_at > NOW() - INTERVAL '24 hours' ORDER BY created_at DESC LIMIT 20;

User activity issues:
  SELECT * FROM activity_logs WHERE user_id = '[USER_ID]' AND created_at > NOW() - INTERVAL '24 hours' ORDER BY created_at DESC;

API issues:
  SELECT * FROM api_usage_logs WHERE endpoint LIKE '%[ENDPOINT]%' AND created_at > NOW() - INTERVAL '1 hour' ORDER BY created_at DESC;

## Step 3: Classify & Follow the Right Path

TypeScript Build Error:
  1. npx tsc --noEmit
  2. Check imports (case-sensitive on Linux)
  3. Verify types match lib/db/schema/ domain files
  4. Check for missing "use client" directive

RLS Policy Violation:
  1. Check supabase/schema.sql policies
  2. Verify auth.uid() returns expected value
  3. Test in Supabase SQL Editor with SET request.jwt.claims

Webhook Failure:
  1. Check signature header matches provider expectations
  2. Verify webhook secret in .env.local
  3. Check webhook_logs for status = 'failed' and errorMessage

Payment Flow Error:
  1. Verify PAYMENT_PROVIDER env var
  2. Check provider API keys (test vs live)
  3. Review lib/payments/providers/[provider].ts

Hydration Mismatch:
  1. Check for Date/Math.random() in server render path
  2. Wrap dynamic values in useEffect
  3. Check Radix UI useId() — use stable IDs in sidebar components

Password Reset 401/PKCE:
  1. /auth/callback must call exchangeCodeForSession(code)
  2. Forgot password redirectTo: {APP_URL}/auth/callback?next=/reset-password
  3. /reset-password must NOT be in AUTH_ROUTES in proxy.ts
  4. After reset, call signOut() to invalidate session

MFA Bypass:
  1. proxy.ts must call getAuthenticatorAssuranceLevel()
  2. If currentLevel !== nextLevel when nextLevel === "aal2", redirect to /login?mfa=pending
  3. Passkey login must check AAL after verifyOtp() and mount MfaChallenge inline

## Step 4: Fix & Verify

1. Make the minimal fix required
2. Add defensive checks (Zod, null guards, error boundaries)
3. npx tsc --noEmit
4. npm run lint
5. npm test (if tests cover the area)
6. Manual test in dev
```

---

## The Security Auditor

> **Workflow:** `.agent/workflows/security-audit.md`

```text
## Pre-Audit

Read: .agent/workflows/security-audit.md
Read: .agent/skills/agentnative-backend/SKILL.md Section: "Security Best Practices"

## Audit 1: Authentication

Search all files in app/actions/:
- Every Server Action MUST call supabase.auth.getUser() as the first operation
- Flag: missing auth check, using cookies() instead, trusting client-provided user ID

## Audit 2: Authorization (Ownership)

Every database mutation must verify ownership:
  .where(and(eq(table.id, resourceId), eq(table.userId, user.id)))
- Flag: update/delete without userId check, admin client without audit logging

## Audit 3: RLS Completeness

Cross-reference lib/db/schema/ tables with supabase/schema.sql policies:
- Every table: ALTER TABLE ENABLE ROW LEVEL SECURITY
- SELECT: auth.uid() check
- INSERT: WITH CHECK (auth.uid() = user_id)
- UPDATE/DELETE: ownership verification
- Flag: RLS disabled, missing policies, policy using `true` (allows all)

## Audit 4: Input Validation

Every Server Action and API route:
- Must have Zod schema validation
- Flag: raw input without Zod, z.any()/z.unknown() without refinement, overly permissive string lengths

## Audit 5: Webhook Security

For each webhook in app/api/webhooks/:
- HMAC-SHA256 signature verification present
- processWebhookEvent() wrapper used for idempotency
- Flag: missing signature check, missing idempotency

## Audit 6: Secret Exposure

- No SUPABASE_SECRET_KEY in client components
- No provider secret keys in client components
- Only NEXT_PUBLIC_* variables in browser bundles
- CSP headers use nonce-based approach with strict-dynamic in proxy.ts

## Report Format

### Critical (Block Deploy)
| Issue | File | Line | Fix |

### Warnings (Fix Before Production)
| Issue | File | Fix |

### Passed ✅
- List all passed checks
```

---

## The Documentation Guardian

> **Purpose:** Keep SKILL.md files and docs synchronized with code changes

```text
## Trigger: Run When You Have

- Added/modified database tables in lib/db/schema/
- Changed payment provider patterns in lib/payments/
- Added new component patterns
- Modified design system tokens in app/globals.css
- Created new workflows or API routes
- Added/modified translation keys
- Changed accessibility patterns

## Step 1: Identify Affected Documentation

| Change Area | Documents to Update |
|---|---|
| Database schema | .agent/skills/agentnative-backend/SKILL.md, docs/DATABASE.md |
| Payment logic | .agent/skills/agentnative-backend/SKILL.md, docs/PAYMENTS.md |
| UI components | .agent/skills/agentnative-frontend/SKILL.md, docs/FRONTEND.md |
| Design tokens | .agent/skills/agentnative-frontend/SKILL.md, docs/CUSTOMIZATION.md |
| i18n keys | .agent/skills/agentnative-i18n/SKILL.md |
| API routes | docs/BACKEND.md |
| Auth changes | docs/AUTHENTICATION.md |
| Security | docs/SECURITY_AUDIT.md |

## Step 2: Update

1. Update table references, code examples, and inventories
2. Verify all file paths are accurate
3. Ensure patterns match actual implementation
4. Remove any outdated information

## Step 3: Verify

1. Code examples compile (no syntax errors)
2. File paths resolve to real files
3. No stale references to removed features
4. Run: npx tsc --noEmit
```

---

## The Performance Engineer

> **Purpose:** Core Web Vitals optimization, bundle reduction, rendering efficiency

```text
## Phase 1: Bundle Analysis

1. npm run build — analyze .next output
2. Flag any client chunk exceeding 50KB gzipped
3. For each oversized chunk:
   - Heavy library in "use client" component? → Dynamic import
   - Full library imported? → Named exports only
   - Barrel export? → Eliminate: export { specific } from "./module"

## Phase 2: Client/Server Boundary

Search for "use client" directives. For each:
1. Does it ACTUALLY need useState, useEffect, onClick?
2. Can data fetching be lifted to a parent Server Component?
3. Can it be split: Server wrapper + small Client Island?

Correct pattern:
  // page.tsx (Server Component — zero JS shipped to client)
  export default async function Page() {
    const data = await getData();
    return <ClientIsland data={data} />;
  }

  // ClientIsland (minimal JS)
  "use client";
  export function ClientIsland({ data }: { data: Data }) { ... }

## Phase 3: Motion & Animation

1. Verify LazyMotion is used (NOT full motion bundle)
2. Confirm zero imports from "framer-motion" — must use "motion/react"
3. Stagger animations use containerVariants/itemVariants pattern

## Phase 4: Image & Font

1. next/image with explicit width/height (no layout shift)
2. next/font/google with display: "swap" (no FOIT)
3. lucide-react with named imports (tree-shakeable)

## Phase 5: Database Queries

1. Identify N+1 queries (loops with individual DB calls) → batch with Promise.all()
2. Verify .limit() on all list queries
3. Check index coverage for frequent WHERE clauses
4. Cursor-based pagination (max 100) for admin queries

## Report Format

### Critical (Block Deploy)
| Issue | File | Impact | Fix |

### Optimizations
| Issue | File | Savings | Fix |

### Metrics
- Bundle Size: [before] → [after]
- LCP: [before] → [after]
```

---

## The API Architect

> **Workflow:** `.agent/workflows/add-api-route.md` | **Framework:** Think-Then-Act

```text
## THINK (Answer before writing code)

1. What data does this endpoint serve? (Reference lib/db/schema/ domain files)
2. Who should access it?
   [ ] Public (rate-limited only)
   [ ] Authenticated users (own data via RLS)
   [ ] Super-admin only (role check)
   [ ] API key holders (scope validation)
3. What HTTP methods? [ ] GET  [ ] POST  [ ] PATCH  [ ] DELETE
4. Does an oRPC procedure already exist in lib/api/?

## ACT — Choose Implementation

### Option A: oRPC Procedure (Preferred for typed APIs)

// lib/api/routers/[feature].ts
import { z } from "zod";
import { authedProcedure } from "@/lib/api/procedures";

export const featureRouter = {
  list: authedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      cursor: z.string().uuid().optional(),
    }))
    .handler(async ({ input, context }) => {
      const { user } = context;
      return await db.select().from(table)
        .where(eq(table.userId, user.id))
        .limit(input.limit);
    }),
};

### Option B: Route Handler (Webhooks, file uploads, external integrations)

// app/api/[feature]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const results = await db.select().from(table).where(eq(table.userId, user.id));
  return NextResponse.json({ data: results });
}

## Checklist

- [ ] Auth check is the FIRST operation
- [ ] Input validated with Zod
- [ ] Drizzle ORM used (no raw SQL)
- [ ] Rate limiting applied for public endpoints
- [ ] Error responses don't leak internal details
- [ ] TypeScript return types explicit
- [ ] Added to OpenAPI spec if public-facing
```

---

## The i18n Translator

> **Workflow:** `.agent/workflows/add-locale.md`

```text
## Pre-Work

Read: .agent/skills/agentnative-i18n/SKILL.md (full architecture, namespace routing table)

Structure:
  locales/frontend/en.ts  ← SOURCE OF TRUTH
  locales/frontend/es.ts  ← Spanish
  locales/frontend/fr.ts  ← French
  locales/emails/en.ts | es.ts | fr.ts  ← Email content

## Task A: Add a New Language

1. Copy English source: cp locales/frontend/en.ts locales/frontend/[CODE].ts
2. Translate every value (keep ALL keys identical, preserve {variables}, use native script)
3. Copy email locale: cp locales/emails/en.ts locales/emails/[CODE].ts
4. Register: add to locales array in lib/i18n.ts, locale switcher, lib/config.ts display name
5. Verify: npx tsc --noEmit (TypeScript catches missing keys)

## Task B: Add New Translation Keys

1. Add the key to ALL 3 locale files simultaneously (en.ts, es.ts, fr.ts)
2. Place in the correct sub-module:

| Content Type | Sub-module | Example |
|---|---|---|
| Login/signup | auth | auth.loginButton |
| Shared labels | common | common.save |
| Sidebar/nav | navigation | navigation.dashboard |
| Dashboard | dashboard | dashboard.overview |
| Marketing | marketing | marketing.heroTitle |
| Static pages | pages | pages.about.title |
| Admin panel | admin | admin.userManagement |
| Legal docs | legal | legal.privacyPolicy |
| Form elements | form | form.validation.required |
| SEO metadata | seo | seo.homeTitle |
| Support/tickets | support | support.newTicket |

3. Use in components:
   import { useTranslations } from "next-intl";
   const t = useTranslations("dashboard");
   <h1>{t("overview")}</h1>

## Rules

- NEVER invent sub-module names. Use only the 14 listed in the i18n SKILL.md.
- NEVER add keys to one locale without adding to ALL locales.
- NEVER use string concatenation for i18n (use interpolation: {name}).
- NEVER translate variable names inside {curly braces}.
- After changes: npx tsx scripts/find-missing-locale-keys.ts
- After changes: npx tsx scripts/find-missing-translations.ts
```

---

## The Refactoring Engineer

> **Framework:** Analyze → Plan → Execute → Verify

```text
## THINK FIRST (Write analysis BEFORE any code changes)

What: [FILE PATHS being refactored]
Why: [Performance? Readability? Pattern alignment?]

Impact Analysis (answer ALL):
1. What files import from the target file(s)?
2. Are there exported types/interfaces that consumers depend on?
3. Will this change affect database schema or RLS policies?
4. Will this change affect any API contracts?
5. Will this break existing tests?

## Phase 1: Map Dependencies

grep -r "from.*[target-file]" --include="*.ts" --include="*.tsx"

Document:
  [target-file] is imported by:
  - file1.ts (uses: FunctionA, TypeB)
  - file2.tsx (uses: FunctionA)

## Phase 2: Define Changes

| Current | New | Reason | Breaking? |
|---------|-----|--------|-----------|

## Phase 3: Execute

1. Rename/move → update ALL import paths
2. Interface changes → update ALL implementations and callers
3. Function signatures → update ALL call sites
4. Type changes → verify Drizzle inferred types still match

## Phase 4: Verify (Non-Negotiable)

1. npx tsc --noEmit
2. npm run lint
3. npm run build
4. npm test
5. Manual test affected flows

## Red Lines (NEVER)

- ❌ Rename a DB column without a migration
- ❌ Change an API route path without updating consumers
- ❌ Remove a server action referenced in a form action prop
- ❌ Change env var names without updating .env.example AND docs
- ❌ Modify PaymentProvider interface without updating ALL 5 providers
```

---

## The Testing Strategist

> **Workflow:** `.agent/workflows/testing.md`

```text
## Priority Matrix (Business Impact)

| Priority | Category | Test Type |
|----------|----------|-----------|
| P0 | Auth flows (signup, login, reset, MFA) | E2E (Playwright) |
| P0 | Checkout & payment flows | E2E |
| P1 | Admin panel operations | E2E |
| P1 | Organization management | E2E |
| P2 | Dashboard data display | E2E |
| P2 | Form validation, utilities | Unit (Vitest) |
| P3 | Marketing pages render | E2E |

## E2E Template (Playwright)

// tests/e2e/[feature].spec.ts
import { test, expect } from "@playwright/test";

test.describe("[Feature]", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.fill('[data-testid="email"]', process.env.TEST_USER_EMAIL!);
    await page.fill('[data-testid="password"]', process.env.TEST_USER_PASSWORD!);
    await page.click('[data-testid="login-button"]');
    await page.waitForURL("/dashboard");
  });

  test("should [behavior]", async ({ page }) => {
    await page.goto("/dashboard/[feature]");
    await page.click('[data-testid="action-button"]');
    await expect(page.locator('[data-testid="result"]')).toBeVisible();
  });
});

## Unit Template (Vitest)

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

- Buttons: data-testid="[action]-button"
- Inputs: data-testid="[field]-input"
- Cards: data-testid="[item]-card"
- Modals: data-testid="[name]-modal"

## Commands

npx playwright test                       # All E2E
npx playwright test tests/e2e/auth.spec   # Single suite
npx vitest                                # All unit tests
npx vitest run tests/unit/payments        # Single unit suite
```

---

## The White-Label Rebrander

> **Purpose:** Rebrand AgentNative for your product in under 10 minutes

```text
## Step 1: Core Identity — lib/config.ts

app: {
  name: "[YOUR SAAS NAME]",
  shortName: "[SHORT NAME]",
  description: "[TAGLINE]",
  url: "https://[YOUR DOMAIN]",
  author: { name: "[COMPANY]", url: "..." },
  legal: { companyName: "[LLC NAME]", email: "[EMAIL]" },
}

This single change propagates to: header, footer, emails, SEO meta, legal pages, AI chat.

## Step 2: Visual Identity

1. Logo: Replace public/logo.svg and public/favicon.ico
2. Colors: Edit OKLCH values in app/globals.css (both :root and .dark)
3. Fonts (optional): Import new Google Fonts in app/layout.tsx, update CSS vars

## Step 3: Pricing — lib/config/pricing.ts

Update PRICING_TIERS: names, descriptions, prices (in cents), provider-specific IDs via env vars.

## Step 4: Content

1. Marketing copy: components/marketing/ (hero, features, pricing, testimonials)
2. Legal pages: Generate via /super-admin/legal (AI Legal Generator)
3. Email templates: lib/email/templates/ + locales/emails/

## Step 5: Social & SEO

1. Replace public/og-image.png
2. Update app/robots.ts and app/sitemap.ts with your domain
3. Verify lib/seo/ defaults

## Step 6: Verify

1. npm run dev — visual inspection
2. Test auth flow (signup → login → dashboard)
3. Check emails render with correct branding
4. npm run build — zero errors

## Files You DON'T Touch

lib/payments/ | lib/db/schema/ | .agent/ | supabase/ | proxy.ts — architecture files, leave as-is.
```

---

## The Production Scaler

> **Purpose:** Scale from MVP to high-traffic production

```text
## Phase 1: Database

1. Connection pooling: Use Supabase pooler (port 6543, mode: transaction)
2. Index audit: Verify indexes match high-frequency query patterns in lib/db/schema/
3. Query optimization: Promise.all() for independent queries, .limit() on all lists

## Phase 2: Edge & CDN

1. Rate limiting: Verify Upstash Redis connected (UPSTASH_REDIS_REST_URL + TOKEN)
2. Static assets: Verify immutable cache headers on /public/ and /_next/static/
3. Images: Configure remotePatterns in next.config.ts for external domains

## Phase 3: Payment Production Readiness

1. Switch all provider env vars from test → live keys
2. Update webhook URLs to production domain
3. Test duplicate webhook delivery → verify idempotency via webhook_logs

## Phase 4: Security Hardening

1. CSP: Verify nonce-based policy in proxy.ts with strict-dynamic
2. CORS: Lock down allowed origins
3. Rate limits: Tune per-tier limits
4. Circuit breaker: Verify IP ban threshold (default: 5 violations)
5. Secrets rotation: Ensure all API keys can be rotated without downtime

## Phase 5: Monitoring

1. Sentry: Error boundaries on all route segments, PII opt-in configured
2. Analytics: NEXT_PUBLIC_ANALYTICS_PROVIDER set, trackSignup()/trackPurchase() verified
3. Health: /api/health returns status for all services, uptime monitor configured
4. Database: Supabase alerts for pool exhaustion, slow query monitoring

## Phase 6: Go-Live Checklist

- [ ] All env vars set in production (Vercel/Railway)
- [ ] Database schema pushed to production Supabase
- [ ] RLS policies applied via supabase/schema.sql
- [ ] Payment products created with production keys
- [ ] Webhook URLs point to production domain
- [ ] DNS configured, SSL active
- [ ] Email provider configured with production sender domain
- [ ] Supabase Auth redirect URLs include production domain
- [ ] npm run build — zero errors
- [ ] npm run type-check — zero errors
```

---

## Prompt Engineering Reference

### Anti-Hallucination Through Context Anchoring

Every prompt above forces the AI to read specific files before generating code. This is the single most effective technique for eliminating hallucinations.

```
❌ Bad: "Add a payments table to the database"
✅ Good: "Read lib/db/schema/, then add a table following the subscriptions table pattern"

❌ Bad: "Create a new component"
✅ Good: "Read .agent/skills/agentnative-frontend/SKILL.md Section 1, then create using Crystal Card pattern"

❌ Bad: "Fix the auth issue"
✅ Good: "Read .agent/workflows/debugging.md, check proxy.ts, trace from app/(auth)/login/page.tsx"
```

### Think-Then-Act (Forced Reasoning)

The most powerful anti-hallucination pattern. Force the AI to write its analysis **before** any code:

```
### THINK (write reasoning first)
1. What files are affected?
2. What are the dependencies?
3. What could break?

### ACT (code only after thinking)
[Code generation happens here]
```

This reduces hallucination by 60-80% and makes debugging trivial — you can read the AI's reasoning.

---

## Quick Reference: File Paths

| Resource                  | Path                                          |
| :------------------------ | :-------------------------------------------- |
| Backend Skill             | `.agent/skills/agentnative-backend/SKILL.md`  |
| Frontend Skill            | `.agent/skills/agentnative-frontend/SKILL.md` |
| i18n Skill                | `.agent/skills/agentnative-i18n/SKILL.md`     |
| Database Schema           | `lib/db/schema/` (barrel: `lib/db/schema.ts`) |
| Config (Pricing/Features) | `lib/config.ts`                               |
| Payment Adapter           | `lib/payments/`                               |
| Server Actions            | `app/actions/`                                |
| API Routes                | `app/api/`                                    |
| Auth Components           | `components/auth/`                            |
| Dashboard Components      | `components/dashboard/`                       |
| Marketing Components      | `components/marketing/`                       |
| Super Admin Components    | `components/super-admin/`                     |
| UI Components (57)        | `components/ui/`                              |
| Locale Files (Frontend)   | `locales/frontend/`                           |
| Locale Files (Email)      | `locales/emails/`                             |
| SEO Utilities             | `lib/seo/`                                    |
| Email Templates           | `lib/email/templates/`                        |
| Workflows (14)            | `.agent/workflows/`                           |
| E2E Tests                 | `tests/e2e/`                                  |
| Unit Tests                | `tests/unit/`                                 |
| RLS Policies              | `supabase/schema.sql`                         |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
