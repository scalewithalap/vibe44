---
name: agentnative-backend
description: Authoritative backend architecture standards, database schema, payment systems, and security policies for AI agent consumption. Covers Server Actions, API routes, Drizzle ORM schema (25+ tables), Universal Payment Adapter (Stripe/Polar/Lemon Squeezy/Dodo/Creem), Supabase Auth with RBAC, RAG pipeline with pgvector, ElevenLabs voice, Upstash rate limiting with circuit breaker, email adapter, affiliate system, Universal Analytics Adapter (9 providers), and OpenAPI 3.0.3 documentation.
---

# AgentNative Backend Architecture

> **AI Agent Optimization**: This document is the **single source of truth** for all backend development.
>
> **How to use this document:**
>
> - All code generation **MUST** conform to these patterns — deviating creates inconsistencies
> - Each section is self-contained for surgical token usage — read only the sections you need
> - Anti-pattern blocks (❌) show what **NOT** to do — these are common AI hallucination traps
> - Decision rationale blocks (💡) explain **WHY** a pattern exists — use these to make informed trade-offs
> - Code examples are **production-ready** — copy them directly, don't simplify or modify the structure

> [!CAUTION]
> **Top 5 AI Agent Mistakes in This Codebase:**
>
> 1. Using `role === 'admin'` for platform checks instead of `role === 'super-admin'`
> 2. Importing payment providers directly instead of using `getPaymentProvider()` factory
> 3. Using `auth.uid()` instead of `(select auth.uid())` in RLS policies (performance)
> 4. Creating API routes for mutations that should be Server Actions
> 5. Using `apiVersion: 'v2'` for embeddings (must be `'v1'` for `text-embedding-004`)

---

## ⚠️ Critical Concepts (Read First)

> [!IMPORTANT]
> **Role Distinction**: This system has TWO different "admin" roles stored in DIFFERENT tables.
> Confusing them is the #1 cause of authorization bugs in this codebase.
>
> | Role                     | Table         | Field                  | Purpose                                | Check Location             |
> | ------------------------ | ------------- | ---------------------- | -------------------------------------- | -------------------------- |
> | **Platform Super-Admin** | `profiles`    | `role = 'super-admin'` | Full system access (`/admin/*` routes) | `proxy.ts`, Server Actions |
> | **Organization Owner**   | `org_members` | `role = 'owner'`       | Full org management, can delete org    | `organization.ts`          |
> | **Organization Admin**   | `org_members` | `role = 'admin'`       | Org-level management, invite members   | `organization.ts`          |
> | **Organization Member**  | `org_members` | `role = 'member'`      | View-only org access                   | `organization.ts`          |
>
> **NEVER** use `role = 'admin'` for platform admin checks. Platform admins use `role = 'super-admin'`.
>
> ```typescript
> // ✅ CORRECT: Platform admin check
> if (profile?.role !== "super-admin") { redirect("/dashboard"); }
>
> // ❌ WRONG: This checks org admin, not platform admin
> if (profile?.role !== "admin") { ... }
>
> // ❌ WRONG: Checking org role from profiles table (roles are in org_members)
> if (profile?.role === "owner") { ... }
> ```

