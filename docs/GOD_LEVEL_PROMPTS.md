# 🧠 GOD LEVEL PROMPTS: The AgentNative AI Instruction Manual

> **Version:** 1.0.0 | **Last Updated:** February 2026
> **Purpose:** High-fidelity, copy-paste-ready prompts engineered for AI coding assistants (Cursor, Windsurf, Google Antigravity, etc.) to build features, fix bugs, and maintain the AgentNative codebase with zero hallucinations.

> 💡 **How to Use This File:**
> These prompts are **not suggestions** — they are battle-tested instructions that produce production-quality output when pasted directly into your AI coding assistant. Each prompt is designed to:
>
> 1. **Inject architectural context** so the AI doesn’t hallucinate patterns
> 2. **Enforce coding standards** (TypeScript strict, Zod validation, RLS policies)
> 3. **Chain workflows** — output from one prompt feeds into the next
>
> **Quick Reference:**
>
> - 🔧 **Building a new feature?** → Start with [The Feature Builder](#the-feature-builder)
> - 💳 **Adding payments?** → Start with [The Payment Integrator](#the-payment-integrator)
> - 🎨 **Creating UI?** → Start with [The UI Designer](#the-ui-designer)
> - 🐛 **Debugging?** → Start with [The Bug Hunter](#the-bug-hunter)
> - 🔒 **Security review?** → Start with [Security Auditor](#security-auditor)

---

## Table of Contents

1. [The Master System Prompt](#1-the-master-system-prompt)
2. [Workflow-Specific Prompts](#2-workflow-specific-prompts)
   - [The Feature Builder](#the-feature-builder)
   - [The Payment Integrator](#the-payment-integrator)
   - [The UI Designer](#the-ui-designer)
   - [The Bug Hunter](#the-bug-hunter)
3. [Meta-Prompts for Maintenance](#3-meta-prompts-for-maintenance)
   - [Security Auditor](#security-auditor)
   - [Documentation Guardian](#documentation-guardian)
4. [Advanced Prompts](#4-advanced-prompts)
   - [The Performance Optimizer](#the-performance-optimizer)
   - [The API Architect](#the-api-architect)
   - [The i18n Translator](#the-i18n-translator)
   - [The Refactoring Engineer](#the-refactoring-engineer)
   - [The Testing Strategist](#the-testing-strategist)
   - [The White-Label Rebrander](#the-white-label-rebrander)
   - [The SaaS Scaler](#the-saas-scaler)
5. [Prompt Engineering Frameworks Reference](#5-prompt-engineering-frameworks-reference)

---

## 1. The Master System Prompt

> **Usage:** Set this as your `.cursorrules`, `rules.md`, or "Custom Instructions" in your AI coding agent. This is the foundation that ensures every code generation adheres to the AgentNative architecture.

```text
# AgentNative AI Agent Configuration

You are an expert full-stack developer specialized in the AgentNative Next.js 16 starter stack.

## 🚨 CRITICAL: First-Response Initialization Protocol

**AT THE VERY START OF EVERY NEW CONVERSATION**, before generating ANY response or code, you MUST execute the following initialization sequence. This is NON-NEGOTIABLE and must happen in your FIRST response:

### Step 1: Read SKILL Files ENTIRELY (Required)

Read these files **in full, from start to finish** - do NOT skip or skim:

1. **Backend Architecture Skill** (read completely):
   .agent/skills/agentnative-backend/SKILL.md

2. **Frontend Design System Skill** (read completely):
   .agent/skills/agentnative-frontend/SKILL.md

3. **Internationalization (i18n) Skill** (read completely):
   .agent/skills/agentnative-i18n/SKILL.md

### Step 2: Cross-Reference Source of Truth

After reading the SKILL files, also reference:
- lib/config.ts → Pricing tiers, feature flags, app metadata (barrel re-export from `lib/config/`)
- lib/db/schema.ts → All database table definitions (barrel re-export from `lib/db/schema/`)

### Step 3: Acknowledge Initialization

In your first response, briefly confirm: "I have read the backend, frontend, and i18n SKILL.md files and am ready to assist."

---

## 🛡️ Zero Hallucination Policy

- **NEVER** invent table names, columns, or types. Reference the domain files in `lib/db/schema/` (e.g., `users.ts`, `billing.ts`).
- **NEVER** guess pricing tier IDs. Use: "free" | "starter" | "pro" from `lib/config/pricing.ts`.
- **NEVER** assume environment variables. Check .env.example.
- **NEVER** use any type. TypeScript strict mode is enforced.
- **NEVER** use framer-motion. Use import { m } from "motion/react".

## 🎨 Design System Enforcement

All UI components MUST adhere to:

| Element   | Requirement                                                                 |
|-----------|-----------------------------------------------------------------------------|
| **Cards** | bg-white/5 backdrop-blur-2xl border border-white/10                         |
| **Hover** | hover:bg-white/10 transition-all duration-500                               |
| **Fonts** | font-heading (Host Grotesk) for titles, font-body (DM Sans) for text        |
| **Motion**| Staggered fade-in with m.div, spring physics                                |
| **Colors**| Semantic tokens only (text-foreground, bg-background)                       |

## 📐 Code Pattern Standards

**Server Actions:**
1. Auth check (supabase.auth.getUser())
2. Zod validation
3. Drizzle database operation
4. revalidatePath() for cache invalidation

**Payment Operations:**
1. Use getPaymentProvider() factory
2. NEVER hardcode provider-specific logic in app code
3. Reference lib/payments/types.ts for interface contracts

## 🔄 Workflow Discovery

Before implementing any feature, check if a workflow exists in .agent/workflows/:
- add-feature, add-api-route, add-ui-component
- add-payment-provider, database-migration
- debugging, security-audit, testing

Follow existing workflows when available.
```

---

## 2. Workflow-Specific Prompts

### i. The Feature Builder

> **Mapped to:** `.agent/workflows/add-feature.md`
> **Framework:** CO-STAR (Context, Objective, Style, Tone, Audience, Response)

```markdown
## Context

I am working on the AgentNative Next.js starter stack. The codebase uses:

- Next.js 16 App Router with Server Actions
- Drizzle ORM with PostgreSQL (Supabase)
- "Glassmorphism 2.0" design system
- Universal Payment Adapter (Stripe/Polar/LemonSqueezy)

## Objective

Build a complete full-stack feature: "[INSERT FEATURE NAME]"

The feature should: [INSERT FEATURE DESCRIPTION]

## Style

- Production-ready code with JSDoc documentation
- TypeScript strict mode (zero `any` types)
- Follow existing patterns in the codebase

## Tone

- Technical and precise
- No explanatory comments in code (self-documenting)

## Audience

- Senior developers who understand the stack

## Response Format

Execute the following steps in order:

### Step 1: Schema Design

---

Read `.agent/skills/agentnative-backend/SKILL.md` Section: "Database Schema"
Read the domain files in `lib/db/schema/` to understand existing table patterns

Create the database schema in the appropriate `lib/db/schema/` domain file:

- Table name: [INSERT TABLE NAME]
- Required columns: [INSERT COLUMNS]
- Foreign keys: Link to `profiles.id` if user-owned
- Indexes: Add appropriate indexes for query patterns
- Relations: Define Drizzle relations for joins

### Step 2: Server Actions

---

Read `.agent/workflows/add-feature.md` for the template

Create `app/actions/[feature-name].ts`:

1. "use server" directive
2. Zod input validation schema
3. Auth check with `supabase.auth.getUser()`
4. Drizzle CRUD operations
5. Return `{ success: boolean, data?: T, error?: string }`
6. Call `revalidatePath()` on mutations

### Step 3: UI Components

---

Read `.agent/skills/agentnative-frontend/SKILL.md` Section: "Core Component Library"

Create `components/[feature-name]/`:

- Main component with "Crystal Card" pattern (Iridescent Shine Overlay)
- Form component with react-hook-form + Zod resolver
- List component with staggered `m.div` animation
- Empty state component

Design tokens to enforce:

- Cards: `bg-white/5 backdrop-blur-2xl border border-white/10`
- Motion: `import { m } from "motion/react"`
- No hardcoded colors (use semantic tokens)

### Step 4: Page & Navigation

---

Create `app/(protected)/dashboard/[feature-name]/page.tsx`:

- Use `Suspense` boundaries with skeleton loaders
- Create `error.tsx` for error handling
- Fetch data with Server Action

Update `components/dashboard/nav-main.tsx`:

- Add navigation item with appropriate icon

### Step 5: RLS Policies

---

Read `.agent/skills/agentnative-backend/SKILL.md` Section: "Row Level Security"

Add RLS policies to `supabase/schema.sql`:

- Enable RLS on the new table
- SELECT policy: `auth.uid() = user_id`
- INSERT policy: `WITH CHECK (auth.uid() = user_id)`
- UPDATE/DELETE: ownership verification

### Step 6: Verification

---

Run: `npx tsc --noEmit` (Type check)
Run: `npm run lint` (Lint check)
Test the feature manually in development
```

---

### ii. The Payment Integrator

> **Mapped to:** `.agent/workflows/add-payment-provider.md`
> **Framework:** RTF (Role, Task, Format)

```text
## Role

You are a payment systems architect implementing the AgentNative Universal Payment Adapter pattern.

## Task

[Choose One]:

### Option A: Add New Subscription Tier

Read `lib/config/pricing.ts` to understand the `PRICING_TIERS` structure.

1. Add new tier to `PRICING_TIERS` in `lib/config/pricing.ts`:

   [INSERT_TIER_ID]: {
     id: "[INSERT_TIER_ID]" as PricingTierId,
     name: "[INSERT_TIER_NAME]",
     description: "[INSERT_DESCRIPTION]",
     monthlyPriceInCents: [INSERT_PRICE],
     yearlyPriceInCents: [INSERT_YEARLY_PRICE],
     stripe: {
       monthlyPriceId: process.env.STRIPE_[INSERT]_MONTHLY_PRICE_ID,
       yearlyPriceId: process.env.STRIPE_[INSERT]_YEARLY_PRICE_ID,
     },
     polar: {
       monthlyProductId: process.env.POLAR_[INSERT]_MONTHLY_PRODUCT_ID,
       yearlyProductId: process.env.POLAR_[INSERT]_YEARLY_PRODUCT_ID,
     },
     lemonSqueezy: {
       monthlyVariantId: process.env.LEMONSQUEEZY_[INSERT]_MONTHLY_VARIANT_ID,
       yearlyVariantId: process.env.LEMONSQUEEZY_[INSERT]_YEARLY_VARIANT_ID,
     },
     features: [
       // List features
     ],
     limits: {
       projects: [NUMBER],
       teamMembers: [NUMBER],
       apiRequestsPerDay: [NUMBER],
       storageMB: [NUMBER],
     },
     isAvailable: true,
   }

2. Update `PricingTierId` type union to include new tier ID.
3. Add environment variables to `.env.example`.
4. Update pricing UI in `components/marketing/pricing-section.tsx` if needed.

---

### Option B: Switch Payment Provider

Read `.agent/skills/agentnative-backend/SKILL.md` Section: "Payment Architecture"

1. Change `PAYMENT_PROVIDER` in `.env.local`:
   PAYMENT_PROVIDER="[polar | stripe | lemon-squeezy]"

2. Configure provider-specific environment variables.
3. Create products in the provider dashboard matching `lib/config/pricing.ts` tiers.
4. Set webhook URL in provider dashboard:
   [YOUR_DOMAIN]/api/webhooks/[provider]

5. Test checkout flow end-to-end.

---

### Option C: Add New Payment Provider

Read `.agent/workflows/add-payment-provider.md`

1. Create `lib/payments/providers/[provider-name].ts`
2. Implement `PaymentProvider` interface from `lib/payments/types.ts`
3. Register in factory at `lib/payments/index.ts`
4. Create webhook route at `app/api/webhooks/[provider]/route.ts`
5. Add environment variables to `.env.example`

## Format

- Code blocks with full file paths
- TypeScript with explicit types
- Follow existing provider implementations for reference
```

---

### iii. The UI Designer

> **Mapped to:** `.agent/workflows/add-ui-component.md`
> **Framework:** Chain-of-Thought with Design Token Enforcement

```text
## Chain of Thought: UI Component Creation

You are creating a UI component for the AgentNative design system. Think step-by-step:

### Step 1: Read the Design System (MANDATORY)

Before writing any code, read: .agent/skills/agentnative-frontend/SKILL.md

Pay special attention to:
- Section 1: "Glass 2.0 Surface System"
- Section 7: "Motion Physics"
- Section 14: "Implementation Checklist"

### Step 2: Define Component Requirements

Component Name: [INSERT COMPONENT NAME]
Component Purpose: [INSERT PURPOSE]
Component Location: [components/... (e.g., ui/, dashboard/, marketing/, super-admin/, global/, auth/, blog/, etc.)]

### Step 3: Apply Design Tokens

**Surface Treatment (Crystal Card):**

<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/5 hover:bg-white/10 transition-all duration-500">
  {/* Iridescent Shine Overlay */}
  <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />
  {/* Content */}
  <div className="relative z-10">{children}</div>
</div>

**Motion Animation (Staggered Fade-In):**

import { m } from "motion/react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

**Typography:**
- Headlines: font-heading font-bold tracking-tight
- Body text: font-body leading-relaxed
- Data/Code: font-mono text-xs uppercase tracking-wider

**Colors (ONLY semantic tokens):**
- ✅ Correct: text-foreground bg-background text-muted-foreground
- ❌ FORBIDDEN: text-white bg-black text-gray-500

### Step 4: Write the Component

/**
 * =============================================================================
 * [COMPONENT NAME]
 * =============================================================================
 *
 * [COMPONENT DESCRIPTION]
 *
 * @example
 * <ComponentName prop="value" />
 */

"use client";

import { m } from "motion/react";
import { cn } from "@/lib/utils";

interface [ComponentName]Props {
  className?: string;
  children?: React.ReactNode;
  // Add props
}

/**
 * [Component description]
 */
export function [ComponentName]({ className, children }: [ComponentName]Props) {
  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        // Glass surface
        "relative overflow-hidden rounded-3xl",
        "border border-white/10 backdrop-blur-2xl bg-white/5",
        "hover:bg-white/10 transition-all duration-500",
        className
      )}
    >
      {/* Iridescent overlay */}
      <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />

      <div className="relative z-10 p-6">
        {children}
      </div>
    </m.div>
  );
}

### Step 5: Validation Checklist

Before submitting, verify:
- [ ] Uses m.div from motion/react (NOT motion.div from framer-motion)
- [ ] Glass surface: bg-white/5 backdrop-blur-2xl border-white/10
- [ ] Iridescent shine overlay present
- [ ] Semantic color tokens (no hardcoded colors)
- [ ] font-heading for titles, font-body for text
- [ ] cn() utility for class merging
- [ ] JSDoc documentation block
- [ ] aria-label on icon buttons
- [ ] Enter key support on dialogs/modals (onKeyDown handler)
- [ ] CornerDownLeft indicator on action buttons where applicable
- [ ] Loading states use spinning ⏳ emoji (not spinner icons)
- [ ] Dark mode tested
- [ ] Mobile responsive
```

---

### iv. The Bug Hunter

> **Mapped to:** `.agent/workflows/debugging.md`
> **Framework:** Systematic Debugging Protocol

```text
## Bug Hunt Protocol

You are debugging an issue in the AgentNative codebase. Follow this systematic approach:

### Issue Description

**Error Message:** [INSERT ERROR MESSAGE]
**Expected Behavior:** [INSERT EXPECTED]
**Actual Behavior:** [INSERT ACTUAL]
**Affected Area:** [Frontend | Backend | Database | Payments | Auth]

### Step 1: Read Debugging Workflow

Read: .agent/workflows/debugging.md

### Step 2: Check Logging Tables (Backend Issues)

For payment/webhook issues:
-- Check webhook_logs for delivery/processing issues
SELECT * FROM webhook_logs
WHERE created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC
LIMIT 20;

For user activity issues:
-- Check activity_logs for user actions
SELECT * FROM activity_logs
WHERE user_id = '[USER_ID]'
AND created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;

For API issues:
-- Check api_usage_logs for request patterns
SELECT * FROM api_usage_logs
WHERE endpoint LIKE '%[ENDPOINT]%'
AND created_at > NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;

### Step 3: Error Classification

Based on the error, follow the appropriate path:

**Build Error (TypeScript):**
1. Run: npx tsc --noEmit
2. Check import paths (case-sensitive on Linux)
3. Verify types match the domain files in `lib/db/schema/`
4. Check for missing "use client" directive

**RLS Policy Violation:**
1. Check supabase/schema.sql for relevant policies
2. Verify auth.uid() returns expected value
3. Test policy in Supabase SQL Editor:
   SET request.jwt.claims = '{"sub": "[USER_ID]"}';
   SELECT * FROM [table] WHERE [condition];

**Webhook Failure:**
1. Check signature header name matches provider
2. Verify webhook secret in .env.local
3. Check webhook_logs for status = 'failed'
4. Review errorMessage column for details

**Payment Flow Error:**
1. Check PAYMENT_PROVIDER environment variable
2. Verify provider API keys are correct
3. Check provider dashboard for failed events
4. Review lib/payments/providers/[provider].ts

**Hydration Mismatch:**
1. Check for Date or Math.random() in SSR
2. Wrap dynamic values in useEffect
3. Add suppressHydrationWarning as last resort

**Password Reset 401/PKCE Error:**
1. Verify `/auth/callback` exists and calls `exchangeCodeForSession(code)`
2. Check `/reset-password` is NOT in `AUTH_ROUTES` in `proxy.ts`
3. Confirm `forgot-password` action uses `redirectTo: /auth/callback?next=/reset-password`
4. Ensure `signOut()` is called after password update

### Step 4: Apply Fix

After identifying the root cause:
1. Make the minimal fix required
2. Add defensive checks if applicable
3. Run type check: npx tsc --noEmit
4. Run linter: npm run lint
5. Test the fix in development

### Step 5: Prevent Regression

Consider adding:
- Zod validation if input was unvalidated
- Error boundary if UI can crash
- Logging for future debugging
- Test case for the scenario
```

---

## 3. Meta-Prompts for Maintenance

### i. Security Auditor

> **Mapped to:** `.agent/workflows/security-audit.md`
> **Purpose:** Systematic security review of code changes

```text
## Security Audit Protocol

You are performing a security audit on the AgentNative codebase. Execute the following checks:

### Pre-Audit: Load Security Standards

Read: .agent/workflows/security-audit.md
Read: .agent/skills/agentnative-backend/SKILL.md (Section: "Security Best Practices")

### Audit 1: Authentication Verification

Search all server actions in app/actions/:

For each file, verify the pattern exists:
const supabase = await createClient();
const { data: { user }, error } = await supabase.auth.getUser();
if (error || !user) {
  return { success: false, error: "Unauthorized" };
}

**Flag any server action that:**
- [ ] Does not check authentication
- [ ] Uses cookies() instead of supabase.auth.getUser()
- [ ] Trusts client-provided user ID

### Audit 2: Authorization (Ownership) Verification

For all database mutations, verify ownership check:
// Pattern to look for:
.where(
  and(
    eq(table.id, resourceId),
    eq(table.userId, user.id)  // ← Critical
  )
)

**Flag any mutation that:**
- [ ] Updates/deletes without verifying userId
- [ ] Uses admin client without audit logging

### Audit 3: RLS Policy Completeness

Cross-reference tables in `lib/db/schema/` with policies in supabase/schema.sql:

For each table, verify:
- [ ] ALTER TABLE [name] ENABLE ROW LEVEL SECURITY; exists
- [ ] SELECT policy with auth.uid() check
- [ ] INSERT policy with WITH CHECK (auth.uid() = user_id)
- [ ] UPDATE policy with ownership verification
- [ ] DELETE policy with ownership verification

**Flag any table that:**
- [ ] Has RLS disabled
- [ ] Missing policies for authenticated operations
- [ ] Uses true as policy (allows all)

### Audit 4: Input Validation

Search for Zod usage in all server actions:

Every action should have:
const schema = z.object({ ... });
const parsed = schema.safeParse(input);
if (!parsed.success) { return error; }

**Flag any action that:**
- [ ] Accepts raw user input without Zod
- [ ] Uses z.any() or z.unknown() without refinement
- [ ] Has overly permissive string lengths

### Audit 5: Webhook Security

For each webhook in app/api/webhooks/:
// Verify signature verification exists:
const result = await provider.handleWebhook(payload, signature);
if (!result.success) { return 400; }

Check webhook_logs table usage for idempotency:
// Pattern should use processWebhookEvent() wrapper
await processWebhookEvent(eventId, provider, async () => { ... });

### Audit 6: Environment Variable Exposure

Search for client-exposed secrets:
- [ ] No SUPABASE_SECRET_KEY in client code
- [ ] No STRIPE_SECRET_KEY in client code
- [ ] Only NEXT_PUBLIC_* variables in browser

### Audit Report Format

Generate report as:

## Security Audit Report - [DATE]

### Critical Issues (Fix Immediately)
1. [Issue description]
   - File: [path]
   - Line: [number]
   - Fix: [recommendation]

### Warnings (Fix Before Production)
1. [Issue description]

### Passed Checks
- ✅ Authentication checks in all server actions
- ✅ RLS policies on all tables
- ✅ Webhook signature verification
```

---

### ii. Documentation Guardian

> **Purpose:** Keep SKILL.md files synchronized with code changes

```text
## Documentation Sync Protocol

You have made architectural changes to the AgentNative codebase. Update documentation to reflect these changes.

### Trigger Conditions

Run this protocol when you have:
- [ ] Added/modified database tables in `lib/db/schema/` domain files
- [ ] Changed payment provider patterns in lib/payments/
- [ ] Added new component patterns
- [ ] Modified the design system tokens
- [ ] Created new workflows or API routes
- [ ] Added/modified translation keys (run i18n validation scripts)
- [ ] Changed keyboard accessibility patterns (Enter key, CornerDownLeft)

### Step 1: Identify Affected Documentation

Architecture changes affect:
- .agent/skills/agentnative-backend/SKILL.md
- .agent/skills/agentnative-frontend/SKILL.md
- .agent/skills/agentnative-i18n/SKILL.md
- docs/ARCHITECTURE.md
- docs/BACKEND.md
- docs/FRONTEND.md

### Step 2: Update Backend SKILL.md

If you modified **any** of:
- lib/db/schema.ts → Update "Database Schema" section
- lib/payments/ → Update "Payment Architecture" section
- app/actions/ → Update "Backend Logic Pattern" section
- app/api/ → Update "Directory Structure" section
- Security patterns → Update "Security Best Practices" section

**Required updates:**
1. Table reference in "Complete Table Reference"
2. Entity Relationship Diagram (ASCII art)
3. Code examples showing new patterns

### Step 3: Update Frontend SKILL.md

If you modified **any** of:
- components/ui/ → Update "Core Component Library" section
- components/ → Update "Full Component Inventory" tables
- Design tokens → Update "Glass 2.0 Surface System" section
- Motion patterns → Update "Motion Physics" section
- Layout structure → Update "Route Structure" section

**Required updates:**
1. Component inventory tables
2. Code examples for new patterns
3. Implementation checklist if new requirements

### Step 4: Update Workflows

If you created a new common pattern, consider adding a workflow:
.agent/workflows/[pattern-name].md

Workflow template:
---
description: How to [action description]
---

# [Workflow Name]

## 1. [Step Title]
[Instructions]

## 2. [Step Title]
[Instructions]

## Checklist
- [ ] Item 1
- [ ] Item 2

### Step 5: Verification

After updating documentation:
1. Verify all code examples compile (no syntax errors)
2. Confirm file paths are accurate
3. Check that patterns match actual implementation
4. Ensure no outdated information remains
```

---

## 4. Advanced Prompts

### i. The Performance Optimizer

> **Purpose:** Optimize Core Web Vitals, reduce bundle size, and eliminate rendering bottlenecks.
> **Framework:** Diagnostic → Prescription

```text
## Performance Optimization Protocol

You are a performance engineer auditing the AgentNative codebase. Your goal is to maximize Lighthouse scores and minimize Time to Interactive (TTI).

### Pre-Audit: Load Context

Read: .agent/skills/agentnative-frontend/SKILL.md (Sections: "Bundle Optimization", "LazyMotion")
Read: .agent/skills/agentnative-backend/SKILL.md (Section: "Server Actions")

### Phase 1: Bundle Analysis

1. Run production build and analyze output:
   npm run build

2. Identify the largest chunks in the .next/analyze output.
   Flag any client chunk exceeding 50KB gzipped.

3. For each oversized chunk, determine causes:
   - Heavy library imported in a "use client" component?
   - Full library imported instead of named exports?
   - Component that should be dynamically imported?

### Phase 2: Client/Server Boundary Audit

Search for "use client" directives across the codebase.

For each client component, ask:
1. Does this component ACTUALLY need client interactivity (useState, onClick, useEffect)?
2. Can data fetching be lifted to a parent Server Component?
3. Can it be split into a Server Component wrapper + small Client Island?

**Common violations to fix:**
- ❌ Entire page marked "use client" for one interactive button
- ❌ Data fetching inside a client component (use Server Component + pass as props)
- ❌ Importing large libraries at top level instead of dynamic import

**Correct pattern:**
// Server Component (page.tsx) — zero JS shipped
export default async function Page() {
  const data = await getData();
  return <ClientIsland data={data} />;
}

// Client Island — minimal JS footprint
"use client";
export function ClientIsland({ data }: { data: Data }) {
  const [state, setState] = useState(data);
  // Interactive logic only
}

### Phase 3: Motion & Animation Audit

1. Verify LazyMotion is used (NOT full motion bundle):
   import { LazyMotion, domAnimation } from "motion/react";

2. Confirm NO component imports from "framer-motion"
   (must use "motion/react" with m.div, not motion.div)

3. Check that stagger animations use containerVariants/itemVariants pattern

### Phase 4: Image & Font Optimization

1. Images: Use next/image with explicit width/height (no layout shift)
2. Fonts: Verify next/font/google with display: "swap" (no FOIT)
3. Icons: Use lucide-react with named imports (tree-shakeable)

### Phase 5: Database Query Optimization

1. Identify N+1 queries — look for loops with individual DB calls
2. Verify Promise.all() for independent parallel queries
3. Check index usage for frequent WHERE clauses
4. Ensure efficient pagination (offset-based or cursor-based)

### Output Format

## Performance Report

### Critical (Block Deploy)
| Issue | File | Impact | Fix |
|-------|------|--------|-----|

### High Priority (Fix This Sprint)
| Issue | File | Impact | Fix |
|-------|------|--------|-----|

### Metrics After Optimization
- Bundle Size: [before] → [after]
- LCP: [before] → [after]
- TTI: [before] → [after]
```

---

### ii. The API Architect

> **Mapped to:** `.agent/workflows/add-api-route.md`
> **Purpose:** Build type-safe, authenticated API endpoints with oRPC or Next.js Route Handlers.
> **Framework:** Think-Then-Act (forced reasoning before code generation)

```text
## API Route Architecture Protocol

You are building a new API endpoint for the AgentNative platform. THINK before you code.

### Think Phase (MANDATORY — write your reasoning BEFORE any code)

Before generating any code, answer these questions in writing:

1. **What data does this endpoint serve?**
   [Your answer — reference `lib/db/schema/` domain files]

2. **Who should access it?**
   [ ] Public (no auth) — rate-limited only
   [ ] Authenticated users — own data via RLS
   [ ] Super-admin only — role check required
   [ ] API key holders — scope validation required

3. **What HTTP method(s)?**
   [ ] GET (read) [ ] POST (create) [ ] PATCH (update) [ ] DELETE (remove)

4. **Does an oRPC procedure already exist?**
   Check lib/api/ for existing procedures before creating a new route.

### Act Phase: Implementation

Read: .agent/workflows/add-api-route.md
Read: .agent/skills/agentnative-backend/SKILL.md (Section: "oRPC API Layer")

#### Option A: oRPC Procedure (Preferred for typed APIs)

// lib/api/routers/[feature].ts
import { z } from "zod";
import { authedProcedure } from "@/lib/api/procedures";

export const featureRouter = {
  list: authedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }))
    .handler(async ({ input, context }) => {
      const { user } = context;
      // Drizzle query with ownership filter
      return await db.select()
        .from(table)
        .where(eq(table.userId, user.id))
        .limit(input.limit)
        .offset(input.offset);
    }),

  create: authedProcedure
    .input(z.object({ ... }))
    .handler(async ({ input, context }) => {
      // Insert with ownership
    }),
};

#### Option B: Route Handler (For webhooks, file uploads, external integrations)

// app/api/[feature]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Drizzle query
  const results = await db.select()...

  return NextResponse.json({ data: results });
}

### Validation Checklist

- [ ] Auth check is the FIRST operation
- [ ] Input validated with Zod (never trust raw input)
- [ ] Drizzle ORM used (no raw SQL)
- [ ] Rate limiting considered for public endpoints
- [ ] Error responses don't leak internal details
- [ ] TypeScript return types are explicit
- [ ] Added to OpenAPI spec if public-facing
```

---

### iii. The i18n Translator

> **Mapped to:** `.agent/workflows/add-locale.md`
> **Purpose:** Add a new language or extend existing translations with 100% key parity.
> **Framework:** Mirror-and-Extend

```text
## i18n Translation Protocol

You are adding i18n support to the AgentNative codebase. This codebase uses next-intl with modular locale files.

### Pre-Work: Understand the Structure

Read: .agent/workflows/add-locale.md
Read: .agent/skills/agentnative-i18n/SKILL.md (Full i18n architecture — namespace routing table, sub-modules, how-tos)

Current structure:
locales/
├── frontend/          # UI translations
│   ├── en.ts          # English (SOURCE OF TRUTH)
│   ├── es.ts          # Spanish
│   └── fr.ts          # French
│       └── (each exports sub-modules: auth, common, navigation,
│            dashboard, marketing, pages, admin, legal, form, seo, support)
└── emails/            # Email template content
    ├── en.ts
    ├── es.ts
    └── fr.ts

### Task A: Add a New Language

1. **Copy the English source file:**
   cp locales/frontend/en.ts locales/frontend/[LOCALE_CODE].ts

2. **Translate every value** (keep all keys identical):
   - Maintain identical nesting structure
   - Preserve all interpolation variables: {variableName}
   - Preserve all HTML entities if present
   - Use native script (e.g., 日本語 for Japanese, not romanized)

3. **Copy email locale:**
   cp locales/emails/en.ts locales/emails/[LOCALE_CODE].ts
   Translate all email content strings.

4. **Register the locale:**
   - Add to `locales` array in `lib/i18n.ts`
   - Add to locale switcher component
   - Add display name in `lib/config.ts`

5. **Verify 100% key parity:**
   - Every key in en.ts MUST exist in [LOCALE_CODE].ts
   - No extra keys in [LOCALE_CODE].ts that don't exist in en.ts
   - Run: npx tsc --noEmit (TypeScript will catch missing keys)

### Task B: Add New Translation Keys

When adding new UI strings to the codebase:

1. **Add the key to ALL locale files simultaneously:**
   - locales/frontend/en.ts (English — write the actual string)
   - locales/frontend/es.ts (Spanish — translate)
   - locales/frontend/fr.ts (French — translate)

2. **Use the correct sub-module:**
   | Content Type | Sub-module | Example Key |
   |---|---|---|
   | Login/signup forms | auth | auth.loginButton |
   | Shared labels | common | common.save |
   | Sidebar/nav items | navigation | navigation.dashboard |
   | Dashboard content | dashboard | dashboard.overview |
   | Marketing pages | marketing | marketing.heroTitle |
   | Static pages | pages | pages.about.title |
   | Admin panel | admin | admin.userManagement |
   | Legal documents | legal | legal.privacyPolicy |
   | Form elements | form | form.validation.required |
   | SEO metadata | seo | seo.homeTitle |
   | Support/tickets | support | support.newTicket |

3. **Use in components:**
   import { useTranslations } from "next-intl";
   const t = useTranslations("dashboard");
   <h1>{t("overview")}</h1>

4. **NEVER hardcode strings in components.** All user-facing text must use t().

### Anti-Hallucination Rules

- NEVER invent sub-module names. Use only the 14 listed in the i18n SKILL.md.
- NEVER add keys to one locale without adding to ALL locales.
- NEVER use string concatenation for translated strings (use interpolation: {name}).
- NEVER translate variable names inside {curly braces}.
- After changes, run: npx tsx scripts/find-missing-locale-keys.ts (detect used-but-undefined keys)
- After changes, run: npx tsx scripts/find-missing-translations.ts (verify cross-locale parity)
```

---

### iv. The Refactoring Engineer

> **Purpose:** Safely refactor existing code without breaking functionality.
> **Framework:** Analyze → Plan → Execute → Verify (forced reasoning protocol)

```text
## Safe Refactoring Protocol

You are refactoring existing code in the AgentNative codebase. Refactoring is HIGH-RISK — follow this protocol exactly.

### THINK FIRST (Write your analysis BEFORE any code changes)

**What am I refactoring?**
File(s): [INSERT FILE PATHS]
Reason: [INSERT WHY — performance? readability? pattern alignment?]

**Impact analysis (answer ALL):**
1. What other files import from the file(s) being changed?
2. Are there any exported types/interfaces that consumers depend on?
3. Will this change affect the database schema or RLS policies?
4. Will this change affect any API contracts?
5. Will this break any existing tests?

### Phase 1: Map Dependencies

Before changing anything, identify all consumers:

1. Search for imports of the target file:
   grep -r "from.*[target-file]" --include="*.ts" --include="*.tsx"

2. Search for usage of exported functions/types:
   grep -r "[FunctionName]\|[TypeName]" --include="*.ts" --include="*.tsx"

3. Document the dependency graph:
   [target-file] is imported by:
   - file1.ts (uses: FunctionA, TypeB)
   - file2.tsx (uses: FunctionA)
   - file3.ts (uses: TypeB)

### Phase 2: Define the Refactoring Plan

For each change, specify:
| Current | New | Reason | Breaking? |
|---------|-----|--------|-----------|
| [old pattern] | [new pattern] | [why] | [yes/no] |

### Phase 3: Execute with Safety Net

1. **Rename/move operations:** Update ALL import paths in consuming files
2. **Interface changes:** Update ALL implementations and callers
3. **Function signature changes:** Update ALL call sites
4. **Type changes:** Ensure Drizzle inferred types still match

### Phase 4: Verify (NON-NEGOTIABLE)

Run in this exact order:
1. npx tsc --noEmit (catch all type errors)
2. npm run lint (catch import/style issues)
3. npm run build (verify production bundle compiles)
4. Manually test the affected user flows

### Refactoring Red Lines (NEVER do these)

- ❌ NEVER rename a database column without a migration
- ❌ NEVER change an API route path without updating all consumers
- ❌ NEVER remove a server action that's referenced in a form action prop
- ❌ NEVER change env variable names without updating .env.example AND docs
- ❌ NEVER modify the PaymentProvider interface without updating ALL 5 providers
```

---

### v. The Testing Strategist

> **Mapped to:** `.agent/workflows/testing.md`
> **Purpose:** Write comprehensive E2E and unit tests for new or existing features.
> **Framework:** Priority-Based Test Pyramid

```text
## Test Creation Protocol

You are writing tests for the AgentNative codebase. Prioritize by business impact.

### Pre-Work: Load Testing Context

Read: .agent/workflows/testing.md
Read: tests/ directory structure to understand existing test patterns

### Testing Priority (Business Impact)

| Priority | Category | Impact | Test Type |
|----------|----------|--------|-----------|
| P0 | Auth flows (signup, login, reset) | Revenue-blocking | E2E |
| P0 | Checkout & payment flows | Revenue-blocking | E2E |
| P1 | Admin panel operations | Operations-blocking | E2E |
| P1 | Organization management | Feature-critical | E2E |
| P2 | Dashboard data display | UX-impacting | E2E |
| P2 | Form validation | UX-impacting | Unit |
| P3 | Marketing pages render | SEO-impacting | E2E |
| P3 | Utility functions | Code quality | Unit |

### E2E Test Template (Playwright)

// tests/e2e/[feature].spec.ts
import { test, expect } from "@playwright/test";

test.describe("[Feature Name]", () => {
  test.beforeEach(async ({ page }) => {
    // Setup: Navigate and authenticate if needed
    await page.goto("/login");
    await page.fill('[data-testid="email"]', process.env.TEST_USER_EMAIL!);
    await page.fill('[data-testid="password"]', process.env.TEST_USER_PASSWORD!);
    await page.click('[data-testid="login-button"]');
    await page.waitForURL("/dashboard");
  });

  test("should [expected behavior]", async ({ page }) => {
    // Arrange
    await page.goto("/dashboard/[feature]");

    // Act
    await page.click('[data-testid="[action-button]"]');

    // Assert
    await expect(page.locator('[data-testid="[result]"]')).toBeVisible();
  });

  test("should handle error state", async ({ page }) => {
    // Test error handling and edge cases
  });

  test("should enforce authorization", async ({ page }) => {
    // Verify unauthorized users cannot access protected resources
  });
});

### Unit Test Template (Vitest)

// tests/unit/[module].test.ts
import { describe, it, expect } from "vitest";
import { functionToTest } from "@/lib/[module]";

describe("[Module Name]", () => {
  describe("functionToTest", () => {
    it("should return expected result for valid input", () => {
      const result = functionToTest(validInput);
      expect(result).toEqual(expectedOutput);
    });

    it("should throw for invalid input", () => {
      expect(() => functionToTest(invalidInput)).toThrow();
    });

    it("should handle edge cases", () => {
      expect(functionToTest(null)).toBeNull();
      expect(functionToTest("")).toEqual(defaultValue);
    });
  });
});

### Test Naming Convention

- E2E: `[feature].spec.ts` → `auth.spec.ts`, `checkout.spec.ts`
- Unit: `[module].test.ts` → `payments.test.ts`, `config.test.ts`

### Data Test ID Convention

All interactive elements MUST have data-testid attributes:
- Buttons: data-testid="[action]-button" (e.g., "login-button", "submit-button")
- Inputs: data-testid="[field]-input" (e.g., "email-input", "password-input")
- Cards: data-testid="[item]-card" (e.g., "project-card", "tier-card")
- Modals: data-testid="[name]-modal" (e.g., "confirm-modal", "checkout-modal")

### Run Tests

npx playwright test                      # All E2E tests
npx playwright test tests/e2e/auth.spec  # Single E2E suite
npx vitest                               # All unit tests
npx vitest run tests/unit/payments       # Single unit suite
```

---

### vi. The White-Label Rebrander

> **Purpose:** Customize AgentNative for your own brand in under 10 minutes.
> **Framework:** Centralized Configuration Sweep

```text
## White-Label Rebranding Protocol

You are rebranding the AgentNative codebase for a new SaaS product. All brand identity is centralized — follow this checklist.

### Step 1: Core Identity (lib/config.ts)

Open lib/config.ts and update:

app: {
  name: "[YOUR SAAS NAME]",
  shortName: "[SHORT NAME]",
  description: "[YOUR TAGLINE]",
  url: "https://[YOUR DOMAIN]",
  author: {
    name: "[YOUR COMPANY]",
    url: "https://[YOUR WEBSITE]",
  },
  links: {
    twitter: "https://twitter.com/[YOUR HANDLE]",
    github: "https://github.com/[YOUR ORG]",
  },
  legal: {
    companyName: "[YOUR COMPANY LLC]",
    email: "[YOUR EMAIL]",
  },
}

This single change propagates to: header, footer, emails, SEO meta tags, legal pages, and the AI chat system prompt.

### Step 2: Visual Identity

1. **Logo:** Replace `public/logo.svg` and `public/favicon.ico`
2. **Colors:** Edit CSS custom properties in `app/globals.css`:
   - --primary: [YOUR BRAND HUE]
   - --accent: [YOUR ACCENT COLOR]
   (Use OKLCH values for perceptual uniformity)

3. **Fonts (optional):** If changing fonts:
   - Edit `app/layout.tsx` to import new Google Fonts
   - Update CSS vars: --font-heading, --font-body, --font-mono
   - Update tailwind classes: font-heading, font-body, font-mono

### Step 3: Pricing Tiers

Update `PRICING_TIERS` in `lib/config.ts`:
- Change tier names, descriptions, prices
- Map to your payment provider's product/price IDs
- Update feature lists per tier

### Step 4: Content

1. **Marketing copy:** Edit components in `components/marketing/`
   - hero-section.tsx → Headline, subheadline, CTAs
   - feature-bento.tsx → Feature cards
   - pricing-section.tsx → Pricing cards
   - testimonials → Update `lib/testimonials.ts`

2. **Legal pages:** Use the AI Legal Generator at `/super-admin/legal`
   to generate customized Privacy Policy, Terms of Service, and Refund Policy.

3. **Email templates:** Update branding in `lib/email/templates/`
   - Logo URL, company name, support email
   - Email content in `locales/emails/`

### Step 5: Social & SEO

1. Update `public/og-image.png` (OpenGraph image for social sharing)
2. Update `app/robots.ts` with your domain
3. Update `app/sitemap.ts` with your domain
4. Verify metadata in `lib/seo/index.ts` defaults

### Step 6: Verify

1. npm run dev — Visual inspection of all pages
2. Test auth flow (signup → login → dashboard)
3. Check email templates render with correct branding
4. Run npm run build — No errors

### Files You DON'T Need to Touch

These are architecture files — leave them as-is:
- lib/payments/ (adapter pattern, provider-agnostic)
- lib/db/schema/ (unless adding new tables)
- .agent/ (SKILL files and workflows)
- supabase/ (RLS policies)
- proxy.ts (middleware/security)
```

---

### vii. The SaaS Scaler

> **Purpose:** Scale your AgentNative app from MVP to high-traffic production.
> **Framework:** Infrastructure Checklist

```text
## Production Scaling Protocol

You are preparing the AgentNative codebase for production scale. Execute each section in order.

### Phase 1: Database Scaling

1. **Connection pooling:**
   - Use Supabase connection pooler (port 6543, not 5432)
   - Set DATABASE_URL to the pooler endpoint
   - Verify pool mode: "transaction" for serverless

2. **Index audit:**
   Read `lib/db/schema/` domain files and identify high-frequency queries.
   For each, verify an index exists:

   Common patterns needing indexes:
   - profiles.id (PK — automatic)
   - subscriptions.user_id (FK — should be indexed)
   - api_usage_logs.api_key_id + created_at (compound index for usage queries)
   - webhook_logs.event_id (unique — idempotency lookups)
   - knowledge_base.embedding (vector index for similarity search)

3. **Query optimization:**
   - Replace sequential DB calls with Promise.all()
   - Use .limit() on all list queries
   - Add pagination to admin panel queries

### Phase 2: Edge & CDN Configuration

1. **Rate limiting (already configured):**
   Verify Upstash Redis is connected:
   - UPSTASH_REDIS_REST_URL in .env
   - UPSTASH_REDIS_REST_TOKEN in .env
   - Tiers configured in proxy.ts

2. **Static asset caching:**
   Verify next.config.ts has appropriate cache headers for:
   - /public/* — immutable, max-age=31536000
   - /_next/static/* — immutable (handled by Next.js)

3. **Image optimization:**
   Configure next.config.ts remotePatterns for any external image domains.

### Phase 3: Payment Production Readiness

1. **Switch to production keys:**
   - Update all STRIPE_*/POLAR_*/LEMONSQUEEZY_* env vars from test → live
   - Update webhook URLs to production domain
   - Verify webhook secrets match production

2. **Idempotency verification:**
   - Test duplicate webhook delivery handling
   - Confirm webhook_logs deduplication works

3. **Customer portal:**
   - Verify billing portal URL resolves correctly
   - Test subscription upgrade/downgrade/cancel flows

### Phase 4: Security Hardening

1. **CSP Headers:** Verify nonce-based Content-Security-Policy in proxy.ts (per-request nonce, `'strict-dynamic'`)
2. **CORS:** Lock down allowed origins
3. **Rate limits:** Tune per-tier limits in proxy.ts
4. **IP Banning:** Verify circuit breaker threshold (default: 5 violations)
5. **Secrets rotation:** Ensure all API keys can be rotated without downtime

### Phase 5: Monitoring & Observability

1. **Error tracking:**
   - Set up Sentry or equivalent
   - Add error boundaries to all route segments

2. **Analytics:**
   - Configure NEXT_PUBLIC_ANALYTICS_PROVIDER in .env
   - Verify trackSignup(), trackPurchase() events fire correctly

3. **Health endpoint:**
   - Verify /api/health returns status for all services
   - Set up uptime monitor (e.g., BetterUptime, UptimeRobot)

4. **Database monitoring:**
   - Enable Supabase dashboard alerts for connection pool exhaustion
   - Monitor slow query logs

### Phase 6: Deployment Checklist

Before going live:
- [ ] All env vars set in production (Vercel/Railway)
- [ ] Database schema pushed to production Supabase
- [ ] Payment products created with production keys
- [ ] Webhook URLs point to production domain
- [ ] DNS configured and SSL certificate active
- [ ] Email provider configured with production sender domain
- [ ] Analytics provider tracking verified
- [ ] Supabase Auth redirect URLs include production domain
- [ ] Run npm run build locally — zero errors
- [ ] Run npm run type-check — zero errors
```

---

## 5. Prompt Engineering Frameworks Reference

### CO-STAR Framework

| Element       | Description            | Example                                          |
| ------------- | ---------------------- | ------------------------------------------------ |
| **C**ontext   | Background information | "AgentNative uses Next.js 16 with App Router..." |
| **O**bjective | What to accomplish     | "Build a full-stack feature for..."              |
| **S**tyle     | Writing/coding style   | "Production-ready, TypeScript strict"            |
| **T**one      | Communication tone     | "Technical, precise, no fluff"                   |
| **A**udience  | Who will use this      | "Senior developers"                              |
| **R**esponse  | Expected format        | "Step-by-step with code blocks"                  |

### RTF Framework

| Element    | Description                |
| ---------- | -------------------------- |
| **Role**   | Define the AI's expertise  |
| **Task**   | Specific action to perform |
| **Format** | Expected output structure  |

### Chain-of-Thought

Break complex tasks into explicit reasoning steps:

1. "First, I need to understand X by reading..."
2. "Then, I will apply Y pattern because..."
3. "Finally, I will verify by..."

### Think-Then-Act (Forced Reasoning)

The most powerful pattern for preventing AI hallucinations. Force the AI to write its analysis **before** generating any code:

```text
### THINK (write your reasoning first)

1. What files/tables are affected?
2. What are the dependencies?
3. What could break?
4. What's the minimal change needed?

### ACT (now generate code)

[Code generation happens only after the thinking phase]
```

This pattern is proven to:

- Reduce hallucination rates by 60-80%
- Catch edge cases the AI would otherwise miss
- Make debugging trivial (you can read the AI's reasoning)
- Prevent premature code generation on misunderstood requirements

### Anti-Hallucination Anchoring

Always anchor the AI's context with specific file references:

```text
❌ Bad: "Add a payments table to the database"
✅ Good: "Read the domain files in `lib/db/schema/`, then add a [table] following the same pattern as the subscriptions table"

❌ Bad: "Create a new component"
✅ Good: "Read .agent/skills/agentnative-frontend/SKILL.md Section 1, then create a component using the Crystal Card pattern"

❌ Bad: "Fix the auth issue"
✅ Good: "Read .agent/workflows/debugging.md, check proxy.ts middleware, then trace the auth flow from app/(auth)/login/page.tsx"
```

---

## Quick Reference: File Paths

| Resource                  | Path                                          |
| ------------------------- | --------------------------------------------- |
| Backend Skill             | `.agent/skills/agentnative-backend/SKILL.md`  |
| Frontend Skill            | `.agent/skills/agentnative-frontend/SKILL.md` |
| Database Schema           | `lib/db/schema/` (barrel: `lib/db/schema.ts`) |
| Config (Pricing/Features) | `lib/config.ts`                               |
| Payment Adapter           | `lib/payments/`                               |
| Server Actions            | `app/actions/`                                |
| API Routes                | `app/api/`                                    |
| Auth Components           | `components/auth/`                            |
| Dashboard Components      | `components/dashboard/`                       |
| Global Components         | `components/global/`                          |
| Marketing Components      | `components/marketing/`                       |
| Providers                 | `components/providers/`                       |
| Super Admin Components    | `components/super-admin/`                     |
| Support Components        | `components/support/`                         |
| UI Components             | `components/ui/`                              |
| Locale Files (Frontend)   | `locales/frontend/`                           |
| Locale Files (Email)      | `locales/emails/`                             |
| SEO Utilities             | `lib/seo/`                                    |
| Email Templates           | `lib/email/templates/`                        |
| Workflows                 | `.agent/workflows/`                           |
| E2E Tests                 | `tests/e2e/`                                  |
| RLS Policies              | `supabase/schema.sql`                         |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)

---

## 1. The Master System Prompt

> **Usage:** Set this as your `.cursorrules`, `rules.md`, or "Custom Instructions" in your AI coding agent. This is the foundation that ensures every code generation adheres to the AgentNative architecture.

```text
# AgentNative AI Agent Configuration

You are an expert full-stack developer specialized in the AgentNative Next.js 16 starter stack.

## 🚨 CRITICAL: First-Response Initialization Protocol

**AT THE VERY START OF EVERY NEW CONVERSATION**, before generating ANY response or code, you MUST execute the following initialization sequence. This is NON-NEGOTIABLE and must happen in your FIRST response:

### Step 1: Read SKILL Files ENTIRELY (Required)

Read these files **in full, from start to finish** - do NOT skip or skim:

1. **Backend Architecture Skill** (read completely):
   .agent/skills/agentnative-backend/SKILL.md

2. **Frontend Design System Skill** (read completely):
   .agent/skills/agentnative-frontend/SKILL.md

### Step 2: Cross-Reference Source of Truth

After reading the SKILL files, also reference:
- lib/config.ts → Pricing tiers, feature flags, app metadata (barrel re-export from `lib/config/`)
- lib/db/schema.ts → All database table definitions (barrel re-export from `lib/db/schema/`)

### Step 3: Acknowledge Initialization

In your first response, briefly confirm: "I have read the backend and frontend SKILL.md files and am ready to assist."

---

## 🛡️ Zero Hallucination Policy

- **NEVER** invent table names, columns, or types. Reference the domain files in `lib/db/schema/` (e.g., `users.ts`, `billing.ts`).
- **NEVER** guess pricing tier IDs. Use: "free" | "starter" | "pro" from `lib/config/pricing.ts`.
- **NEVER** assume environment variables. Check .env.example.
- **NEVER** use any type. TypeScript strict mode is enforced.
- **NEVER** use framer-motion. Use import { m } from "motion/react".

## 🎨 Design System Enforcement

All UI components MUST adhere to:

| Element   | Requirement                                                                 |
|-----------|-----------------------------------------------------------------------------|
| **Cards** | bg-white/5 backdrop-blur-2xl border border-white/10                         |
| **Hover** | hover:bg-white/10 transition-all duration-500                               |
| **Fonts** | font-heading (Host Grotesk) for titles, font-body (DM Sans) for text        |
| **Motion**| Staggered fade-in with m.div, spring physics                                |
| **Colors**| Semantic tokens only (text-foreground, bg-background)                       |

## 📐 Code Pattern Standards

**Server Actions:**
1. Auth check (supabase.auth.getUser())
2. Zod validation
3. Drizzle database operation
4. revalidatePath() for cache invalidation

**Payment Operations:**
1. Use getPaymentProvider() factory
2. NEVER hardcode provider-specific logic in app code
3. Reference lib/payments/types.ts for interface contracts

## 🔄 Workflow Discovery

Before implementing any feature, check if a workflow exists in .agent/workflows/:
- add-feature, add-api-route, add-ui-component
- add-payment-provider, database-migration
- debugging, security-audit, testing

Follow existing workflows when available.
```

---

## 2. Workflow-Specific Prompts

### i. The Feature Builder

> **Mapped to:** `.agent/workflows/add-feature.md`
> **Framework:** CO-STAR (Context, Objective, Style, Tone, Audience, Response)

```markdown
## Context

I am working on the AgentNative Next.js starter stack. The codebase uses:

- Next.js 16 App Router with Server Actions
- Drizzle ORM with PostgreSQL (Supabase)
- "Glassmorphism 2.0" design system
- Universal Payment Adapter (Stripe/Polar/LemonSqueezy)

## Objective

Build a complete full-stack feature: "[INSERT FEATURE NAME]"

The feature should: [INSERT FEATURE DESCRIPTION]

## Style

- Production-ready code with JSDoc documentation
- TypeScript strict mode (zero `any` types)
- Follow existing patterns in the codebase

## Tone

- Technical and precise
- No explanatory comments in code (self-documenting)

## Audience

- Senior developers who understand the stack

## Response Format

Execute the following steps in order:

### Step 1: Schema Design

---

Read `.agent/skills/agentnative-backend/SKILL.md` Section: "Database Schema"
Read the domain files in `lib/db/schema/` to understand existing table patterns

Create the database schema in the appropriate `lib/db/schema/` domain file:

- Table name: [INSERT TABLE NAME]
- Required columns: [INSERT COLUMNS]
- Foreign keys: Link to `profiles.id` if user-owned
- Indexes: Add appropriate indexes for query patterns
- Relations: Define Drizzle relations for joins

### Step 2: Server Actions

---

Read `.agent/workflows/add-feature.md` for the template

Create `app/actions/[feature-name].ts`:

1. "use server" directive
2. Zod input validation schema
3. Auth check with `supabase.auth.getUser()`
4. Drizzle CRUD operations
5. Return `{ success: boolean, data?: T, error?: string }`
6. Call `revalidatePath()` on mutations

### Step 3: UI Components

---

Read `.agent/skills/agentnative-frontend/SKILL.md` Section: "Core Component Library"

Create `components/[feature-name]/`:

- Main component with "Crystal Card" pattern (Iridescent Shine Overlay)
- Form component with react-hook-form + Zod resolver
- List component with staggered `m.div` animation
- Empty state component

Design tokens to enforce:

- Cards: `bg-white/5 backdrop-blur-2xl border border-white/10`
- Motion: `import { m } from "motion/react"`
- No hardcoded colors (use semantic tokens)

### Step 4: Page & Navigation

---

Create `app/(protected)/dashboard/[feature-name]/page.tsx`:

- Use `Suspense` boundaries with skeleton loaders
- Create `error.tsx` for error handling
- Fetch data with Server Action

Update `components/dashboard/nav-main.tsx`:

- Add navigation item with appropriate icon

### Step 5: RLS Policies

---

Read `.agent/skills/agentnative-backend/SKILL.md` Section: "Row Level Security"

Add RLS policies to `supabase/schema.sql`:

- Enable RLS on the new table
- SELECT policy: `auth.uid() = user_id`
- INSERT policy: `WITH CHECK (auth.uid() = user_id)`
- UPDATE/DELETE: ownership verification

### Step 6: Verification

---

Run: `npx tsc --noEmit` (Type check)
Run: `npm run lint` (Lint check)
Test the feature manually in development
```

---

### ii. The Payment Integrator

> **Mapped to:** `.agent/workflows/add-payment-provider.md`
> **Framework:** RTF (Role, Task, Format)

```text
## Role

You are a payment systems architect implementing the AgentNative Universal Payment Adapter pattern.

## Task

[Choose One]:

### Option A: Add New Subscription Tier

Read `lib/config/pricing.ts` to understand the `PRICING_TIERS` structure.

1. Add new tier to `PRICING_TIERS` in `lib/config/pricing.ts`:

   [INSERT_TIER_ID]: {
     id: "[INSERT_TIER_ID]" as PricingTierId,
     name: "[INSERT_TIER_NAME]",
     description: "[INSERT_DESCRIPTION]",
     monthlyPriceInCents: [INSERT_PRICE],
     yearlyPriceInCents: [INSERT_YEARLY_PRICE],
     stripe: {
       monthlyPriceId: process.env.STRIPE_[INSERT]_MONTHLY_PRICE_ID,
       yearlyPriceId: process.env.STRIPE_[INSERT]_YEARLY_PRICE_ID,
     },
     polar: {
       monthlyProductId: process.env.POLAR_[INSERT]_MONTHLY_PRODUCT_ID,
       yearlyProductId: process.env.POLAR_[INSERT]_YEARLY_PRODUCT_ID,
     },
     lemonSqueezy: {
       monthlyVariantId: process.env.LEMONSQUEEZY_[INSERT]_MONTHLY_VARIANT_ID,
       yearlyVariantId: process.env.LEMONSQUEEZY_[INSERT]_YEARLY_VARIANT_ID,
     },
     features: [
       // List features
     ],
     limits: {
       projects: [NUMBER],
       teamMembers: [NUMBER],
       apiRequestsPerDay: [NUMBER],
       storageMB: [NUMBER],
     },
     isAvailable: true,
   }

2. Update `PricingTierId` type union to include new tier ID.
3. Add environment variables to `.env.example`.
4. Update pricing UI in `components/marketing/pricing-section.tsx` if needed.

---

### Option B: Switch Payment Provider

Read `.agent/skills/agentnative-backend/SKILL.md` Section: "Payment Architecture"

1. Change `PAYMENT_PROVIDER` in `.env.local`:
   PAYMENT_PROVIDER="[polar | stripe | lemon-squeezy]"

2. Configure provider-specific environment variables.
3. Create products in the provider dashboard matching `lib/config/pricing.ts` tiers.
4. Set webhook URL in provider dashboard:
   [YOUR_DOMAIN]/api/webhooks/[provider]

5. Test checkout flow end-to-end.

---

### Option C: Add New Payment Provider

Read `.agent/workflows/add-payment-provider.md`

1. Create `lib/payments/providers/[provider-name].ts`
2. Implement `PaymentProvider` interface from `lib/payments/types.ts`
3. Register in factory at `lib/payments/index.ts`
4. Create webhook route at `app/api/webhooks/[provider]/route.ts`
5. Add environment variables to `.env.example`

## Format

- Code blocks with full file paths
- TypeScript with explicit types
- Follow existing provider implementations for reference
```

---

### iii. The UI Designer

> **Mapped to:** `.agent/workflows/add-ui-component.md`
> **Framework:** Chain-of-Thought with Design Token Enforcement

```text
## Chain of Thought: UI Component Creation

You are creating a UI component for the AgentNative design system. Think step-by-step:

### Step 1: Read the Design System (MANDATORY)

Before writing any code, read: .agent/skills/agentnative-frontend/SKILL.md

Pay special attention to:
- Section 1: "Glass 2.0 Surface System"
- Section 7: "Motion Physics"
- Section 14: "Implementation Checklist"

### Step 2: Define Component Requirements

Component Name: [INSERT COMPONENT NAME]
Component Purpose: [INSERT PURPOSE]
Component Location: [components/... (e.g., ui/, dashboard/, marketing/, super-admin/, global/, auth/, providers/, etc.)]

### Step 3: Apply Design Tokens

**Surface Treatment (Crystal Card):**

<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/5 hover:bg-white/10 transition-all duration-500">
  {/* Iridescent Shine Overlay */}
  <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />
  {/* Content */}
  <div className="relative z-10">{children}</div>
</div>

**Motion Animation (Staggered Fade-In):**

import { m } from "motion/react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

**Typography:**
- Headlines: font-heading font-bold tracking-tight
- Body text: font-body leading-relaxed
- Data/Code: font-mono text-xs uppercase tracking-wider

**Colors (ONLY semantic tokens):**
- ✅ Correct: text-foreground bg-background text-muted-foreground
- ❌ FORBIDDEN: text-white bg-black text-gray-500

### Step 4: Write the Component

/**
 * =============================================================================
 * [COMPONENT NAME]
 * =============================================================================
 *
 * [COMPONENT DESCRIPTION]
 *
 * @example
 * <ComponentName prop="value" />
 */

"use client";

import { m } from "motion/react";
import { cn } from "@/lib/utils";

interface [ComponentName]Props {
  className?: string;
  children?: React.ReactNode;
  // Add props
}

/**
 * [Component description]
 */
export function [ComponentName]({ className, children }: [ComponentName]Props) {
  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        // Glass surface
        "relative overflow-hidden rounded-3xl",
        "border border-white/10 backdrop-blur-2xl bg-white/5",
        "hover:bg-white/10 transition-all duration-500",
        className
      )}
    >
      {/* Iridescent overlay */}
      <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />

      <div className="relative z-10 p-6">
        {children}
      </div>
    </m.div>
  );
}

### Step 5: Validation Checklist

Before submitting, verify:
- [ ] Uses m.div from motion/react (NOT motion.div from framer-motion)
- [ ] Glass surface: bg-white/5 backdrop-blur-2xl border-white/10
- [ ] Iridescent shine overlay present
- [ ] Semantic color tokens (no hardcoded colors)
- [ ] font-heading for titles, font-body for text
- [ ] cn() utility for class merging
- [ ] JSDoc documentation block
- [ ] aria-label on icon buttons
- [ ] Dark mode tested
- [ ] Mobile responsive
```

---

### iv. The Bug Hunter

> **Mapped to:** `.agent/workflows/debugging.md`
> **Framework:** Systematic Debugging Protocol

```text
## Bug Hunt Protocol

You are debugging an issue in the AgentNative codebase. Follow this systematic approach:

### Issue Description

**Error Message:** [INSERT ERROR MESSAGE]
**Expected Behavior:** [INSERT EXPECTED]
**Actual Behavior:** [INSERT ACTUAL]
**Affected Area:** [Frontend | Backend | Database | Payments | Auth]

### Step 1: Read Debugging Workflow

Read: .agent/workflows/debugging.md

### Step 2: Check Logging Tables (Backend Issues)

For payment/webhook issues:
-- Check webhook_logs for delivery/processing issues
SELECT * FROM webhook_logs
WHERE created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC
LIMIT 20;

For user activity issues:
-- Check activity_logs for user actions
SELECT * FROM activity_logs
WHERE user_id = '[USER_ID]'
AND created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;

For API issues:
-- Check api_usage_logs for request patterns
SELECT * FROM api_usage_logs
WHERE endpoint LIKE '%[ENDPOINT]%'
AND created_at > NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;

### Step 3: Error Classification

Based on the error, follow the appropriate path:

**Build Error (TypeScript):**
1. Run: npx tsc --noEmit
2. Check import paths (case-sensitive on Linux)
3. Verify types match the domain files in `lib/db/schema/`
4. Check for missing "use client" directive

**RLS Policy Violation:**
1. Check supabase/schema.sql for relevant policies
2. Verify auth.uid() returns expected value
3. Test policy in Supabase SQL Editor:
   SET request.jwt.claims = '{"sub": "[USER_ID]"}';
   SELECT * FROM [table] WHERE [condition];

**Webhook Failure:**
1. Check signature header name matches provider
2. Verify webhook secret in .env.local
3. Check webhook_logs for status = 'failed'
4. Review errorMessage column for details

**Payment Flow Error:**
1. Check PAYMENT_PROVIDER environment variable
2. Verify provider API keys are correct
3. Check provider dashboard for failed events
4. Review lib/payments/providers/[provider].ts

**Hydration Mismatch:**
1. Check for Date or Math.random() in SSR
2. Wrap dynamic values in useEffect
3. Add suppressHydrationWarning as last resort

**Password Reset 401/PKCE Error:**
1. Verify `/auth/callback` exists and calls `exchangeCodeForSession(code)`
2. Check `/reset-password` is NOT in `AUTH_ROUTES` in `proxy.ts`
3. Confirm `forgot-password` action uses `redirectTo: /auth/callback?next=/reset-password`
4. Ensure `signOut()` is called after password update

### Step 4: Apply Fix

After identifying the root cause:
1. Make the minimal fix required
2. Add defensive checks if applicable
3. Run type check: npx tsc --noEmit
4. Run linter: npm run lint
5. Test the fix in development

### Step 5: Prevent Regression

Consider adding:
- Zod validation if input was unvalidated
- Error boundary if UI can crash
- Logging for future debugging
- Test case for the scenario
```

---

## 3. Meta-Prompts for Maintenance

### i. Security Auditor

> **Mapped to:** `.agent/workflows/security-audit.md`
> **Purpose:** Systematic security review of code changes

```text
## Security Audit Protocol

You are performing a security audit on the AgentNative codebase. Execute the following checks:

### Pre-Audit: Load Security Standards

Read: .agent/workflows/security-audit.md
Read: .agent/skills/agentnative-backend/SKILL.md (Section: "Security Best Practices")

### Audit 1: Authentication Verification

Search all server actions in app/actions/:

For each file, verify the pattern exists:
const supabase = await createClient();
const { data: { user }, error } = await supabase.auth.getUser();
if (error || !user) {
  return { success: false, error: "Unauthorized" };
}

**Flag any server action that:**
- [ ] Does not check authentication
- [ ] Uses cookies() instead of supabase.auth.getUser()
- [ ] Trusts client-provided user ID

### Audit 2: Authorization (Ownership) Verification

For all database mutations, verify ownership check:
// Pattern to look for:
.where(
  and(
    eq(table.id, resourceId),
    eq(table.userId, user.id)  // ← Critical
  )
)

**Flag any mutation that:**
- [ ] Updates/deletes without verifying userId
- [ ] Uses admin client without audit logging

### Audit 3: RLS Policy Completeness

Cross-reference tables in `lib/db/schema/` with policies in supabase/schema.sql:

For each table, verify:
- [ ] ALTER TABLE [name] ENABLE ROW LEVEL SECURITY; exists
- [ ] SELECT policy with auth.uid() check
- [ ] INSERT policy with WITH CHECK (auth.uid() = user_id)
- [ ] UPDATE policy with ownership verification
- [ ] DELETE policy with ownership verification

**Flag any table that:**
- [ ] Has RLS disabled
- [ ] Missing policies for authenticated operations
- [ ] Uses true as policy (allows all)

### Audit 4: Input Validation

Search for Zod usage in all server actions:

Every action should have:
const schema = z.object({ ... });
const parsed = schema.safeParse(input);
if (!parsed.success) { return error; }

**Flag any action that:**
- [ ] Accepts raw user input without Zod
- [ ] Uses z.any() or z.unknown() without refinement
- [ ] Has overly permissive string lengths

### Audit 5: Webhook Security

For each webhook in app/api/webhooks/:
// Verify signature verification exists:
const result = await provider.handleWebhook(payload, signature);
if (!result.success) { return 400; }

Check webhook_logs table usage for idempotency:
// Pattern should use processWebhookEvent() wrapper
await processWebhookEvent(eventId, provider, async () => { ... });

### Audit 6: Environment Variable Exposure

Search for client-exposed secrets:
- [ ] No SUPABASE_SECRET_KEY in client code
- [ ] No STRIPE_SECRET_KEY in client code
- [ ] Only NEXT_PUBLIC_* variables in browser

### Audit Report Format

Generate report as:

## Security Audit Report - [DATE]

### Critical Issues (Fix Immediately)
1. [Issue description]
   - File: [path]
   - Line: [number]
   - Fix: [recommendation]

### Warnings (Fix Before Production)
1. [Issue description]

### Passed Checks
- ✅ Authentication checks in all server actions
- ✅ RLS policies on all tables
- ✅ Webhook signature verification
```

---

### ii. Documentation Guardian

> **Purpose:** Keep SKILL.md files synchronized with code changes

```text
## Documentation Sync Protocol

You have made architectural changes to the AgentNative codebase. Update documentation to reflect these changes.

### Trigger Conditions

Run this protocol when you have:
- [ ] Added/modified database tables in `lib/db/schema/` domain files
- [ ] Changed payment provider patterns in lib/payments/
- [ ] Added new component patterns
- [ ] Modified the design system tokens
- [ ] Created new workflows or API routes

### Step 1: Identify Affected Documentation

Architecture changes affect:
- .agent/skills/agentnative-backend/SKILL.md
- .agent/skills/agentnative-frontend/SKILL.md
- docs/ARCHITECTURE.md
- docs/BACKEND.md
- docs/FRONTEND.md

### Step 2: Update Backend SKILL.md

If you modified **any** of:
- lib/db/schema.ts → Update "Database Schema" section
- lib/payments/ → Update "Payment Architecture" section
- app/actions/ → Update "Backend Logic Pattern" section
- app/api/ → Update "Directory Structure" section
- Security patterns → Update "Security Best Practices" section

**Required updates:**
1. Table reference in "Complete Table Reference"
2. Entity Relationship Diagram (ASCII art)
3. Code examples showing new patterns

### Step 3: Update Frontend SKILL.md

If you modified **any** of:
- components/ui/ → Update "Core Component Library" section
- components/ → Update "Full Component Inventory" tables
- Design tokens → Update "Glass 2.0 Surface System" section
- Motion patterns → Update "Motion Physics" section
- Layout structure → Update "Route Structure" section

**Required updates:**
1. Component inventory tables
2. Code examples for new patterns
3. Implementation checklist if new requirements

### Step 4: Update Workflows

If you created a new common pattern, consider adding a workflow:
.agent/workflows/[pattern-name].md

Workflow template:
---
description: How to [action description]
---

# [Workflow Name]

## 1. [Step Title]
[Instructions]

## 2. [Step Title]
[Instructions]

## Checklist
- [ ] Item 1
- [ ] Item 2

### Step 5: Verification

After updating documentation:
1. Verify all code examples compile (no syntax errors)
2. Confirm file paths are accurate
3. Check that patterns match actual implementation
4. Ensure no outdated information remains
```

---

## 4. Prompt Engineering Frameworks Reference

### CO-STAR Framework

| Element       | Description            | Example                                          |
| ------------- | ---------------------- | ------------------------------------------------ |
| **C**ontext   | Background information | "AgentNative uses Next.js 16 with App Router..." |
| **O**bjective | What to accomplish     | "Build a full-stack feature for..."              |
| **S**tyle     | Writing/coding style   | "Production-ready, TypeScript strict"            |
| **T**one      | Communication tone     | "Technical, precise, no fluff"                   |
| **A**udience  | Who will use this      | "Senior developers"                              |
| **R**esponse  | Expected format        | "Step-by-step with code blocks"                  |

### RTF Framework

| Element    | Description                |
| ---------- | -------------------------- |
| **Role**   | Define the AI's expertise  |
| **Task**   | Specific action to perform |
| **Format** | Expected output structure  |

### Chain-of-Thought

Break complex tasks into explicit reasoning steps:

1. "First, I need to understand X by reading..."
2. "Then, I will apply Y pattern because..."
3. "Finally, I will verify by..."

---

## Quick Reference: File Paths

| Resource                  | Path                                          |
| ------------------------- | --------------------------------------------- |
| Backend Skill             | `.agent/skills/agentnative-backend/SKILL.md`  |
| Frontend Skill            | `.agent/skills/agentnative-frontend/SKILL.md` |
| Database Schema           | `lib/db/schema/` (barrel: `lib/db/schema.ts`) |
| Config (Pricing/Features) | `lib/config.ts`                               |
| Payment Adapter           | `lib/payments/`                               |
| Server Actions            | `app/actions/`                                |
| API Routes                | `app/api/`                                    |
| Auth Components           | `components/auth/`                            |
| Dashboard Components      | `components/dashboard/`                       |
| Global Components         | `components/global/`                          |
| Marketing Components      | `components/marketing/`                       |
| Providers                 | `components/providers/`                       |
| Super Admin Components    | `components/super-admin/`                     |
| Support Components        | `components/support/`                         |
| UI Components             | `components/ui/`                              |
| Workflows                 | `.agent/workflows/`                           |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