> [!IMPORTANT]
> **Server Action vs API Route Decision Matrix**: When creating new backend logic, the wrong choice
> creates unnecessary complexity. Server Actions are the **default** — only use API Routes for the
> specific cases listed in the [Backend Logic Pattern](#backend-logic-pattern) section.

> [!IMPORTANT]
> **Supabase Client Selection**: Using the wrong client causes auth bypass or RLS failures.
>
> | Client           | Import                      | When to Use                                 | RLS         |
> | ---------------- | --------------------------- | ------------------------------------------- | ----------- |
> | **Browser**      | `createBrowserClient()`     | Client Components only                      | ✅ Enforced |
> | **Server (SSR)** | `createClient()`            | Server Components, Server Actions           | ✅ Enforced |
> | **Service Role** | `createServiceRoleClient()` | Webhooks, admin operations, background jobs | ❌ Bypassed |
>
> **Rule**: Use `createClient()` for 95% of cases. Only use Service Role when you explicitly need to bypass RLS (e.g., webhook handlers, admin bulk operations).

---

## Table of Contents

0. [⚠️ Critical Concepts (Read First)](#️-critical-concepts-read-first)
1. [Core Stack](#core-stack)
2. [Directory Structure](#directory-structure)
3. [Backend Logic Pattern](#backend-logic-pattern)
4. [Database Schema](#database-schema)
5. [Environment Variables](#environment-variables)
6. [Payment Architecture](#payment-architecture)
7. [Webhook Security](#webhook-security)
8. [Email Architecture](#email-architecture)
9. [AI Services](#ai-services)
10. [Authentication &amp; Middleware](#authentication--middleware)
11. [Rate Limiting](#rate-limiting)
12. [Row Level Security (RLS)](#row-level-security-rls)
13. [Storage Security](#storage-security)
14. [Support &amp; Admin System](#support--admin-system)
15. [Organization System (RBAC)](#organization-system-rbac)
16. [Affiliate System](#affiliate-system)
17. [API Documentation](#api-documentation)
18. [oRPC Type-Safe API Layer](#orpc-type-safe-api-layer)
19. [Trigger.dev Background Tasks](#triggerdev-background-tasks)
20. [Security Best Practices](#security-best-practices)
21. [Code Documentation Standards](#code-documentation-standards)
22. [Analytics (Universal Adapter)](#analytics-universal-adapter)
23. [Admin Impersonation](#admin-impersonation)
24. [Internationalization (i18n)](#internationalization-i18n)
25. [Development Workflows](#development-workflows)

---

## Core Stack

| Layer          | Technology              | Purpose                                                                                   |
| :------------- | :---------------------- | :---------------------------------------------------------------------------------------- |
| **Framework**  | Next.js 16 (App Router) | Server Actions, RSC, Edge Runtime                                                         |
| **Language**   | TypeScript 5 (Strict)   | Zero `any`, full type coverage                                                            |
| **Database**   | PostgreSQL (Supabase)   | RLS, Realtime, pgvector for RAG                                                           |
| **ORM**        | Drizzle ORM             | Type-safe SQL, migrations                                                                 |
| **Auth**       | Supabase Auth           | OAuth, Magic Link, Session Management                                                     |
| **Payments**   | Universal Adapter       | Stripe / Polar / Lemon Squeezy / Dodo / Creem (swappable)                                 |
| **Email**      | Postmark / Resend       | Transactional emails via Content Adapter                                                  |
| **AI**         | Google Gemini           | Chat (2.5-flash-lite), Embeddings (v1 API)                                                |
| **Queue**      | Upstash QStash          | Background jobs, scheduled tasks                                                          |
| **Tasks**      | Trigger.dev v4          | Cron jobs, background tasks, retries, observability                                       |
| **Rate Limit** | Upstash Redis           | Edge rate limiting, circuit breaker                                                       |
| **Monitoring** | Sentry                  | Error tracking, performance APM, session replay                                           |
| **Analytics**  | Universal Adapter       | 9 providers: DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric |
| **Validation** | Zod                     | Runtime schema validation                                                                 |

---

## Directory Structure

````
├── app/
│   ├── actions/              # Server Actions (mutations)
│   │   ├── admin.ts          # Admin operations (33KB)
│   │   ├── affiliate.ts      # Affiliate system (14KB)
│   │   ├── api-keys.ts       # API key management (9KB)
│   │   ├── billing.ts        # Subscription management (13KB)
│   │   ├── contact.ts        # Contact form + admin viewer (5KB)
│   │   ├── dashboard.ts      # Dashboard data fetching (13KB)
│   │   ├── onboarding.ts     # User onboarding (6KB)
│   │   ├── organization.ts   # Team/org management (34KB)
│   │   ├── projects.ts       # Project CRUD (7KB)
│   │   ├── support-tickets.ts # Support system (21KB)
│   │   ├── user.ts           # Profile operations (7KB)
│   │   └── waitlist.ts       # Waitlist signup (4KB)
│   │
│   └── api/                  # API Routes (webhooks, external APIs)
│       ├── admin/            # Admin endpoints (12 routes)
│       ├── affiliate/        # Affiliate tracking
│       ├── analytics/        # Usage analytics
│       │   ├── providers/    # 9 providers (DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric)
│       ├── auth/             # Auth callbacks
│       ├── billing/          # Checkout, portal, credit deduction
│       ├── developer/        # API key validation
│       ├── health/           # Health check endpoint
│       ├── invitations/      # Org invitation handling
│       ├── invoices/         # Invoice generation, PDF
│       ├── legal/            # Legal doc generation
│       ├── projects/         # Project API
│       ├── qstash/           # Background job handlers
│       ├── support/          # AI chat, RAG search
│       ├── rpc/[[...rest]]/  # oRPC catch-all handler
│       ├── upload/           # File uploads
│       ├── user/             # User profile, settings
│       ├── waitlist/         # Waitlist API
│       └── webhooks/         # Payment webhooks (Stripe, Polar, LemonSqueezy)
│
├── lib/
│   ├── ai/                   # AI services
│   │   ├── gemini.ts         # Chat client (Gemini 2.5-flash-lite)
│   │   ├── embeddings.ts     # RAG embeddings (text-embedding-004, v1 API)
│   │   ├── elevenlabs.ts     # Voice TTS/STT (ElevenLabs)
│   │
│   ├── db/                   # Database layer
│   │   ├── index.ts          # Drizzle client singleton
│   │   └── schema.ts         # Complete schema (1300+ lines)
│   │
│   ├── payments/             # Universal payment adapter
│   │   ├── index.ts          # Factory (getPaymentProvider)
│   │   ├── types.ts          # PaymentProvider interface, SeatUpdate, PurchaseRecord
│   │   ├── db-sync.ts        # Webhook → DB sync, savePurchase, convertAffiliateReferral
│   │   └── providers/        # Stripe, Polar, LemonSqueezy, Dodo, Creem implementations
│   │
│   ├── email/                # Email system
│   │   ├── index.ts          # Provider factory
│   │   ├── templates/        # React email templates
│   │   └── providers/        # Postmark, Resend implementations
│   │
│   ├── supabase/             # Supabase clients
│   │   ├── client.ts         # Browser client
│   │   └── server.ts         # Server client (SSR, Service Role)
│   │
│   ├── rpc/                  # oRPC type-safe API layer
│   │   ├── server.ts         # Builder + middleware (public/protected/admin)
│   │   ├── router.ts         # Root router aggregating all sub-routers
│   │   ├── client.ts         # Type-safe client (RouterClient<typeof router>)
│   │   └── routers/          # Sub-routers (health, user, developer, billing, support, admin)
│   │
│   ├── config.ts             # Central configuration (pricing, features)
│   ├── ratelimit.ts          # Rate limiting with circuit breaker
│   ├── openapi.ts            # OpenAPI 3.0.3 specification
│   └── validations/          # Zod schemas
│
│   ├── trigger/              # Trigger.dev background tasks
│   │   ├── cleanup-sessions.ts   # Daily cron: delete old logs, revoke expired keys
│   │   ├── reset-usage.ts        # Daily cron: reset billing credits
│   │   ├── trial-expiring.ts     # On-demand: trial expiration email
│   │   ├── subscription-reminder.ts # On-demand: renewal/expiration reminder
│   │   └── email-digest.ts       # Weekly cron: activity digest email
│
├── content/                  # Nextra V4 documentation (MDX)
│   ├── _meta.ts              # Sidebar navigation config (MetaRecord)
│   ├── index.mdx             # Docs home (/docs)
│   ├── getting-started.mdx   # Quick start guide
│   ├── backend-setup.mdx     # Backend setup (11 steps)
│   ├── frontend-setup.mdx    # Frontend setup & config
│   ├── frontend-architecture.mdx # Client Islands, Glassmorphism, motion
│   ├── architecture.mdx      # Technical architecture overview
│   ├── features.mdx          # Feature inventory
│   ├── payments.mdx          # Payment provider docs
│   ├── deployment.mdx        # Vercel/Railway deployment
│   ├── security.mdx          # Security audit (5-layer defense)
│   ├── storage.mdx           # Presigned URL upload system
│   ├── seo.mdx               # SEO meta tags, sitemap, JSON-LD
│   ├── email-setup.mdx       # SMTP, Postmark, Resend setup
│   ├── ai-agent-readiness.mdx # .agent/ architecture docs
│   ├── prompts.mdx           # AI prompt engineering guides
│   ├── recipes.mdx           # Step-by-step tutorials (6 recipes)
│   ├── launch-checklist.mdx  # 7-phase go-live checklist
│   ├── qa.mdx                # QA testing checklist
│   └── troubleshooting.mdx   # Debugging guide (12 categories)
│
├── mdx-components.tsx        # MDX component overrides (Nextra)
├── trigger.config.ts         # Trigger.dev project configuration
├── proxy.ts                  # Root middleware (auth, rate limiting)
└── supabase/schema.sql       # Complete SQL schema (1489 lines)
```

---

## Backend Logic Pattern

### When to Use Server Actions vs API Routes

> 💡 **Why this distinction matters:** Server Actions are called directly from React components via RPC — no fetch needed, automatic revalidation, and progressive enhancement (forms work without JS). API Routes are HTTP endpoints for external consumers. Using API Routes for internal mutations adds unnecessary fetch/parse/error-handling boilerplate.

| Use Case                      | Pattern           | Location             | Why This Pattern                                |
| :---------------------------- | :---------------- | :------------------- | :---------------------------------------------- |
| Form submissions              | **Server Action** | `app/actions/*.ts`   | Progressive enhancement, auto-revalidation      |
| Database mutations            | **Server Action** | `app/actions/*.ts`   | Direct RPC, no HTTP overhead, type-safe         |
| Data fetching (RSC)           | **Direct query**  | Server Components    | No waterfall, co-located with rendering         |
| Webhooks (external callbacks) | **API Route**     | `app/api/webhooks/`  | External services POST to a URL, not a function |
| Third-party integrations      | **API Route**     | `app/api/*/route.ts` | External consumers need HTTP endpoints          |
| File uploads                  | **API Route**     | `app/api/upload/`    | Need raw request body access for multipart      |
| Health checks                 | **API Route**     | `app/api/health/`    | Load balancers need HTTP status codes           |
| Streaming responses           | **API Route**     | `app/api/support/`   | Need `ReadableStream` for SSE/streaming         |

**Anti-patterns to avoid:**

```typescript
// ❌ WRONG: Creating an API route for a form submission
// app/api/projects/route.ts
export async function POST(req: Request) {
  const data = await req.json(); // unnecessary parsing
  // ... this should be a Server Action
}

// ✅ CORRECT: Use a Server Action directly
// app/actions/projects.ts
("use server");
export async function createProject(formData: FormData) {
  // Direct call from component, no fetch needed
}
````

### Server Action Template

```typescript
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
const schema = z.object({
  name: z.string().min(1).max(100),
});
export async function createResource(formData: FormData) {
  // 1. Auth check
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  // 2. Validate input
  const parsed = schema.safeParse({ name: formData.get("name") });
  if (!parsed.success) throw new Error(parsed.error.message);
  // 3. Database operation (use Drizzle)
  const result = await db
    .insert(resources)
    .values({
      userId: user.id,
      name: parsed.data.name,
    })
    .returning();
  // 4. Revalidate cache
  revalidatePath("/dashboard");
  return { success: true, data: result[0] };
}
```

**Server Action anti-patterns:**

```typescript
// ❌ WRONG: Missing auth check (security vulnerability)
export async function deleteResource(id: string) {
  await db.delete(resources).where(eq(resources.id, id)); // No auth!
}

// ❌ WRONG: Trusting client-provided userId
export async function getProfile(userId: string) {
  return db.query.profiles.findFirst({ where: eq(profiles.id, userId) });
  // userId comes from client — NEVER trust it
}

// ✅ CORRECT: Always derive userId from session
export async function getProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  return db.query.profiles.findFirst({ where: eq(profiles.id, user.id) });
}
```

---

## Database Schema

> 💡 **Design Philosophy**: Every table uses `uuid` primary keys (from Supabase `auth.users`), `timestamptz` for all dates, and `text` over `varchar` (PostgreSQL treats them identically, but `text` avoids artificial length constraints). All user-facing tables have RLS policies — no exceptions. The `profiles` table is the **central entity** that all other user-owned tables reference via `user_id`.

> [!WARNING]
> **Schema Source of Truth**: The Drizzle schema at `lib/db/schema.ts` is the **canonical** definition.
> The Supabase Dashboard schema viewer may show stale state if migrations haven't been applied.
> Always reference the Drizzle schema file, never the Supabase Dashboard.

### Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CORE TABLES                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐     ┌────────────────┐     ┌─────────────────┐            │
│  │   profiles   │────→│  subscriptions │     │    invoices     │            │
│  │  (users)     │     │ (payment sync) │     │  (billing PDF)  │            │
│  └──────────────┘     └────────────────┘     └─────────────────┘            │
│         │                                                                    │
│         ├─────────────────────────────────────────────────────┐              │
│         │                                                     │              │
│         ▼                                                     ▼              │
│  ┌──────────────┐     ┌────────────────┐     ┌─────────────────┐            │
│  │   projects   │     │   api_keys     │     │  activity_logs  │            │
│  └──────────────┘     └────────────────┘     └─────────────────┘            │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                           AI & SUPPORT                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐     ┌────────────────┐     ┌─────────────────┐            │
│  │ai_conversations│──→│  ai_messages   │     │ knowledge_base  │            │
│  │  (chat hist) │     │  (chat msgs)   │     │  (RAG vectors)  │            │
│  └──────────────┘     └────────────────┘     └─────────────────┘            │
│         │                                                                    │
│         ▼                                                                    │
│  ┌──────────────┐     ┌────────────────┐                                    │
│  │support_tickets│───→│ ticket_replies │                                    │
│  └──────────────┘     └────────────────┘                                    │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                           ORGANIZATION (RBAC)                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐     ┌────────────────┐     ┌─────────────────┐            │
│  │organizations │────→│  org_members   │←────│ org_invitations │            │
│  │  (teams)     │     │   (junction)   │     │   (pending)     │            │
│  └──────────────┘     └────────────────┘     └─────────────────┘            │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                           AFFILIATE SYSTEM                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐     ┌────────────────┐     ┌─────────────────┐            │
│  │  affiliates  │────→│   referrals    │     │affiliate_payouts│            │
│  │  (partners)  │     │  (conversions) │     │   (payouts)     │            │
│  └──────────────┘     └────────────────┘     └─────────────────┘            │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                           MONITORING                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐     ┌────────────────┐     ┌─────────────────┐  │
│  │ webhook_logs │     │ api_usage_logs │     │contact_submissions│ │
│  │(idempotency) │     │  (analytics)   │     │  (form inbox)   │  │
│  └──────────────┘     └────────────────┘     └─────────────────┘  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Complete Table Reference

| Table                      | Description                          | Key Columns                                                              |
| :------------------------- | :----------------------------------- | :----------------------------------------------------------------------- |
| `profiles`                 | User profiles (linked to auth.users) | `id`, `email`, `subscription_tier`, `role`, `credits_used`               |
| `subscriptions`            | Payment provider sync                | `provider`, `provider_subscription_id`, `status`                         |
| `invoices`                 | Billing records for PDF generation   | `invoice_number`, `amount`, `line_items`                                 |
| `projects`                 | User projects                        | `user_id`, `title`, `status`                                             |
| `api_keys`                 | Developer API keys                   | `key_hash`, `scopes`, `rate_limit`, `usage_count`                        |
| `activity_logs`            | User activity audit trail            | `action`, `metadata`, `ip_address`                                       |
| `notification_preferences` | Email notification settings          | `marketing_emails`, `security_emails`                                    |
| `waitlist_subscribers`     | Pre-launch waitlist                  | `email`, `source`                                                        |
| `posts`                    | Blog posts (CMS)                     | `slug`, `content`, `published`, `author_id`                              |
| `generated_legal_docs`     | AI-generated legal documents         | `type`, `content`, `version`, `is_published`                             |
| `ai_conversations`         | AI chat conversation threads         | `user_id`, `status`, `message_count`                                     |
| `ai_messages`              | Individual chat messages             | `conversation_id`, `role`, `content`                                     |
| `support_tickets`          | Human support tickets                | `subject`, `priority`, `status`, `assigned_to`                           |
| `ticket_replies`           | Ticket reply threads                 | `ticket_id`, `content`, `is_internal`                                    |
| `webhook_logs`             | Webhook idempotency & retry tracking | `event_id`, `provider`, `status`, `attempts`                             |
| `organizations`            | Multi-tenant teams                   | `name`, `slug`, `owner_id`, `max_members`, `seat_count`, `seat_price_id` |
| `org_members`              | Organization membership              | `org_id`, `user_id`, `role`                                              |
| `org_invitations`          | Pending team invites                 | `email`, `token`, `status`, `expires_at`                                 |
| `purchases`                | One-time payment audit trail         | `user_id`, `provider`, `tier_granted`, `amount`, `referral_id`           |
| `affiliates`               | Affiliate partners                   | `code`, `commission_rate`, `total_earnings`                              |
| `referrals`                | Referral click/conversion tracking   | `affiliate_id`, `status`, `commission_amount`                            |
| `affiliate_payouts`        | Payout records                       | `amount`, `status`, `payment_method`                                     |
| `api_usage_logs`           | API request analytics                | `endpoint`, `method`, `status_code`, `response_time_ms`                  |
| `webhook_logs`             | Webhook idempotency & retry tracking | `event_id`, `provider`, `status`, `attempts`                             |
| `contact_submissions`      | Contact form inbox                   | `name`, `email`, `subject`, `message`, `status`                          |
| `knowledge_base`           | RAG vector storage                   | `title`, `content`, `embedding` (vector 768)                             |

> [!NOTE]
> **Table Design Patterns Used Across the Schema:**
>
> - **Soft deletes**: Not used. Hard deletes with `ON DELETE CASCADE` are preferred for simplicity.
> - **Audit trail**: `activity_logs` table records user actions—don't add `updated_by` to every table.
> - **Polymorphic associations**: Avoided. Each relationship has explicit junction tables (`org_members`, `referrals`).
> - **JSON columns**: Used sparingly (`metadata`, `line_items`) for truly unstructured data only.
> - **Enums**: Stored as `text` with Drizzle `pgEnum` for type safety without migration pain.

### Profiles Table (Primary User Table)

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  tagline TEXT,
  -- Subscription (denormalized for fast queries)
  subscription_tier TEXT DEFAULT 'free',       -- 'free', 'starter', 'pro'
  subscription_id TEXT,                         -- Provider subscription ID
  customer_id TEXT,                             -- Provider customer ID
  subscription_status TEXT,                     -- 'active', 'canceled', etc.
  -- Role-based access
  role TEXT DEFAULT 'user',                     -- 'user', 'admin' (org), or 'super-admin' (platform)
  -- Onboarding
  onboarding_completed BOOLEAN DEFAULT false,
  onboarding_step INTEGER DEFAULT 0,
  experience_level TEXT,
  goals JSONB,
  product_usage TEXT,
  -- Multi-tenant context
  active_org_id UUID REFERENCES organizations(id),
  -- Usage-based billing (credits)
  credits_used INTEGER DEFAULT 0,
  last_credits_reset_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### Knowledge Base Table (RAG)

```sql
CREATE TABLE knowledge_base (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding extensions.vector(768),  -- Gemini embedding dimension
  category TEXT DEFAULT 'general',
  metadata JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);
-- Vector similarity search index (IVFFlat)
CREATE INDEX knowledge_base_embedding_idx
ON knowledge_base USING ivfflat (embedding extensions.vector_cosine_ops)
WITH (lists = 100);
```

### Atomic Credit Deduction (RPC Function)

```sql
-- Prevents race conditions in usage-based billing
CREATE FUNCTION public.deduct_credits(
  p_user_id UUID,
  p_amount INTEGER DEFAULT 1,
  p_action TEXT DEFAULT 'api_call'
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
  v_current_tier TEXT;
  v_credits_used INTEGER;
  v_credits_limit INTEGER;
BEGIN
  -- Acquire exclusive row lock (FOR UPDATE)
  SELECT subscription_tier, credits_used
  INTO v_current_tier, v_credits_used
  FROM profiles WHERE id = p_user_id
  FOR UPDATE;
  -- Check credit limits by tier
  v_credits_limit := CASE v_current_tier
    WHEN 'free' THEN 100
    WHEN 'starter' THEN 1000
    WHEN 'pro' THEN 10000
    ELSE 100
  END;
  IF (v_credits_limit - v_credits_used) < p_amount THEN
    RETURN jsonb_build_object('success', false, 'error', 'INSUFFICIENT_CREDITS');
  END IF;
  -- Atomic update
  UPDATE profiles SET credits_used = v_credits_used + p_amount
  WHERE id = p_user_id;
  RETURN jsonb_build_object('success', true, 'credits_remaining', v_credits_limit - v_credits_used - p_amount);
END;
$$;
```

---

## Environment Variables

### Required Variables

```bash
# Supabase (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="eyJ..."  # Anon key
SUPABASE_SECRET_KEY="eyJ..."                    # Service role key
DATABASE_URL="postgresql://postgres:...@db.xxx.supabase.co:5432/postgres"
# Application
NEXT_PUBLIC_APP_URL="https://your-app.com"
NEXT_PUBLIC_APP_NAME="Your SaaS"
```

### Payment Provider (Choose One)

```bash
PAYMENT_PROVIDER="stripe"  # Options: 'stripe' | 'polar' | 'lemon-squeezy' | 'dodo' | 'creem'
# Stripe
STRIPE_SECRET_KEY="sk_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_..."
STRIPE_STARTER_MONTHLY_PRICE_ID="price_..."
STRIPE_PRO_MONTHLY_PRICE_ID="price_..."
# Polar
POLAR_ACCESS_TOKEN="..."
POLAR_WEBHOOK_SECRET="..."
# Lemon Squeezy
LEMON_SQUEEZY_API_KEY="..."
LEMON_SQUEEZY_WEBHOOK_SECRET="..."
LEMON_SQUEEZY_STORE_ID="..."
# Dodo Payments
DODO_PAYMENTS_API_KEY="..."
DODO_PAYMENTS_WEBHOOK_SECRET="..."
DODO_PAYMENTS_ENVIRONMENT="..."
# Creem
CREEM_API_KEY="..."
CREEM_WEBHOOK_SECRET="..."
CREEM_TEST_MODE="true"
```

### Email Provider (Choose One)

```bash
EMAIL_PROVIDER="postmark"  # Options: 'postmark' | 'resend'
EMAIL_FROM="noreply@yourdomain.com"
EMAIL_FROM_NAME="Your App"
# Postmark
POSTMARK_API_KEY="..."
# Resend
RESEND_API_KEY="re_..."
```

### AI & Background Jobs

```bash
# Google Gemini
GEMINI_API_KEY="..."
# ElevenLabs TTS/STT (optional)
ELEVENLABS_API_KEY="..."
NEXT_PUBLIC_ELEVENLABS_AGENT_ID="..."
# Upstash Redis (Rate Limiting)
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="..."
# Upstash QStash (Background Jobs)
QSTASH_TOKEN="..."
QSTASH_CURRENT_SIGNING_KEY="sig_..."
QSTASH_NEXT_SIGNING_KEY="sig_..."
```

---

## Payment Architecture

> 💡 **Why the Adapter Pattern?** Most SaaS stacks hardcode Stripe. This locks you in and makes switching providers a multi-week refactor. The Trinity Adapter AgentNative employs a **strategy pattern** for payments, allowing you to switch providers by changing a single environment variable (`PAYMENT_PROVIDER`).

**Supported Providers:**

- **Stripe:** Standard for SaaS, full control. You handle taxes.
- **Polar:** Merchant of Record, open-source friendly.
- **Lemon Squeezy:** Merchant of Record, global tax handling.
- **Dodo Payments:** Simple, Global, Merchant of Record.
- **Creem:** Merchant of Record, global tax compliance.

> [!CAUTION]
> **The #1 Payment Mistake**: Importing provider SDKs directly in app code.
>
> ```typescript
> // ❌ WRONG: Direct Stripe import in a Server Action
> import Stripe from "stripe";
> const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
> await stripe.checkout.sessions.create({ ... });
>
> // ✅ CORRECT: Always use the factory
> import { getPaymentProvider } from "@/lib/payments";
> const provider = await getPaymentProvider();
> await provider.createCheckoutSession({ ... });
> ```

### Overview: The Trinity Adapter Pattern

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                  UNIVERSAL PAYMENT ADAPTER                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   App Code                 Factory                     Providers             │
│   ────────                 ───────                     ─────────             │
│                                                                              │
│   import {              ┌─────────────┐          ┌──────────────┐           │
│     getPaymentProvider  │  index.ts   │─────────→│    Stripe    │           │
│   }                     │  (factory)  │          └──────────────┘           │
│         │               │             │          ┌──────────────┐           │
│         └──────────────→│ loadProvider│─────────→│    Polar     │           │
│                         │  (dynamic)  │          └──────────────┘           │
│                         │             │          ┌──────────────┐           │
│                         │             │─────────→│ LemonSqueezy │           │
│                         │             │          └──────────────┘           │
│                         │             │          ┌──────────────┐           │
│                         │             │─────────→│     Dodo     │           │
│                         │             │          └──────────────┘           │
│                         │             │          ┌──────────────┐           │
│                         └─────────────┘─────────→│    Creem     │           │
│                                                   └──────────────┘           │
│                                                                              │
│   SWITCHING PROVIDERS: Change PAYMENT_PROVIDER env var. No code changes.    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### PaymentProvider Interface

```typescript
// lib/payments/types.ts
export interface PaymentProvider {
  readonly name: string;
  // Checkout
  createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult>;
  createBillingPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<PortalResult>;
  // Webhooks
  handleWebhook(
    payload: string | Buffer,
    signature: string,
  ): Promise<WebhookResult>;
  // Subscription Management
  getSubscription(subscriptionId: string): Promise<Subscription | null>;
  cancelSubscription(
    subscriptionId: string,
    immediate?: boolean,
  ): Promise<void>;
  // Customer Management
  getOrCreateCustomer(userId: string, email: string): Promise<string>;
}
```

### Factory Pattern (Dynamic Loading)

```typescript
// lib/payments/index.ts
export async function getPaymentProvider(): Promise<PaymentProvider> {
  const providerType = process.env.PAYMENT_PROVIDER || "stripe";
  // Return cached instance if available
  if (providerCache[providerType]) {
    return providerCache[providerType]!;
  }
  // Dynamic import (tree-shaking friendly)
  const provider = await loadProvider(providerType);
  providerCache[providerType] = provider;
  return provider;
}
async function loadProvider(
  type: PaymentProviderType,
): Promise<PaymentProvider> {
  switch (type) {
    case "stripe":
      const { StripeProvider } = await import("./providers/stripe");
      return new StripeProvider();
    case "polar":
      const { PolarProvider } = await import("./providers/polar");
      return new PolarProvider();
    case "lemon-squeezy":
      const { LemonSqueezyProvider } =
        await import("./providers/lemon-squeezy");
      return new LemonSqueezyProvider();
    case "dodo":
      const { DodoProvider } = await import("./providers/dodo");
      return new DodoProvider();
    case "creem":
      const { CreemProvider } = await import("./providers/creem");
      return new CreemProvider();
  }
}
```

> [!TIP]
> **Performance Note**: The factory uses `providerCache` to avoid re-importing on every call.
> The dynamic `import()` ensures only the active provider's SDK is bundled — if you use Stripe,
> Polar, LemonSqueezy, Dodo, and Creem code is tree-shaken out entirely. This reduces cold start time by ~200ms.

### Pricing Tiers Configuration

```typescript
// lib/config.ts
export const PRICING_TIERS: Record<PricingTierId, PricingTierConfig> = {
  free: {
    id: "free",
    name: "Free",
    monthlyPriceInCents: 0,
    limits: {
      projects: 3,
      teamMembers: 1,
      apiRequestsPerDay: 100,
      storageMB: 1024,
    },
  },
  starter: {
    id: "starter",
    name: "Starter",
    monthlyPriceInCents: 2900, // $29/month
    stripe: { monthlyPriceId: "price_...", yearlyPriceId: "price_..." },
    limits: {
      projects: 10,
      teamMembers: 1,
      apiRequestsPerDay: 1000,
      storageMB: 5120,
    },
  },
  pro: {
    id: "pro",
    name: "Pro",
    monthlyPriceInCents: 4900, // $49/month
    stripe: { monthlyPriceId: "price_...", yearlyPriceId: "price_..." },
    limits: {
      projects: -1,
      teamMembers: 5,
      apiRequestsPerDay: 10000,
      storageMB: 25600,
    },
  },
};
```

---

## Webhook Security

> 💡 **Why Idempotency Matters**: Payment providers guarantee **at-least-once delivery**, not exactly-once. This means the same webhook event can arrive 2-5 times (Stripe retries up to 3 days). Without idempotency checks, you'll create duplicate subscriptions, double-charge credits, or corrupt billing state. The `webhook_logs` table is your defense.

> [!CAUTION]
> **Critical Webhook Rules:**
>
> 1. **Always verify signatures** — never trust raw POST data
> 2. **Always check idempotency** — use `processWebhookEvent()` wrapper
> 3. **Always use Service Role client** — webhooks run without user context, RLS will block them
> 4. **Return 200 quickly** — provider will retry on timeouts (>30s for Stripe)
> 5. **Log everything** — webhook debugging without logs is nearly impossible

### Webhook Flow

```
┌─────────────┐     ┌──────────────┐     ┌───────────────┐     ┌─────────────┐
│   Payment   │────→│  API Route   │────→│   Idempotency │────→│  DB Sync    │
│   Provider  │     │  /webhooks/* │     │     Check     │     │  db-sync.ts │
└─────────────┘     └──────────────┘     └───────────────┘     └─────────────┘
       │                    │                    │                    │
       │   Signature        │   Verify           │   webhook_logs     │   profiles
       │   Header           │   Signature        │   event_id check   │   subscriptions
       └────────────────────┴────────────────────┴────────────────────┴───────────────→
```

### Signature Verification (Stripe Example)

```typescript
// app/api/webhooks/stripe/route.ts
export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature")!;
  const provider = await getPaymentProvider();
  const result = await provider.handleWebhook(payload, signature);
  if (!result.success) {
    return new Response(result.error, { status: 400 });
  }
  // Process webhook result...
}
// Inside StripeProvider.handleWebhook:
const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
// ↑ Uses timing-safe comparison + timestamp validation
```

### Idempotency Pattern

```typescript
// lib/payments/db-sync.ts
export async function processWebhookEvent(
  eventId: string,
  provider: string,
  handler: () => Promise<void>,
) {
  // Check if already processed
  const existing = await db.query.webhookLogs.findFirst({
    where: and(
      eq(webhookLogs.eventId, eventId),
      eq(webhookLogs.provider, provider),
    ),
  });
  if (existing?.status === "success") {
    return { success: true, skipped: true }; // Already processed
  }
  // Insert/update log entry
  await db
    .insert(webhookLogs)
    .values({
      eventId,
      provider,
      status: "processing",
    })
    .onConflictDoUpdate({
      target: [webhookLogs.eventId, webhookLogs.provider],
      set: { status: "processing", attempts: sql`${webhookLogs.attempts} + 1` },
    });
  try {
    await handler();
    await db
      .update(webhookLogs)
      .set({ status: "success" })
      .where(eq(webhookLogs.eventId, eventId));
  } catch (error) {
    await db
      .update(webhookLogs)
      .set({ status: "failed", errorMessage: error.message })
      .where(eq(webhookLogs.eventId, eventId));
    throw error;
  }
}
```

### One-Time Payment Access Grant

All three payment providers implement a unified pattern for granting access on one-time purchases:

```typescript
// Pattern used in Stripe, Polar, and Lemon Squeezy providers
private async grantOneTimePaymentAccess(
  userId: string,
  customerId: string,
  productName: string,
  amount: number,
  currency: string,
): Promise<void> {
  // 1. Save customer ID mapping for future lookups
  await saveCustomerId(userId, customerId);
  // 2. Determine tier from product name
  let tierToGrant = "starter"; // Default tier
  const productNameLower = productName.toLowerCase();
  if (
    productNameLower.includes("pro") ||
    productNameLower.includes("premium") ||
    productNameLower.includes("lifetime")
  ) {
    tierToGrant = "pro";
  } else if (
    productNameLower.includes("agency") ||
    productNameLower.includes("enterprise")
  ) {
    tierToGrant = "agency";
  }
  // 3. Update user profile with granted tier
  await db
    .update(profiles)
    .set({
      subscriptionTier: tierToGrant,
      customerId: customerId,
      subscriptionStatus: "active",
      updatedAt: new Date(),
    })
    .where(eq(profiles.id, userId));
  // 4. Save purchase record (audit trail)
  await savePurchase({
    userId,
    provider: "stripe", // or current provider
    providerPaymentId: sessionId,
    providerCustomerId: customerId,
    tierGranted: tierToGrant,
    amount,
    currency,
    productName: productName || "One-time purchase",
    referralId, // from checkout metadata
  });
  // 5. Convert affiliate referral (non-blocking)
  if (referralId) {
    await convertAffiliateReferral(referralId, amount);
  }
  // 6. Create invoice record (non-critical)
  if (amount > 0) {
    try {
      await createInvoice({
        userId,
        amount,
        currency,
        description: productName || "One-time purchase",
        providerCustomerId: customerId,
      });
    } catch (error) {
      console.error("Failed to create invoice:", error);
      // Don't fail webhook - invoice creation is non-critical
    }
  }
}
```

**Provider-Specific Webhook Handlers:**
| Provider | Webhook Event | Handler Method |
| :------------ | :------------------------------------------- | :---------------------------- |
| Stripe | `checkout.session.completed` (mode: payment) | `grantOneTimePaymentAccess()` |
| Polar | `checkout.created` | `handleCheckoutCreated()` |
| Lemon Squeezy | `order_created` | `handleOrderCreated()` |
| Dodo | `payment.succeeded` | `handlePaymentSucceeded()` |
| Creem | `checkout.completed` | `handleCheckoutCompleted()` |

### Organization Feature Flag

The entire organization/multi-tenancy system can be toggled on or off via `config.features.organizations` (`lib/config.ts`). Default: `true`.

**When disabled (`false`):**

- Sidebar "Organization" nav link is hidden (`nav-main.tsx`)
- `/dashboard/organization` and `/dashboard/settings/organization` redirect to `/dashboard`
- `createOrganization()` server action returns `{ success: false, error: "Organizations are disabled" }`
- All existing org data remains intact in the database (non-destructive)

**Full removal:** Follow the `/remove-org-feature` workflow (`.agent/workflows/remove-org-feature.md`) for step-by-step code deletion.

### Seat-Based Billing

Organizations can purchase additional seats beyond the tier's `maxMembers` limit. When `seatCount` is set on an organization, it **overrides** `maxMembers` as the effective member limit.

**Config** (`lib/config.ts`):

- `features.seatBilling` — Enable/disable seat purchasing
- `billing.seatBilling.pricePerSeatInCents` — Per-seat monthly price (default: $10)
- `billing.seatBilling.maxSeats` — Cap on purchasable seats

**Database**: `organizations.seat_count` (purchased seats), `organizations.seat_price_id` (provider price ID)

**Enforcement** (`app/actions/organization.ts`):

```typescript
// In createInvitation and acceptInvitation:
const effectiveLimit =
  org.seatCount && org.seatCount > 0 ? org.seatCount : org.maxMembers;
if (currentMemberCount >= effectiveLimit) {
  return { success: false, error: "Organization has reached member limit" };
}
```

**Server Action** (`app/actions/billing.ts`):

- `updateSeats(input)` — Auth + ownership check → provider `updateSeatCount()` → `updateOrgSeatCount()` in db-sync

**Provider Support**:
| Provider | Native Seat Billing | Implementation |
| :------------ | :------------------ | :----------------------- |
| Stripe | ✅ Full | Subscription quantity update with proration |
| Polar | ⚠️ Stub | DB-only enforcement, no automated billing |
| Lemon Squeezy | ⚠️ Stub | DB-only enforcement, no automated billing |
| Dodo | ⚠️ Stub | DB-only enforcement, no automated billing |
| Creem | ⚠️ Stub | DB-only enforcement, no automated billing |

> [!IMPORTANT]
> **What "Stub" means for seat billing:**
>
> - **Member limits still work** — `organizations.seat_count` overrides `maxMembers` everywhere (invite, accept, UI)
> - **Automated billing does NOT work** — only Stripe has a native API (`subscriptions.update({ quantity })`) for per-seat proration
> - **Workaround for Polar/LS/Dodo/Creem:** Manage seat pricing through the provider dashboard manually, or create a supplementary checkout for the seat price delta
> - **Why not auto-implemented:** These providers lack subscription quantity modification APIs; building a differential checkout for 4 providers with <5% usage is low-leverage engineering

### DB Sync Utilities (`lib/payments/db-sync.ts`)

Provider-agnostic functions called by webhook handlers:

| Function                     | Purpose                                        | Called After                       |
| :--------------------------- | :--------------------------------------------- | :--------------------------------- |
| `savePurchase(data)`         | Insert into `purchases` table                  | One-time payment webhook           |
| `convertAffiliateReferral()` | Wraps `convertReferral()` with error isolation | Payment with `referralId` metadata |
| `updateOrgSeatCount()`       | Update `organizations.seat_count`              | Seat quantity change               |
| `syncSubscription()`         | Upsert `subscriptions` table                   | Subscription created/updated       |
| `updateProfileTier()`        | Update `profiles.subscription_tier`            | Subscription status change         |

---

## File Storage (Presigned URLs)

Files upload **directly from the browser to Supabase Storage** — the Next.js server only generates signed URLs. This eliminates server memory bottlenecks and scales to 50MB+ files.

### Upload Flow

```
Client                     Server                    Supabase Storage
  │                          │                              │
  ├─ POST /api/upload ──────►│ validate auth/bucket/type    │
  │  { bucket, filename,     │ createSignedUploadUrl()      │
  │    contentType, fileSize }│◄─── { signedUrl, token } ───┤
  │◄── { signedUrl, token,   │                              │
  │      path, publicUrl }   │                              │
  │                          │                              │
  ├─ PUT signedUrl ──────────┼─────────────────────────────►│ store file
  │◄── 200 OK ───────────────┼──────────────────────────────┤
```

### Config (`lib/config.ts` → `config.storage`)

| Key                  | Default                      | Description             |
| :------------------- | :--------------------------- | :---------------------- |
| `allowedBuckets`     | `["post-images", "avatars"]` | Permitted buckets       |
| `maxFileSizeBytes`   | 50 MB                        | Max file size (general) |
| `maxAvatarSizeBytes` | 5 MB                         | Max file size (avatars) |
| `allowedImageTypes`  | jpeg, png, webp, gif         | Image-only MIME types   |
| `allowedFileTypes`   | images + pdf                 | All allowed MIME types  |

### Client Utility (`lib/storage/upload.ts`)

```typescript
import { uploadFile, validateFile } from "@/lib/storage/upload";

// Upload with progress tracking
const { publicUrl } = await uploadFile(file, "post-images", {
  onProgress: (percent) => setProgress(percent),
});
```

### Avatar Lifecycle (`api/user/avatar`)

| Method   | Purpose                                                     |
| :------- | :---------------------------------------------------------- |
| `POST`   | Generate presigned URL for avatar bucket                    |
| `PATCH`  | Confirm upload → update `profiles.avatarUrl` + log activity |
| `DELETE` | Remove avatar from storage + clear DB                       |

## Email Architecture

> 💡 **Same adapter pattern as payments.** The `EmailProvider` interface mirrors the payment adapter — swap between Postmark and Resend with a single env var change. Both use **React Email** templates so you write emails as React components, not raw HTML.

### Provider Agnostic Pattern

```typescript
// lib/email/index.ts
export async function getEmailProvider(): Promise<EmailProvider> {
  const providerType = process.env.EMAIL_PROVIDER || "postmark";
  switch (providerType) {
    case "postmark":
      const { PostmarkProvider } = await import("./providers/postmark");
      return new PostmarkProvider();
    case "resend":
      const { ResendProvider } = await import("./providers/resend");
      return new ResendProvider();
  }
}
// lib/email/types.ts
export interface EmailProvider {
  send(options: EmailOptions): Promise<EmailResult>;
  sendBatch(emails: EmailOptions[]): Promise<EmailResult[]>;
}
```

### Email Templates (React Email)

Location: `lib/email/templates/`
| Template | Purpose |
| :--------------------------- | :---------------------------- |
| `welcome.tsx` | New user welcome |
| `password-reset.tsx` | Password reset link |
| `subscription-confirmed.tsx` | Plan activation confirmation |
| `payment-receipt.tsx` | Payment receipt / invoice |
| `trial-expiring.tsx` | Trial expiration warning |
| `contact-notification.tsx` | Admin: new contact submission |

### i18n Content Adapter

All email templates are **fully internationalized** via locale-specific TypeScript catalogs at `locales/emails/{locale}.ts`.

```
Flow:
1. Sender function (lib/email/index.ts) accepts optional `locale` param
2. Calls `getEmailContent(locale)` from lib/email/content.ts
3. Passes resolved `content` object as a prop to the React template
4. Subject lines interpolated server-side: interpolate(template, vars)
5. Falls back to English (en) when locale is unavailable
```

> [!TIP]
> To add a new email language, create `locales/emails/{locale}.ts` copying the structure from `en.ts`. The `/add-locale` workflow documents the full process.

### Content Localization (i18n)

The Legal Generator and Blog Engine are fully i18n-aware, served via the `NEXT_LOCALE` cookie.

| Module          | Detection Strategy                                    | Fallback                                       |
| :-------------- | :---------------------------------------------------- | :--------------------------------------------- |
| **Legal Pages** | `getPublishedLegalDocument(type, locale)`             | Falls back to English if localized doc missing |
| **Blog Engine** | `getAllPosts(locale)` / `getPostBySlug(slug, locale)` | Falls back to English posts if locale empty    |
| **Marketing**   | `next-intl` (server components)                       | Falls back to `en` (default locale)            |

**Usage Pattern:**

```tsx
// app/(marketing)/privacy/page.tsx
const store = await cookies();
const locale = store.get("NEXT_LOCALE")?.value || "en";
const doc = await getPublishedLegalDocument("privacy_policy", locale);
```

---

## AI Services

> [!IMPORTANT]
> **Critical Config: API Version for Embeddings.**
> The `text-embedding-004` model requires `apiVersion: "v1"`. Using the default (`v2`) returns a `404 Model Not Found` error. The chat model (`gemini-2.5-flash-lite`) works on `v2` default — **only embeddings** need the override. This is a documented Google API quirk, not a bug.

> [!NOTE]
> **Model Selection Rationale:**
>
> - **Chat**: `gemini-2.5-flash-lite` — fastest Gemini model, ideal for support chat (sub-second responses)
> - **Embeddings**: `text-embedding-004` with 768 dimensions — matches `pgvector` column definition
> - **Voice TTS**: `eleven_multilingual_v2` — highest quality ElevenLabs model
> - **Voice STT**: `scribe_v1` — ElevenLabs transcription model

### Gemini Chat Client

```typescript
// lib/ai/gemini.ts
import { GoogleGenAI } from "@google/genai";
const MODEL_ID = "gemini-2.5-flash-lite"; // Fast, capable model
export async function chat(
  message: string,
  history: ChatMessage[] = [],
  userContext?: string,
): Promise<ChatResponse> {
  const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const response = await client.models.generateContent({
    model: MODEL_ID,
    contents: [
      ...formattedHistory,
      { role: "user", parts: [{ text: message }] },
    ],
    config: { systemInstruction: SUPPORT_SYSTEM_PROMPT },
  });
  return {
    message: response.text!,
    tokensUsed: response.usageMetadata?.totalTokenCount,
  };
}
```

### RAG Embeddings (V1 API Required)

```typescript
// lib/ai/embeddings.ts
import { GoogleGenAI } from "@google/genai";
const EMBEDDING_MODEL = "text-embedding-004";
const EMBEDDING_DIMENSIONS = 768;
// CRITICAL: v1 API is required for text-embedding-004
const genai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
  apiVersion: "v1", // ← Required for embeddings
});
export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await genai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: text,
    config: { outputDimensionality: EMBEDDING_DIMENSIONS },
  });
  return response.embeddings?.[0]?.values ?? [];
}
export async function searchKnowledgeBase(
  query: string,
  limit: number = 5,
  threshold: number = 0.7,
): Promise<KnowledgeDoc[]> {
  const queryEmbedding = await generateEmbedding(query);
  const supabase = await createServiceRoleClient();
  const { data } = await supabase.rpc("search_knowledge_base", {
    query_embedding: queryEmbedding,
    match_threshold: threshold,
    match_count: limit,
  });
  return data || [];
}
```

### ElevenLabs Voice Services

> [!IMPORTANT]
> **Voice Features**: Both TTS and STT are accessible to **guest users** (no authentication required). The chat widget uses **Web Audio API** for reliable cross-browser playback.

```typescript
// lib/ai/elevenlabs.ts
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"; // Rachel

// -----------------------------------------------------------------------------
// TEXT-TO-SPEECH (TTS)
// -----------------------------------------------------------------------------

export async function generateVoice(
  text: string,
  options?: { voiceId?: string },
): Promise<{ audioBuffer: ArrayBuffer; contentType: string }> {
  const client = new ElevenLabsClient({
    apiKey: process.env.ELEVENLABS_API_KEY!,
  });
  const audioStream = await client.textToSpeech.convert(
    options?.voiceId || DEFAULT_VOICE_ID,
    { text, modelId: "eleven_multilingual_v2", outputFormat: "mp3_44100_128" },
  );
  // Handle both async iterable (Node.js) and ReadableStream patterns
  const chunks: Uint8Array[] = [];
  if (Symbol.asyncIterator in audioStream) {
    for await (const chunk of audioStream as AsyncIterable<Uint8Array>) {
      chunks.push(chunk);
    }
  }
  // Combine into ArrayBuffer...
  return { audioBuffer, contentType: "audio/mpeg" };
}

export async function generateVoiceBase64(
  text: string,
  options?: { voiceId?: string },
): Promise<{ audio: string; contentType: string }> {
  const { audioBuffer, contentType } = await generateVoice(text, options);
  // CRITICAL: Use Node.js Buffer for base64 (btoa corrupts binary data)
  const audio = Buffer.from(audioBuffer).toString("base64");
  return { audio, contentType };
}

// -----------------------------------------------------------------------------
// SPEECH-TO-TEXT (STT)
// -----------------------------------------------------------------------------

export async function transcribeAudio(
  audio: Blob | File,
): Promise<{ text: string }> {
  const client = new ElevenLabsClient({
    apiKey: process.env.ELEVENLABS_API_KEY!,
  });
  const result = await client.speechToText.convert({
    file: audio as File,
    modelId: "scribe_v1",
  });
  return { text: result.text || "" };
}
```

**Frontend Playback (Web Audio API):**

```typescript
// components/support/chat-widget.tsx
const handleSpeak = async (messageId: string, content: string) => {
  const response = await fetch("/api/support/voice", {
    method: "POST",
    body: JSON.stringify({ text: content, format: "mp3" }),
  });
  const arrayBuffer = await response.arrayBuffer();

  // Web Audio API for reliable cross-browser playback
  const audioContext = new AudioContext();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  const source = audioContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(audioContext.destination);
  source.start(0);
};
```

**Voice Recording Error Handling:**

```typescript
// Handle microphone permission errors
if (error.name === "NotAllowedError") {
  toast.error("Microphone access denied. Please allow permissions.");
} else if (error.name === "NotFoundError") {
  toast.error("No microphone found.");
} else if (error.name === "NotSupportedError") {
  toast.error("Voice recording requires HTTPS.");
}
```

**Voice API Routes:**

| Endpoint                  | Method | Auth Required | Description              |
| ------------------------- | ------ | ------------- | ------------------------ |
| `/api/support/voice`      | POST   | No (Guests)   | Generate TTS audio       |
| `/api/support/transcribe` | POST   | No (Guests)   | Transcribe audio to text |

**Environment Variable:** `ELEVENLABS_API_KEY`

---

## Authentication & Middleware

> 💡 **Defense in Depth**: The middleware implements a 3-layer security pipeline that runs on EVERY request to protected routes. The order is critical — IP ban check first (cheapest), then rate limiting (Redis call), then auth (Supabase call). This ordering prevents expensive auth checks on banned/rate-limited IPs.

### Middleware Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           REQUEST PIPELINE                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   Incoming      ┌───────────────┐     ┌───────────────┐     ┌─────────────┐ │
│   Request ─────→│   IP Check    │────→│  Rate Limit   │────→│   Auth      │ │
│                 │  (banned?)    │     │  (Upstash)    │     │  (Supabase) │ │
│                 └───────────────┘     └───────────────┘     └─────────────┘ │
│                        │                     │                     │        │
│                   403 if                429 if              Redirect        │
│                   banned              exceeded             to /login        │
│                                                                              │
│                                                                              │
│   Protected Routes:                                                          │
│   - /dashboard/*    → Requires auth                                          │
│   - /billing/*      → Requires auth                                          │
│   - /onboarding     → Requires auth                                          │
│   - /admin/* → Requires super-admin role                                 │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Middleware Implementation

```typescript
// proxy.ts
const PROTECTED_ROUTES = ["/dashboard", "/billing", "/onboarding"];
const ADMIN_ROUTES = ["/admin"];
export async function middleware(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  // 1. Circuit Breaker Check
  if (isRateLimitingEnabled() && (await isIPBanned(ip))) {
    return createBannedResponse();
  }
  // 2. Edge Rate Limiting (before auth to protect backend)
  if (isRateLimitingEnabled()) {
    const result = await edgeRateLimit(ip);
    if (!result.success) {
      await recordViolation(ip);
      return createRateLimitResponse(result);
    }
  }
  // 3. Auth Check for Protected Routes
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (isProtectedRoute(pathname) && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  // 4. Admin Check
  if (isAdminRoute(pathname)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role !== "super-admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }
  return NextResponse.next();
}
```

### Password Reset Flow (Server-Side Code Exchange)

> [!IMPORTANT]
> Password reset uses a **server-side code exchange** to avoid PKCE errors and 401 "Invalid/Expired Link" issues. The client never handles the Supabase auth code directly.

**Flow Diagram:**

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   User clicks   │────→│  /auth/callback  │────→│  Exchange code  │────→│  /reset-password│
│   email link    │     │  (API Route)     │     │  for session    │     │  (Form page)    │
└─────────────────┘     └──────────────────┘     └─────────────────┘     └─────────────────┘
       │                        │                        │                        │
       │  ?code=xxx&next=       │  Exchanges code        │  Session cookie        │  User updates
       │  /reset-password       │  via @supabase/ssr     │  is set                │  password
       └────────────────────────┴────────────────────────┴────────────────────────┴───────────────→
```

**Implementation:**

```typescript
// app/auth/callback/route.ts
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(next, request.url));
    }
  }
  return NextResponse.redirect(new URL("/login?error=auth", request.url));
}
```

**Middleware Exclusions:**

The `/reset-password` route is excluded from `AUTH_ROUTES` to prevent authenticated users from being redirected to the dashboard before completing the password reset.

```typescript
// proxy.ts
const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];
// ↑ Note: /reset-password is intentionally EXCLUDED

// This allows the user who just clicked the email link
// (and now has a valid session) to access the reset form.
```

**Post-Reset Security:**

After a successful password update, the `ResetPasswordForm` component calls `signOut()` to invalidate the session and force the user to log in with their new credentials.

```typescript
// components/auth/reset-password-form.tsx
await supabase.auth.signOut(); // Force re-login with new password
router.push("/login");
```

### Multi-Factor Authentication (TOTP)

> 💡 **Why Supabase Native MFA?** Supabase's `auth.mfa` API handles TOTP factor management, challenge generation, and session AAL (Authentication Assurance Level) natively. No third-party MFA library needed — just Supabase Auth.

**MFA Flow:**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           MFA LIFECYCLE                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ENROLLMENT:                                                                │
│   enrollMfa() → QR code + secret → User scans → verifyMfaEnrollment()       │
│                                                                              │
│   LOGIN:                                                                     │
│   signIn() → AAL check → MFA required? → challengeAndVerifyMfa() → AAL2    │
│                                                                              │
│   MANAGEMENT:                                                                │
│   listMfaFactors() / unenrollMfa() → Settings UI                           │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Server Actions (`app/actions/mfa.ts`):**

| Action                    | Purpose                              | Auth Required |
| :------------------------ | :----------------------------------- | :------------ |
| `enrollMfa()`             | Start TOTP enrollment, get QR code   | ✅ AAL1       |
| `verifyMfaEnrollment()`   | Verify first code to activate factor | ✅ AAL1       |
| `challengeAndVerifyMfa()` | Login-time MFA challenge + verify    | ✅ AAL1       |
| `getMfaStatus()`          | Get AAL level and factor info        | ✅ AAL1       |
| `listMfaFactors()`        | List all enrolled TOTP factors       | ✅ AAL1       |
| `unenrollMfa()`           | Remove an enrolled factor            | ✅ AAL2       |

**Key Pattern — AAL Check in Login Flow:**

```typescript
// components/auth/login-form.tsx
const { data: aalData } =
  await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
if (aalData?.nextLevel === "aal2" && aalData.currentLevel === "aal1") {
  // Show MFA challenge form instead of redirecting
  setMfaRequired(true);
  setFactorId(aalData.currentAuthenticationMethods[0]?.id);
}
```

### Passkeys (WebAuthn)

> 💡 **Why API Routes for Passkeys?** WebAuthn ceremonies require raw HTTP request/response handling (challenge-response protocol). Server Actions can't return the specific response shapes WebAuthn clients need. Management operations (list, rename, delete) use Server Actions as normal.

**Dependencies:** `@simplewebauthn/server` + `@simplewebauthn/browser` (v13.x)

> [!CAUTION]
> In `@simplewebauthn` v13.x, types like `RegistrationResponseJSON` and `AuthenticatorTransportFuture` are re-exported from `@simplewebauthn/server`, **NOT** from `@simplewebauthn/types`. Importing from the latter causes module-not-found errors.

**Database Tables:**

| Table                 | Purpose                                              | RLS                  |
| :-------------------- | :--------------------------------------------------- | :------------------- |
| `passkeys`            | Stored credentials (public key, counter, transports) | ✅ User-scoped       |
| `webauthn_challenges` | Ephemeral challenges (5-min TTL)                     | ❌ Service role only |

**API Routes:**

| Endpoint                         | Method | Auth     | Purpose                    |
| :------------------------------- | :----- | :------- | :------------------------- |
| `/api/auth/passkey/register`     | POST   | Required | WebAuthn registration flow |
| `/api/auth/passkey/authenticate` | POST   | Public   | Passwordless login flow    |

**Server Actions (`app/actions/passkeys.ts`):**

| Action            | Purpose                     | Auth Required |
| :---------------- | :-------------------------- | :------------ |
| `listPasskeys()`  | List user's registered keys | ✅            |
| `renamePasskey()` | Update friendly name        | ✅            |
| `deletePasskey()` | Remove a registered key     | ✅            |

**WebAuthn Registration Flow:**

```typescript
// 1. Client requests challenge options from server
const optionsRes = await fetch("/api/auth/passkey/register", {
  method: "POST",
});
const options = await optionsRes.json();

// 2. Browser triggers WebAuthn ceremony
const credential = await startRegistration({ optionsJSON: options });

// 3. Client sends credential back for verification
await fetch("/api/auth/passkey/register", {
  method: "POST",
  body: JSON.stringify({ credential }),
});
```

**Passkey Login Flow (Passwordless):**

```typescript
// 1. Get authentication options
const optionsRes = await fetch("/api/auth/passkey/authenticate", {
  method: "POST",
});
const options = await optionsRes.json();

// 2. Browser triggers WebAuthn assertion (biometric/PIN)
const credential = await startAuthentication({ optionsJSON: options });

// 3. Server verifies and returns session token
const verifyRes = await fetch("/api/auth/passkey/authenticate", {
  method: "POST",
  body: JSON.stringify({ credential }),
});
const { token } = await verifyRes.json();

// 4. Exchange token for Supabase session
await supabase.auth.verifyOtp({ token_hash: token, type: "magiclink" });
```

**Environment Variable:** `NEXT_PUBLIC_APP_URL` (used for RP ID derivation)

---

## Analytics (Universal Adapter)

> 💡 **Universal Analytics Adapter** — Switch between **9 analytics providers** with a single env var (`NEXT_PUBLIC_ANALYTICS_PROVIDER`). Mirrors the payment adapter's strategy pattern. Default provider: DataFast (privacy-first, GDPR-compliant, ~1KB script).

### Provider Matrix

| Provider   | Value       | Integration | `identifyUser()` | `resetAnalytics()` |
| :--------- | :---------- | :---------- | :--------------- | :----------------- |
| DataFast   | `datafast`  | CDN script  | ❌               | ❌                 |
| Google GA4 | `google`    | CDN script  | ✅               | ✅                 |
| Mixpanel   | `mixpanel`  | CDN script  | ✅               | ✅                 |
| PostHog    | `posthog`   | CDN script  | ✅               | ✅                 |
| Plausible  | `plausible` | CDN script  | ❌               | ❌                 |
| Pirsch     | `pirsch`    | CDN script  | ❌               | ❌                 |
| Umami      | `umami`     | CDN script  | ✅               | ❌                 |
| Vercel     | `vercel`    | npm package | ❌               | ❌                 |
| Vemetric   | `vemetric`  | npm SDK     | ✅               | ✅                 |

### Architecture

```
lib/analytics/
├── types.ts              # AnalyticsAdapter interface, AnalyticsProvider union
├── index.ts              # Factory + 10 pre-built event helpers
├── config.ts             # Env var → provider mapping
├── provider.tsx          # React provider (auto page view tracking)
└── providers/
    ├── datafast.ts
    ├── google.ts
    ├── mixpanel.ts
    ├── posthog.ts
    ├── plausible.ts
    ├── pirsch.ts
    ├── umami.ts
    ├── vercel.ts
    └── vemetric.ts
```

```
┌─────────────────────────────────────────────────────────────────┐
│                     ANALYTICS ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Client-Side (Universal)         Server-Side (Drizzle)          │
│   ─────────────────────           ─────────────────────          │
│   lib/analytics/index.ts          lib/analytics/api-usage.ts     │
│   ├── getAnalyticsAdapter()       ├── logApiUsage()              │
│   ├── trackSignup()               ├── getApiUsageStats()         │
│   ├── trackCheckout()             └── getRecentApiLogs()         │
│   ├── identifyUser()                       │                     │
│   └── resetAnalytics()                     ▼                     │
│          │                        ┌─────────────────┐            │
│          ▼                        │  api_usage_logs  │            │
│   ┌──────────────┐                │  (PostgreSQL)    │            │
│   │  Active       │                └─────────────────┘            │
│   │  Provider     │                                               │
│   └──────────────┘                                               │
└─────────────────────────────────────────────────────────────────┘
```

### Key Files

| File                                | Purpose                                                      |
| :---------------------------------- | :----------------------------------------------------------- |
| `lib/analytics/types.ts`            | `AnalyticsAdapter` interface, provider types, Window globals |
| `lib/analytics/index.ts`            | Factory + 10 pre-built event helpers + identify/reset        |
| `lib/analytics/providers/*.ts`      | Individual provider adapters (9 files)                       |
| `lib/analytics/api-usage.ts`        | Server-side API request logging via Drizzle                  |
| `components/analytics/provider.tsx` | Script injection + automatic pageview tracking               |

### Pre-Built Events

```typescript
import { trackSignup, trackCheckout, identifyUser } from "@/lib/analytics";

// After successful registration
trackSignup({ email: user.email, method: "google", plan: "pro" });

// When user initiates checkout
trackCheckout({ product_id: "prod_123", price: "29", plan: "pro" });

// Identify user (Mixpanel/PostHog/GA4/Umami/Vemetric only)
identifyUser(user.id, { plan: "pro", name: user.name });
```

### Server-Side API Usage Tracking

```typescript
import { logApiUsage, getApiUsageStats } from "@/lib/analytics/api-usage";

// Log an API request (non-blocking, fire-and-forget)
await logApiUsage({
  userId: user.id,
  endpoint: "/api/billing/checkout",
  method: "POST",
  statusCode: 200,
  responseTimeMs: 142,
});

// Query aggregated stats for dashboard
const stats = await getApiUsageStats({
  startDate: new Date("2026-01-01"),
  endDate: new Date(),
});
```

### Environment Variables

| Variable                          | Required | Description                         |
| :-------------------------------- | :------- | :---------------------------------- |
| `NEXT_PUBLIC_ANALYTICS_PROVIDER`  | Optional | Provider type (default: `datafast`) |
| `NEXT_PUBLIC_DATAFAST_WEBSITE_ID` | Optional | DataFast website ID (dfid_xxx)      |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`   | Optional | Google Analytics 4 Measurement ID   |
| `NEXT_PUBLIC_MIXPANEL_TOKEN`      | Optional | Mixpanel project token              |
| `NEXT_PUBLIC_POSTHOG_KEY`         | Optional | PostHog project API key             |
| `NEXT_PUBLIC_POSTHOG_HOST`        | Optional | PostHog instance URL (default: US)  |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`    | Optional | Domain for Plausible tracking       |
| `NEXT_PUBLIC_PIRSCH_CODE`         | Optional | Pirsch identification code          |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID`    | Optional | Umami website ID                    |
| `NEXT_PUBLIC_UMAMI_HOST`          | Optional | Umami instance URL (default: cloud) |
| `NEXT_PUBLIC_VEMETRIC_ID`         | Optional | Vemetric project ID                 |

> ⚠️ **ANTI-PATTERN:** Never track sensitive data (passwords, tokens, PII) in analytics events. The `EventParams` type only accepts `string | number | boolean` — use this constraint to avoid accidentally logging objects containing sensitive fields.

> [!IMPORTANT]
> All adapters implement the shared `AnalyticsAdapter` interface (`init`, `trackEvent`, `trackPageView`, `identify`, `reset`). The factory in `index.ts` uses lazy `require()` imports — only the active provider's code is loaded. Vercel Analytics uses `@vercel/analytics` npm package instead of a CDN script.

---

## Rate Limiting

> 💡 **Why Edge Rate Limiting?** Rate limiting runs in the middleware (Edge Runtime) BEFORE the request reaches your Server Components or API routes. This means abusive traffic never touches your database, Supabase auth, or business logic. The Upstash Redis client is specifically designed for Edge Runtime (HTTP-based, no TCP).

### Tier-Based Limits

```typescript
// lib/ratelimit.ts
const TIER_LIMITS: Record<
  SubscriptionTier,
  { requests: number; window: string }
> = {
  free: { requests: 100, window: "1 m" }, // 100 req/min
  starter: { requests: 500, window: "1 m" }, // 500 req/min
  pro: { requests: 2000, window: "1 m" }, // 2000 req/min
};
// Edge rate limit (applied before auth)
const EDGE_LIMIT = { requests: 60, window: "1 m" }; // 60 req/min per IP
```

### Circuit Breaker Pattern

```typescript
// Auto-bans IPs with repeated 429 violations
const VIOLATION_THRESHOLD = 5; // 5 violations trigger ban
const BAN_DURATION = 3600; // 1 hour ban
export async function recordViolation(ip: string): Promise<boolean> {
  const redis = getRedis();
  const key = `violations:${ip}`;
  const count = await redis.incr(key);
  await redis.expire(key, 300); // 5 min window
  if (count >= VIOLATION_THRESHOLD) {
    await banIP(ip);
    return true;
  }
  return false;
}
export async function banIP(ip: string): Promise<void> {
  const redis = getRedis();
  await redis.set(`banned:${ip}`, "1", { ex: BAN_DURATION });
}
```

---

## Row Level Security (RLS)

> 💡 **RLS is your last line of defense.** Even if a Server Action has a bug that skips an authorization check, RLS policies at the database layer will prevent unauthorized access. Think of it as a **database-level firewall** — it runs inside PostgreSQL, not in your application code.

> [!TIP]
> **Performance**: Always use `(select auth.uid())` (with parentheses) instead of `auth.uid()` in RLS policies. The `select` form is evaluated once per query and cached, while the function form is evaluated per-row. On a table with 10,000 rows, this is the difference between 1 auth check vs 10,000.

### RLS Policy Pattern

```sql
-- Standard user-owns-row pattern
CREATE POLICY "Users can view own data"
ON table_name FOR SELECT
USING ((select auth.uid()) = user_id);
-- User OR admin pattern
CREATE POLICY "Users see own, admins see all"
ON table_name FOR SELECT
USING (
  (select auth.uid()) = user_id
  OR EXISTS (
    SELECT 1 FROM profiles
    WHERE id = (select auth.uid()) AND role = 'super-admin'
  )
);
-- Performance note: (select auth.uid()) is faster than auth.uid()
```

### Critical RLS Tables

| Table              | SELECT Policy                       | INSERT Policy      | UPDATE Policy               |
| :----------------- | :---------------------------------- | :----------------- | :-------------------------- |
| `profiles`         | Own row only                        | Own row only       | Own row only                |
| `subscriptions`    | Own rows only                       | N/A (backend only) | N/A (backend only)          |
| `ai_conversations` | Own OR super-admin                  | Own only           | Own OR super-admin          |
| `support_tickets`  | Own OR super-admin                  | Own only           | Own OR super-admin          |
| `organizations`    | Members only OR super-admin         | Owner must be self | Org admin OR super-admin    |
| `webhook_logs`     | Super-admin only                    | Service role only  | Service role OR super-admin |
| `knowledge_base`   | Active docs (auth'd) OR super-admin | Super-admin only   | Super-admin only            |

---

## Storage Security

> 💡 **Folder-Based Isolation**: Storage policies use the authenticated user's UUID as a folder name. This means each user can only upload to their own folder (`avatars/{user_id}/photo.jpg`). Even if a malicious user crafts a request with another user's path, the RLS policy blocks it at the PostgreSQL level.

### Storage Buckets

| Bucket        | Public | Policy                                         |
| :------------ | :----- | :--------------------------------------------- |
| `avatars`     | Yes    | Anyone can view. Users upload to own folder.   |
| `post-images` | Yes    | Anyone can view. Authors upload to own folder. |

### Storage Policy Pattern

```sql
-- Users can only upload to their own folder
CREATE POLICY "Users can upload to own folder"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);
```

---

## Support & Admin System

> 💡 **AI-First Support Flow**: The support system is designed to resolve issues without human intervention when possible. The AI chat (Gemini + RAG) attempts to answer using your knowledge base first. Only when it can't resolve the issue does it create a support ticket for human review. This reduces support workload by 60-80% for common questions.

### Support Flow

```
User Request → AI Chat (Gemini + RAG) → [Resolved] or [Escalate]
                                              │
                                              ▼
                                    Support Ticket Created
                                              │
                                              ▼
                                    Admin Dashboard Queue
```

### Admin Capabilities

| Feature          | Endpoint                  | Description                |
| :--------------- | :------------------------ | :------------------------- |
| User Management  | `/admin/users`            | Search, view, edit users   |
| Blog CMS         | `/super-admin/posts`      | Manage blog posts          |
| Support Queue    | `/admin/support`          | Ticket management          |
| AI Conversations | `/admin/ai-chats`         | Monitor AI support quality |
| Knowledge Base   | `/admin/knowledge`        | RAG document management    |
| Affiliates       | `/admin/affiliates`       | Partner management         |
| Webhook Logs     | `/api/admin/webhook-logs` | Webhook monitoring         |

### Real-Time Broadcast Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     REAL-TIME BROADCAST SYSTEM                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   User Chat Widget                API Route                Admin Panel       │
│   ───────────────                 ─────────                ───────────       │
│                                                                              │
│   [Send Message]─────────────→[chat/route.ts]                               │
│                                     │                                        │
│                                     ├──→[Save to DB]                         │
│                                     │                                        │
│                                     ├──→[Broadcast: new_message]────────────→│
│                                     │       └── Channel: support-{id}        │
│                                     │                                        │
│                                     ├──→[Broadcast: new_support_message]───→│
│                                     │       └── Channel: admin-support       │
│                                     │                                        │
│                                     └──→[Broadcast: conversation_updated]──→│
│                                             └── Channel: admin-conversations │
│                                                                              │
│   CRITICAL: All broadcasts MUST happen AFTER database writes succeed.       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Broadcast Utility Pattern

```typescript
// lib/realtime/broadcast.ts
export async function broadcastToChannel(
  channel: string,
  event: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/broadcast`;
  await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: process.env.SUPABASE_SECRET_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SECRET_KEY}`,
    },
    body: JSON.stringify({
      topic: channel,
      event,
      payload,
      private: false,
    }),
  });
}
```

### Chat Widget Deduplication Pattern

```typescript
// Prevent duplicate messages (optimistic + API response)
setMessages((prev) => {
  const lastMessage = prev[prev.length - 1];
  if (
    lastMessage?.role === "assistant" &&
    lastMessage.content === incomingMessage.content
  ) {
    return prev; // Already exists, skip
  }
  return [...prev, incomingMessage];
});
```

### Support Ticket Admin Check

```typescript
// ✅ CORRECT: Use super-admin for platform admin checks
const [profile] = await db
  .select({ role: profiles.role })
  .from(profiles)
  .where(eq(profiles.id, user.id))
  .limit(1);
const isAdmin = profile?.role === "super-admin"; // NOT 'admin'
// Admins see all tickets, users see only their own
const tickets = isAdmin
  ? await baseQuery.orderBy(desc(supportTickets.createdAt)).limit(100)
  : await baseQuery
      .where(eq(supportTickets.userId, user.id))
      .orderBy(desc(supportTickets.createdAt))
      .limit(100);
```

---

## Organization System (RBAC)

> 💡 **Separation of Concerns**: Organization roles (`org_members.role`) are completely separate from platform roles (`profiles.role`). A user can be a `member` in an org but also a `super-admin` on the platform. These two role systems never cross-reference each other — org permissions are checked in `organization.ts` server actions, platform permissions are checked in `proxy.ts` middleware.

### Role Hierarchy

```
Platform Super-Admin (profiles.role = 'super-admin')
    │
    ▼
Organization Owner (org_members.role = 'owner')
    │
    ▼
Organization Admin (org_members.role = 'admin')
    │
    ▼
Organization Member (org_members.role = 'member')
```

### Permissions Matrix

| Action              | Member | Org Admin | Owner | Platform Admin |
| :------------------ | :----: | :-------: | :---: | :------------: |
| View org data       |   ✅   |    ✅     |  ✅   |       ✅       |
| Invite members      |   ❌   |    ✅     |  ✅   |       ✅       |
| Remove members      |   ❌   |    ✅     |  ✅   |       ✅       |
| Update org settings |   ❌   |    ✅     |  ✅   |       ✅       |
| Delete organization |   ❌   |    ❌     |  ✅   |       ✅       |
| Transfer ownership  |   ❌   |    ❌     |  ✅   |       ✅       |

---

## Affiliate System

> 💡 **Cookie-Based Attribution**: The affiliate system uses a 30-day cookie for attribution. When a visitor arrives via `?ref=CODE`, the code is stored in a cookie. If they sign up within 30 days, the referral is recorded. Commission is only tracked on actual subscription conversions, not signups — this prevents gaming.

### Tables

- `affiliates`: Partner registrations (code, commission_rate, earnings)
- `referrals`: Click/conversion tracking
- `affiliate_payouts`: Payment records

### Flow

```
Visitor clicks ?ref=CODE → Cookie set (30 days) → User signs up → Referral recorded
                                                                        │
                                                                        ▼
User subscribes → Conversion tracked → Commission calculated → Payout created
```

---

## API Documentation

### OpenAPI 3.0.3 Specification

Location: `lib/openapi.ts`
The API is documented using OpenAPI 3.0.3 with a Scalar-powered UI at `/api-reference`.

```typescript
// lib/openapi.ts
export const openApiSpec: OpenAPIObject = {
  openapi: "3.0.3",
  info: {
    title: "AgentNative API",
    version: "1.0.0",
  },
  paths: {
    "/api/health": { get: { ... } },
    "/api/user/profile": { get: { ... }, patch: { ... } },
    // ... all documented endpoints
  },
};
```

## oRPC Type-Safe API Layer

> [!IMPORTANT]
> The oRPC layer is **additive** — it coexists with existing Server Actions and API routes. It provides end-to-end type-safe RPC for ~12 public-facing endpoints. Existing code is NOT refactored.

### Architecture

```
┌─────────────────────────────────────────────────┐
│  lib/rpc/server.ts    — Builder + Middleware     │
│  ├── publicProcedure  — No auth                  │
│  ├── protectedProcedure — Supabase JWT + profile │
│  └── adminProcedure   — role === "super-admin"   │
├─────────────────────────────────────────────────┤
│  lib/rpc/routers/     — 6 Sub-Routers           │
│  ├── health.ts        — System health (public)   │
│  ├── user.ts          — Profile get/update       │
│  ├── developer.ts     — API key CRUD (10 limit)  │
│  ├── billing.ts       — Subscription/checkout    │
│  ├── support.ts       — Ticket list/create       │
│  └── admin.ts         — User listing (paginated) │
├─────────────────────────────────────────────────┤
│  lib/rpc/router.ts    — Root aggregator          │
│  lib/rpc/client.ts    — Type-safe client export  │
│  app/api/rpc/[[...rest]]/route.ts — Handler      │
└─────────────────────────────────────────────────┘
```

### Middleware Chain

```typescript
// Public — no auth
export const publicProcedure = base;

// Protected — validates Supabase JWT, injects user context
export const protectedProcedure = base.use(authMiddleware);
// context.user = { id, email, role, subscriptionTier }

// Admin — protectedProcedure + role check
export const adminProcedure = base.use(authMiddleware).use(adminMiddleware);
```

### Type-Safe Client Usage

```typescript
// Browser (same-origin)
import { client } from "@/lib/rpc/client";

const health = await client.health.get();
const keys = await client.developer.listKeys();
const sub = await client.billing.getSubscription();

// External / SDK
import { createClient } from "@/lib/rpc/client";

const api = createClient("https://app.example.com/api/rpc", "bearer-token");
const users = await api.admin.listUsers({ page: 1, limit: 20 });
```

### Adding a New oRPC Procedure

1. Create or extend a router in `lib/rpc/routers/`
2. Use `publicProcedure`, `protectedProcedure`, or `adminProcedure`
3. Define `.input()` with Zod schema, `.output()` if needed
4. Add `.handler()` with business logic
5. Export from the router object
6. If new router: register in `lib/rpc/router.ts`

```typescript
// lib/rpc/routers/example.ts
import { z } from "zod";
import { protectedProcedure } from "../server";

export const myProcedure = protectedProcedure
  .input(z.object({ name: z.string() }))
  .handler(async ({ input, context }) => {
    // context.user is type-safe and guaranteed
    return { greeting: `Hello ${input.name}` };
  });

export const exampleRouter = { myProcedure };
```

### Dependencies

| Package        | Purpose                                                       |
| :------------- | :------------------------------------------------------------ |
| `@orpc/server` | Server builder, middleware, `RPCHandler`, `RouterClient` type |
| `@orpc/client` | `createORPCClient`, `RPCLink` for transport                   |

---

## Trigger.dev Background Tasks

Trigger.dev v4 provides durable, observable background tasks with built-in retries, cron scheduling, and a dashboard UI. It runs alongside (not replacing) QStash — giving users a choice of providers.

### Architecture

```
trigger.config.ts          →  Project config (dirs: ["./lib/trigger"])
lib/trigger/               →  Task definitions (auto-discovered)
  ├── Scheduled (cron)     →  cleanup-sessions, reset-usage, email-digest
  └── Triggerable          →  trial-expiring, subscription-reminder
```

### Task Types

| Task                    | Type      | Schedule                      | Purpose                                           |
| :---------------------- | :-------- | :---------------------------- | :------------------------------------------------ |
| `cleanup-sessions`      | Cron      | `0 0 * * *` (midnight UTC)    | Delete old activity logs, revoke expired API keys |
| `reset-usage`           | Cron      | `0 1 * * *` (1 AM UTC)        | Reset billing credits for renewed subscriptions   |
| `email-digest`          | Cron      | `0 9 * * 0` (Sunday 9 AM UTC) | Weekly activity summary email to active users     |
| `trial-expiring`        | On-demand | —                             | Trial expiration notification email               |
| `subscription-reminder` | On-demand | —                             | Subscription renewal/expiration reminder          |

### Defining a Scheduled Task

```typescript
import { schedules, logger } from "@trigger.dev/sdk";

export const myTask = schedules.task({
  id: "my-cron-task",
  cron: "0 0 * * *", // Daily at midnight UTC
  maxDuration: 120,
  retry: { maxAttempts: 2 },
  run: async () => {
    logger.info("Task executed");
    return { success: true };
  },
});
```

### Triggering a Task from App Code

```typescript
"use server";

import { tasks } from "@trigger.dev/sdk";
import type { trialExpiringTask } from "@/trigger/trial-expiring";

export async function notifyTrialExpiring(userId: string, daysLeft: number) {
  const handle = await tasks.trigger<typeof trialExpiringTask>(
    "trial-expiring",
    { userId, daysLeft },
  );
  return handle.id;
}
```

### Dependencies

| Package              | Purpose                                                 |
| :------------------- | :------------------------------------------------------ |
| `@trigger.dev/sdk`   | Task definitions, `schedules.task()`, `tasks.trigger()` |
| `@trigger.dev/build` | Build tooling for the trigger.dev worker                |

---

## Sentry Monitoring

Sentry provides production error tracking, performance monitoring (APM), and session replay. Configured via the `@sentry/nextjs` SDK with automatic instrumentation of Server Actions, API routes, and client-side rendering.

### Architecture

```
sentry.server.config.ts     →  Server-side init (DSN, sampling, beforeSend filter)
sentry.edge.config.ts       →  Edge runtime init (middleware, edge routes)
instrumentation-client.ts   →  Client-side init (replay, router transitions)
instrumentation.ts          →  Next.js instrumentation hook (loads server/edge config)
lib/sentry.ts               →  captureError() utility for Server Actions
next.config.ts              →  withSentryConfig() wrapper (source maps, tunnel)
```

### Error Capture Utility

All Server Actions use `captureError()` from `lib/sentry.ts`:

```typescript
import { captureError } from "@/lib/sentry";

try {
  // ... server action logic
} catch (error) {
  captureError(error, "createCheckout");
  console.error("[createCheckout] Error:", error);
  return { success: false, error: "Failed to create checkout" };
}
```

### Configuration

| Config                     | Dev  | Production    | Notes                         |
| :------------------------- | :--- | :------------ | :---------------------------- |
| `tracesSampleRate`         | 1.0  | 0.2           | 20% of transactions in prod   |
| `replaysSessionSampleRate` | —    | 0.1           | Client only, 10% of sessions  |
| `replaysOnErrorSampleRate` | —    | 1.0           | 100% of sessions with errors  |
| `tunnelRoute`              | —    | `/monitoring` | Bypasses ad-blockers          |
| `sendDefaultPii`           | true | true          | User context in error reports |

### Environment Variables

| Variable                 | Required | Description                                |
| :----------------------- | :------- | :----------------------------------------- |
| `SENTRY_DSN`             | Yes      | Server-side DSN                            |
| `NEXT_PUBLIC_SENTRY_DSN` | Yes      | Client-side DSN (same value as SENTRY_DSN) |
| `SENTRY_AUTH_TOKEN`      | CI only  | Source map upload token                    |
| `SENTRY_ORG`             | Optional | Org slug (default in next.config.ts)       |
| `SENTRY_PROJECT`         | Optional | Project slug (default in next.config.ts)   |

### Dependencies

| Package          | Purpose                                          |
| :--------------- | :----------------------------------------------- |
| `@sentry/nextjs` | SDK, `withSentryConfig`, `captureException`, APM |

---

## Security Best Practices

> [!IMPORTANT]
> **Security Checklist for Every Feature:**
>
> 1. ✅ Auth check at the start of every Server Action
> 2. ✅ Zod validation on ALL inputs (form data, query params, route params)
> 3. ✅ Ownership verification before any mutation (`userId === resource.userId`)
> 4. ✅ RLS policies on any new table
> 5. ✅ Rate limiting on public-facing endpoints
> 6. ✅ Generic error messages to client (never expose stack traces)

### Input Validation (Zod)

```typescript
const createProjectSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});
// Always validate at boundary
const parsed = createProjectSchema.safeParse(data);
if (!parsed.success) {
  return { error: parsed.error.flatten() };
}
```

### Environment Variables

- **Never** expose `SUPABASE_SECRET_KEY` to client
- Use `NEXT_PUBLIC_` prefix only for client-safe values
- Validate required vars at startup (`lib/config.ts`)

### Authorization Patterns

```typescript
// 1. Always verify user owns resource
const resource = await db.query.resources.findFirst({
  where: and(
    eq(resources.id, resourceId),
    eq(resources.userId, user.id), // ← Ownership check
  ),
});
// 2. Check super-admin role for sensitive operations
if (profile.role !== "super-admin") {
  throw new Error("Forbidden");
}
```

### Error Handling

```typescript
// Never expose internal errors to client
try {
  await riskyOperation();
} catch (error) {
  console.error("[Operation] Failed:", error); // Log internally
  return { error: "Operation failed" }; // Generic to client
}
```

---

## Code Documentation Standards

### File Header

````typescript
/**
 * =============================================================================
 * MODULE NAME
 * =============================================================================
 *
 * Brief description of the module's purpose.
 *
 * USAGE:
 * ```typescript
 * import { function } from "@/lib/module";
 * ```
 * =============================================================================
 */
````

### Function Documentation

````typescript
/**
 * Creates a checkout session for the specified pricing tier.
 *
 * @param userId - The authenticated user's ID
 * @param priceId - The payment provider price ID
 * @returns Checkout URL to redirect the user
 * @throws Error if user not found or provider fails
 *
 * @example
 * ```typescript
 * const url = await createCheckout(user.id, "price_starter_monthly");
 * redirect(url);
 * ```
 */
export async function createCheckout(
  userId: string,
  priceId: string,
): Promise<string>;
````

---

## Admin Impersonation

Cookie-based context-switching for super-admin user impersonation. The admin's real Supabase session stays intact — an httpOnly cookie stores the impersonation context.

### Security Constraints

- Only `super-admin` role can initiate impersonation
- Cannot impersonate other `super-admin` users
- Cannot self-impersonate
- Sessions auto-expire after 1 hour (`IMPERSONATION_MAX_AGE_SECONDS` in `config.ts`)
- Full audit trail in `activity_logs` table

### Architecture

```
lib/admin/impersonation.ts       # Cookie engine (set/clear/read/context/effectiveUserId)
app/actions/impersonation.ts     # Server Actions (start/stop/getProfile)
components/super-admin/
  ├── impersonation-banner.tsx   # Sticky top banner during impersonation
  └── users/users-table.tsx      # "Impersonate" button + confirmation dialog
```

### Key Exports (`lib/admin/impersonation.ts`)

| Function                     | Purpose                                                    |
| :--------------------------- | :--------------------------------------------------------- |
| `setImpersonationCookie()`   | Write httpOnly cookie with target context                  |
| `clearImpersonationCookie()` | Delete the cookie                                          |
| `readImpersonationCookie()`  | Parse + validate + check expiry, returns `null` if invalid |
| `getImpersonationContext()`  | Full context object with `isImpersonating`, `remainingMs`  |
| `getEffectiveUserId()`       | Returns target user ID if impersonating, else real ID      |

### Server Actions (`app/actions/impersonation.ts`)

| Action                         | Purpose                                         |
| :----------------------------- | :---------------------------------------------- |
| `startImpersonationAction()`   | Validate + set cookie + audit log               |
| `stopImpersonationAction()`    | Clear cookie + audit log with session duration  |
| `getImpersonatedUserProfile()` | Fetch target user profile during active session |

### Usage Pattern

```typescript
import { getEffectiveUserId } from "@/lib/admin/impersonation";

// In any data-fetching server action:
const effectiveId = await getEffectiveUserId(user.id);
const data = await db.query.projects.findMany({
  where: eq(projects.userId, effectiveId),
});
```

---

## Internationalization (i18n)

Full i18n powered by `next-intl` with 3 locales and 2 translation domains.

### Configuration

| Setting       | Value                    | Location              |
| :------------ | :----------------------- | :-------------------- |
| **Library**   | `next-intl`              | `package.json`        |
| **Default**   | `en` (English)           | `i18n/config.ts`      |
| **Supported** | `en`, `es`, `fr`         | `i18n/config.ts`      |
| **Detection** | Cookie + Accept-Language | `proxy.ts` middleware |

### File Structure

```
locales/
├── frontend/              # UI translations (TypeScript with comments)
│   ├── en.ts              # English (source of truth)
│   ├── es.ts              # Spanish
│   └── fr.ts              # French
├── emails/                # Email template translations
│   ├── en.ts
│   ├── es.ts
│   └── fr.ts
i18n/
├── config.ts              # Locale list, default locale
├── request.ts             # next-intl getRequestConfig
└── navigation.ts          # Locale-aware Link, redirect, usePathname
```

### Usage

```typescript
// Client Component
import { useTranslations } from "next-intl";
const t = useTranslations("Dashboard");
<h1>{t("title")}</h1>

// Server Component
import { getTranslations } from "next-intl/server";
const t = await getTranslations("Dashboard");
```

### Mandatory i18n Auto-Sync Policy

> [!CAUTION]
> **Zero Hardcoded Strings.** Every user-facing string in every component, page, email template, and server action **MUST** use translation keys, never raw text. This is non-negotiable.

When adding **any** new user-facing text (button labels, headings, descriptions, error messages, toast notifications, email copy, etc.):

1. **Add** the key + English value to `locales/frontend/en.ts` (or `locales/emails/en.ts` for email content) under the appropriate namespace.
2. **Sync** the same key to `es.ts` and `fr.ts` **in the same commit**. Provide a reasonable Spanish/French translation. If unsure of the exact translation, use a placeholder prefixed with `[TODO]` (e.g., `"[TODO] Descripción del proyecto"`).
3. **Use** the translation key in your component via `useTranslations()` (client) or `getTranslations()` (server).
4. **Never** leave locale files out of sync. All three files must have **100% key parity** at all times.

```typescript
// ❌ WRONG: Hardcoded string
<h1>Welcome to your dashboard</h1>

// ✅ CORRECT: Translation key
const t = useTranslations("Dashboard");
<h1>{t("welcome")}</h1>
// Then add to en.ts: welcome: "Welcome to your dashboard"
// Then add to es.ts: welcome: "Bienvenido a tu panel"
// Then add to fr.ts: welcome: "Bienvenue sur votre tableau de bord"
```

> [!IMPORTANT]
> **Email templates** follow the same rule. All email copy lives in `locales/emails/{locale}.ts`. Never hardcode strings in React email templates — use the `content` object from `getEmailContent(locale)`.

---

## Development Workflows

### Database Migrations

```bash
# Push schema changes to database
npm run db:push
# Generate migration file
npm run db:generate
# Studio (visual editor)
npm run db:studio
```

### Type Checking

```bash
npm run type-check   # TypeScript compiler check
npm run lint         # ESLint
```

### Testing

```bash
npm run test         # Unit tests
npm run test:e2e     # Playwright E2E tests
```

### E2E Test Suite (`tests/e2e/`)

| File                       | Coverage                                       |
| :------------------------- | :--------------------------------------------- |
| `admin.spec.ts`            | Admin access control (7 routes), API endpoints |
| `auth.spec.ts`             | Login, signup, magic link flows                |
| `billing.spec.ts`          | Subscription, credits, checkout redirect       |
| `checkout.spec.ts`         | Payment flow, success/cancel states            |
| `org-invite.spec.ts`       | Team invitations, member management            |
| `account-deletion.spec.ts` | Account removal, data cleanup                  |

#### Admin E2E Coverage

```typescript
// Access Control: All admin routes redirect unauthenticated users
test("admin dashboard redirects unauthenticated users", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/login/);
});
// API Protection: Admin endpoints return 403 without auth
test("admin users API returns 403", async ({ request }) => {
  const response = await request.get("/api/admin/users");
  expect(response.status()).toBe(403);
});
```

### Deployment

See deployment workflows:

- `/deploy` - General deployment
- `docs/deployment/VERCEL_DEPLOYMENT.md` - Vercel-specific
- `docs/deployment/RAILWAY_DEPLOYMENT.md` - Railway-specific

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
