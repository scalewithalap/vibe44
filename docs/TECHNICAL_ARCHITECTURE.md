# Technical Architecture

> **AgentNative** — A production-ready SaaS boilerplate engineered for AI-native development workflows.
> **Companion Documents:** [Frontend Architecture](FRONTEND_ARCHITECTURE.md) | [Backend Setup](BACKEND_SETUP.md) | [Security Audit](SECURITY_AUDIT.md) | [Payment Architecture](PAYMENT_ARCHITECTURE_AUDIT.md)

This document provides a comprehensive overview of the application's architecture, data flow, and key design patterns. It serves as the definitive reference for understanding how the system is structured and how its components interact.

> 💡 **Architecture Principles:** AgentNative is built on 4 foundational principles:
>
> 1. **Adapter Pattern Everywhere** — Payments, email, and AI use provider-agnostic interfaces. Swap any provider by changing one environment variable.
> 2. **Defense-in-Depth Security** — 5 independent security layers (rate limiting → auth → RBAC → validation → RLS). No single failure compromises data.
> 3. **Server Components First** — Pages are RSC by default (0 JS shipped). Interactive features are isolated "Client Islands."
> 4. **Type Safety End-to-End** — Zod validates inputs, Drizzle validates queries, TypeScript strict mode validates everything else. Zero runtime type errors by design.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [The &#34;Trinity&#34; Payment Pattern](#2-the-trinity-payment-pattern)
3. [Hybrid Billing Architecture](#3-hybrid-billing-architecture)
4. [Database Schema (ERD)](#4-database-schema-erd)
5. [Row Level Security (RLS) Policies](#5-row-level-security-rls-policies)
6. [Authentication &amp; Middleware Flow](#6-authentication--middleware-flow)
7. [Rate Limiting &amp; Circuit Breaker](#7-rate-limiting--circuit-breaker)
8. [AI &amp; RAG Pipeline](#8-ai--rag-pipeline)
9. [Email Architecture](#9-email-architecture)
10. [Folder Structure &amp; Route Groups](#10-folder-structure--route-groups)
11. [File Storage](#11-file-storage)
12. [Trigger.dev Background Tasks](#12-triggerdev-background-tasks)
13. [Internationalization](#13-internationalization-i18n)
14. [Monitoring & Analytics](#14-monitoring--analytics)
15. [Folder Structure](#15-folder-structure--route-groups)
16. [Key Highlights](#16-key-architectural-highlights)
17. [Documentation Standards](#17-code-documentation-standards)
18. [Nextra Documentation System](#18-nextra-documentation-system)

---

## 1. System Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              AGENTNATIVE ARCHITECTURE                            │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌──────────────┐     ┌──────────────┐     ┌──────────────┐                    │
│   │   Browser    │────→│  Next.js     │────→│   Supabase   │                    │
│   │   (React)    │     │  (App Router)│     │  (PostgreSQL)│                    │
│   └──────────────┘     └──────────────┘     └──────────────┘                    │
│          │                    │                    │                             │
│          │                    ├────────────────────┼────────────────┐            │
│          │                    │                    │                │            │
│          ▼                    ▼                    ▼                ▼            │
│   ┌──────────────┐     ┌──────────────┐     ┌──────────────┐ ┌──────────────┐   │
│   │  Supabase    │     │   Payment    │     │   Gemini     │ │   Upstash    │   │
│   │  Auth/RLS    │     │   Providers  │     │   AI API     │ │ Redis/QStash │   │
│   └──────────────┘     └──────────────┘     └──────────────┘ └──────────────┘   │
│                               │                    │                             │
│                               ├────────────────────┘                             │
│                               ▼                                                  │
│                        ┌──────────────┐                                          │
│                        │   Webhooks   │                                          │
│                        │  (Idempotent)│                                          │
│                        └──────────────┘                                          │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

**Core Technologies:**

| Layer          | Technology              | Purpose                                                                                   |
| :------------- | :---------------------- | :---------------------------------------------------------------------------------------- |
| **Frontend**   | Next.js 16 (App Router) | SSR, Server Components, Edge Runtime                                                      |
| **Language**   | TypeScript 5 (Strict)   | Full type safety, zero `any` types                                                        |
| **Database**   | PostgreSQL (Supabase)   | RLS, Realtime, pgvector                                                                   |
| **ORM**        | Drizzle ORM             | Type-safe SQL, migrations                                                                 |
| **Auth**       | Supabase Auth           | OAuth, Magic Link, Session Management                                                     |
| **Payments**   | Universal Adapter       | Stripe / Polar / Lemon Squeezy / Dodo / Creem                                             |
| **Email**      | Provider Adapter        | Postmark / Resend                                                                         |
| **AI**         | Google Gemini           | Chat, Embeddings, RAG                                                                     |
| **Voice**      | ElevenLabs              | TTS, STT, Web Audio API Playback                                                          |
| **Queue**      | Upstash QStash          | Background jobs, scheduled tasks                                                          |
| **Analytics**  | Universal Adapter       | 9 providers: DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric |
| **Rate Limit** | Upstash Redis           | Edge rate limiting, circuit breaker                                                       |

---

## 2. The "Trinity" Payment Pattern

The payment system is built on a **Strategy Pattern** (Adapter Pattern), allowing you to swap payment providers with a single environment variable change.

| Provider          | Config Value    | Best For                           |
| :---------------- | :-------------- | :--------------------------------- |
| **Stripe**        | `stripe`        | Global, full-featured, established |
| **Polar**         | `polar`         | Open-source focused, EU-friendly   |
| **Dodo**          | `dodo`          | Emerging markets, simple API       |
| **Lemon Squeezy** | `lemon-squeezy` | Simple MoR, global tax handling    |
| **Creem**         | `creem`         | Crypto + fiat, global MoR          |

### Factory Pattern

The application **never imports a provider directly**. All payment logic flows through a factory function.

```typescript
import { getPaymentProvider } from '@/lib/payments';

const provider = await getPaymentProvider();
const result = await provider.createCheckoutSession({ ... });
```

The `getPaymentProvider()` function reads `PAYMENT_PROVIDER` and dynamically imports the implementation:

```mermaid
flowchart LR
    subgraph Application
        A[Server Action / API Route]
    end

    subgraph Factory
        B{{"getPaymentProvider()"}}
    end

    subgraph Providers
        C[StripeProvider]
        D[PolarProvider]
        E[LemonSqueezyProvider]
        F[DodoProvider]
        G2[CreemProvider]
    end

    A -- "Calls" --> B
    B -- "PAYMENT_PROVIDER=stripe" --> C
    B -- "PAYMENT_PROVIDER=polar" --> D
    B -- "PAYMENT_PROVIDER=lemon-squeezy" --> E
    B -- "PAYMENT_PROVIDER=dodo" --> F
    B -- "PAYMENT_PROVIDER=creem" --> G2
```

### The `PaymentProvider` Interface

All providers implement this shared interface:

```typescript
interface PaymentProvider {
  readonly name: string;

  // Checkout & Portal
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

### Webhook Data Sync

Webhooks flow through a centralized sync layer that ensures idempotency:

```mermaid
flowchart LR
    A[Payment Provider] --> B[Webhook Route]
    B --> C{Signature Valid?}
    C -- No --> D[400 Error]
    C -- Yes --> E{Already Processed?}
    E -- Yes --> F[200 OK Skip]
    E -- No --> G[Process Event]
    G --> H[Sync to Database]
    H --> I[Update webhook_logs]
```

### One-Time Payment Support

All five payment providers fully support **one-time purchases** (not just subscriptions). When processing checkout/order webhooks:

| Provider      | Webhook Event                                | Handler                       |
| :------------ | :------------------------------------------- | :---------------------------- |
| Stripe        | `checkout.session.completed` (mode: payment) | `grantOneTimePaymentAccess()` |
| Polar         | `checkout.created`                           | `handleCheckoutCreated()`     |
| Lemon Squeezy | `order_created`                              | `handleOrderCreated()`        |
| Dodo          | `payment.completed`                          | `handlePaymentCompleted()`    |
| Creem         | `checkout.completed`                         | `handleCreemCheckout()`       |

**Access Grant Flow:**

```
Webhook → Verify Signature → Save Customer ID → Upgrade Tier → Create Invoice
                                    │
                                    ▼
                            profiles.subscription_tier (starter/pro/agency)
```

- Tier is automatically detected from product name (`starter`, `pro`, `premium`, `lifetime`, `agency`, `enterprise`)
- Customer ID mapping saved for future lookups
- Invoice record created for the purchase (non-blocking)

### Seat-Based Billing

Organizations support per-seat pricing through `organizations.seat_count`:

| Aspect            | Implementation                                                                   |
| :---------------- | :------------------------------------------------------------------------------- |
| **Seat Override** | `seat_count` column overrides `maxMembers` from tier config                      |
| **Seat Updates**  | `updateSeats` server action adjusts count via payment provider                   |
| **Stripe**        | Native subscription quantity with proration on up/downgrades                     |
| **Polar/LS/Dodo** | DB-enforced member limits (automated billing adjustment requires Stripe)         |
| **Member Checks** | Invite system verifies `seat_count >= current members` before allowing new joins |

---

## 3. Hybrid Billing Architecture

The application supports both **subscription-based** and **usage-based** billing, with credits tracked per user.

### Subscription Tiers

| Tier    | Monthly Price | Credits/Month | API Requests/Min |
| :------ | :------------ | :------------ | :--------------- |
| Free    | $0            | 100           | 60               |
| Starter | $29           | 1,000         | 500              |
| Pro     | $49           | 10,000        | 2,000            |

### Credit Deduction (Atomic)

Credits are deducted atomically using a PostgreSQL RPC function with row-level locking:

```sql
-- Uses SELECT ... FOR UPDATE to prevent race conditions
CREATE FUNCTION public.deduct_credits(
  p_user_id UUID,
  p_amount INTEGER DEFAULT 1,
  p_action TEXT DEFAULT 'api_call'
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- Acquire exclusive lock
  SELECT subscription_tier, credits_used
  INTO v_tier, v_used
  FROM profiles WHERE id = p_user_id
  FOR UPDATE;

  -- Check limit and deduct
  IF (limit - v_used) < p_amount THEN
    RETURN jsonb_build_object('success', false, 'error', 'INSUFFICIENT_CREDITS');
  END IF;

  UPDATE profiles SET credits_used = v_used + p_amount
  WHERE id = p_user_id;

  RETURN jsonb_build_object('success', true);
END;
$$;
```

### Data Flow

```
User Action → Check Credits → Deduct (Atomic) → Perform Action → Log Usage
                   │
                   ▼
            profiles.credits_used
```

---

## 4. Database Schema (ERD)

The database is PostgreSQL (Supabase) with 25+ tables organized by domain.

### Complete Entity Relationships

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1:1"
    PROFILES ||--o{ ORG_MEMBERS : "has many"
    ORGANIZATIONS ||--o{ ORG_MEMBERS : "has many"
    ORGANIZATIONS ||--o{ ORG_INVITATIONS : "has many"
    PROFILES ||--o{ SUBSCRIPTIONS : "has many"
    PROFILES ||--o{ INVOICES : "has many"
    PROFILES ||--o{ API_KEYS : "has many"
    PROFILES ||--o{ ACTIVITY_LOGS : "has many"
    PROFILES ||--o{ PROJECTS : "has many"
    PROFILES ||--o{ AFFILIATES : "has one"
    AFFILIATES ||--o{ REFERRALS : "has many"
    AFFILIATES ||--o{ AFFILIATE_PAYOUTS : "has many"
    PROFILES ||--o{ AI_CONVERSATIONS : "has many"
    AI_CONVERSATIONS ||--o{ AI_MESSAGES : "has many"
    AI_CONVERSATIONS ||--o{ SUPPORT_TICKETS : "escalated from"
    SUPPORT_TICKETS ||--o{ TICKET_REPLIES : "has many"

    CONTACT_SUBMISSIONS {
        uuid id PK
        text name
        text email
        text subject
        text message
        text status
    }

    PROFILES {
        uuid id PK
        text email
        text full_name
        text tagline
        text subscription_tier
        text role
        int credits_used
        uuid active_org_id FK
        boolean onboarding_completed
    }

    ORGANIZATIONS {
        uuid id PK
        text name
        text slug UK
        uuid owner_id FK
        int max_members
    }

    ORG_MEMBERS {
        uuid id PK
        uuid org_id FK
        uuid user_id FK
        text role
    }

    SUBSCRIPTIONS {
        uuid id PK
        uuid user_id FK
        text provider
        text provider_subscription_id UK
        text status
        timestamptz current_period_end
    }

    KNOWLEDGE_BASE {
        uuid id PK
        text title
        text content
        vector embedding "768 dims"
        text category
        boolean is_active
    }

    WEBHOOK_LOGS {
        uuid id PK
        text event_id
        text provider
        text status
        int attempts
    }
```

### Table Summary

| Domain        | Tables                                                          |
| :------------ | :-------------------------------------------------------------- |
| **Core**      | `profiles`, `subscriptions`, `invoices`, `projects`, `api_keys` |
| **AI**        | `ai_conversations`, `ai_messages`, `knowledge_base`             |
| **Support**   | `support_tickets`, `ticket_replies`, `contact_submissions`      |
| **Org/RBAC**  | `organizations`, `org_members`, `org_invitations`               |
| **Affiliate** | `affiliates`, `referrals`, `affiliate_payouts`                  |
| **Audit**     | `activity_logs`, `webhook_logs`, `api_usage_logs`               |

---

## 5. Row Level Security (RLS) Policies

**Every table has RLS enabled.** This is a critical security layer ensuring users can only access their own data.

### Policy Patterns

| Pattern                 | SQL                                                             | Tables                                  |
| :---------------------- | :-------------------------------------------------------------- | :-------------------------------------- |
| **User Self-Access**    | `USING ((select auth.uid()) = user_id)`                         | `profiles`, `subscriptions`, `invoices` |
| **Org Membership**      | `USING (EXISTS (SELECT 1 FROM org_members WHERE ...))`          | `organizations`, `org_members`          |
| **Admin Override**      | `OR EXISTS (SELECT 1 FROM profiles WHERE role = 'super-admin')` | Most tables                             |
| **Service Role Bypass** | `USING ((SELECT auth.role()) = 'service_role')`                 | `webhook_logs`, `api_usage_logs`        |

### Example: Support Tickets

```sql
-- Users see their own tickets, admins see all
CREATE POLICY "support_tickets_select_policy"
ON support_tickets FOR SELECT
USING (
  (select auth.uid()) = user_id
  OR EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
);
```

> [!TIP]
> The `(select auth.uid())` pattern (wrapping in a select) is a Supabase optimization that caches the user ID within the query, significantly improving performance.

---

## 6. Authentication & Middleware Flow

The security perimeter is defined in `proxy.ts` (Next.js middleware).

```mermaid
flowchart TD
    A[Incoming Request] --> B{IP Banned?}
    B -- Yes --> C[403: Banned]
    B -- No --> D{Rate Limited?}
    D -- Yes --> E[429: Rate Limit]
    D -- No --> F[Refresh Session]
    F --> G{Protected Route?}
    G -- Yes --> H{Authenticated?}
    H -- No --> I[Redirect /login]
    H -- Yes --> J{Admin Route?}
    G -- No --> K{Auth Route?}
    J -- Yes --> L{Is Admin?}
    L -- No --> M[403 Forbidden]
    L -- Yes --> N[Continue]
    K -- Yes --> O{Authenticated?}
    O -- Yes --> P[Redirect /dashboard]
    O -- No --> N
    K -- No --> N
```

### Route Configuration

| Route Type       | Pattern                                 | Behavior                                     |
| :--------------- | :-------------------------------------- | :------------------------------------------- |
| **Protected**    | `/dashboard/*`, `/billing/*`            | Requires authentication                      |
| **Admin**        | `/super-admin/*`, `/api/admin/*`        | Requires `role = 'super-admin'`              |
| **Auth**         | `/login`, `/signup`, `/forgot-password` | Redirects authenticated → dashboard          |
| **Reset**        | `/reset-password`                       | Excluded from auth routes (requires session) |
| **Rate Limited** | All except `/_next/*`, `/api/health`    | IP-based rate limiting                       |

### OAuth Configuration

Social login uses a **config-driven pattern** with dynamic UI generation. Adding a provider requires:

1. Add config object to `OAUTH_PROVIDERS` array in `components/auth/social-buttons.tsx`.
2. Enable provider in Supabase Dashboard.

**Features:**

- Supports 20+ OAuth providers with type-safe IDs.
- Dynamic button labels ("Sign in with..." vs "Sign up with...") via `action` prop.
- standardized SVG brand icons.

### Passkeys (WebAuthn)

Passwordless authentication via biometrics/hardware keys using `@simplewebauthn/server` v13:

| Component              | Location                                     | Purpose                        |
| :--------------------- | :------------------------------------------- | :----------------------------- |
| **Register Route**     | `app/api/auth/passkey/register/route.ts`     | Generate + verify registration |
| **Authenticate Route** | `app/api/auth/passkey/authenticate/route.ts` | Generate + verify assertion    |
| **Passkeys Table**     | `passkeys` in Drizzle schema                 | Store credential public keys   |
| **Settings UI**        | `components/dashboard/settings/`             | Manage registered passkeys     |

**Flow:** Registration generates a challenge → browser creates credential → server verifies and stores → login uses assertion flow.

### MFA / TOTP

Native Supabase MFA using TOTP (Time-based One-Time Passwords):

| Server Action      | Purpose                              |
| :----------------- | :----------------------------------- |
| `enrollMFA()`      | Start TOTP enrollment, return QR URI |
| `verifyMFASetup()` | Verify initial TOTP code             |
| `challengeMFA()`   | Create MFA challenge for login       |
| `verifyMFA()`      | Verify TOTP during login (AAL2)      |
| `unenrollMFA()`    | Remove MFA factor                    |
| `getMFAFactors()`  | List enrolled factors                |

**AAL Flow:** Login (AAL1) → MFA Challenge → TOTP Verify (AAL2) → Full access.

---

## 7. Rate Limiting & Circuit Breaker

### Tier-Based Limits

| Tier    | Requests/min | Window | Redis Key Pattern        |
| :------ | :----------- | :----- | :----------------------- |
| Free    | 60           | 1 min  | `ratelimit:free:{ip}`    |
| Starter | 500          | 1 min  | `ratelimit:starter:{ip}` |
| Pro     | 2,000        | 1 min  | `ratelimit:pro:{id}`     |

### Circuit Breaker

Automatically bans IPs that repeatedly violate rate limits:

```typescript
const VIOLATION_THRESHOLD = 5; // Violations to trigger ban
const BAN_DURATION = 3600; // 1 hour

async function recordViolation(ip: string): Promise<boolean> {
  const count = await redis.incr(`violations:${ip}`);
  await redis.expire(`violations:${ip}`, 300); // 5 min window

  if (count >= VIOLATION_THRESHOLD) {
    await redis.set(`banned:${ip}`, "1", { ex: BAN_DURATION });
    return true; // IP is now banned
  }
  return false;
}
```

### Integration Points

```
Request → Middleware → Rate Limit Check → Redis
                            │
                            ├── Success → Continue
                            └── Failure → 429 + Record Violation
                                              │
                                              └── Threshold → Ban IP
```

---

## 8. oRPC — End-to-End Type-Safe API

A type-safe RPC layer built on [oRPC](https://orpc.unnoq.com/) with 6 sub-routers:

| Sub-Router  | Procedures                           | Access Level  |
| :---------- | :----------------------------------- | :------------ |
| `health`    | `ping`, `status`                     | Public        |
| `user`      | `me`, `updateProfile`                | Authenticated |
| `developer` | `listKeys`, `createKey`, `revokeKey` | Authenticated |
| `billing`   | `getSubscription`, `getUsage`        | Authenticated |
| `support`   | `listTickets`, `createTicket`        | Authenticated |
| `admin`     | `listUsers`, `getStats`              | Super Admin   |

**Middleware Chain:**

```typescript
const publicProcedure = os.use(rateLimitMiddleware);
const protectedProcedure = publicProcedure.use(authMiddleware);
const adminProcedure = protectedProcedure.use(adminMiddleware);
```

**Client Usage:**

```typescript
import type { RouterClient } from "@orpc/client";
import type { router } from "@/lib/rpc/router";

type Client = RouterClient<typeof router>;
const client: Client = createClient();

// Full autocomplete + type inference
const user = await client.user.me();
```

**Endpoints:** Served via catch-all handler at `/api/rpc/*`. OpenAPI 3.0.3 spec auto-generated via `lib/openapi.ts` with Scalar UI at `/docs`.

---

## 9. AI & RAG Pipeline

### Chat Architecture

```typescript
// lib/ai/gemini.ts
const MODEL_ID = "gemini-2.5-flash-lite";

export async function chat(
  message: string,
  history: ChatMessage[],
  userContext?: string,
): Promise<ChatResponse> {
  const response = await client.models.generateContent({
    model: MODEL_ID,
    contents: [...history, { role: "user", parts: [{ text: message }] }],
    config: { systemInstruction: SYSTEM_PROMPT },
  });

  return {
    message: response.text,
    tokensUsed: response.usageMetadata?.totalTokenCount,
  };
}
```

### RAG Pipeline

```mermaid
flowchart LR
    A[User Query] --> B[Generate Embedding]
    B --> C[Vector Search]
    C --> D[knowledge_base]
    D --> E[Top K Results]
    E --> F[Inject Context]
    F --> G[Gemini Chat]
    G --> H[Response]
```

**Embedding Configuration:**

```typescript
// CRITICAL: v1 API is required for text-embedding-004
const genai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
  apiVersion: "v1", // ← Required
});

const EMBEDDING_MODEL = "text-embedding-004";
const EMBEDDING_DIMENSIONS = 768;
```

### Vector Search (PostgreSQL)

```sql
CREATE FUNCTION search_knowledge_base(
  query_embedding extensions.vector(768),
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 5
) RETURNS TABLE (id UUID, title TEXT, content TEXT, similarity FLOAT)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT kb.id, kb.title, kb.content,
    1 - (kb.embedding <=> query_embedding) AS similarity
  FROM knowledge_base kb
  WHERE kb.is_active = true
    AND 1 - (kb.embedding <=> query_embedding) > match_threshold
  ORDER BY kb.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
```

---

## 9. Email Architecture

### Provider Adapter Pattern

```typescript
// lib/email/index.ts
export async function getEmailProvider(): Promise<EmailProvider> {
  const type = process.env.EMAIL_PROVIDER || "postmark";

  switch (type) {
    case "postmark":
      const { PostmarkProvider } = await import("./providers/postmark");
      return new PostmarkProvider();
    case "resend":
      const { ResendProvider } = await import("./providers/resend");
      return new ResendProvider();
  }
}
```

### Templates (React Email)

| Template                     | Location               | Purpose                       |
| :--------------------------- | :--------------------- | :---------------------------- |
| `welcome.tsx`                | `lib/email/templates/` | New user welcome              |
| `password-reset.tsx`         | `lib/email/templates/` | Password reset link           |
| `subscription-confirmed.tsx` | `lib/email/templates/` | Plan activation confirmation  |
| `payment-receipt.tsx`        | `lib/email/templates/` | Payment receipt / invoice     |
| `trial-expiring.tsx`         | `lib/email/templates/` | Trial expiration warning      |
| `contact-notification.tsx`   | `lib/email/templates/` | Admin: new contact submission |

### i18n Content Adapter

All email templates are **fully internationalized**. Content is decoupled from components using locale-specific TypeScript catalogs (with inline comments for AI/human context):

```
locales/emails/
├── en.ts            # English email copy (with JSDoc comments)
├── es.ts            # Spanish
└── fr.ts            # French
```

**Flow:**

1. Sender functions (e.g., `sendWelcomeEmail()`) accept an optional `locale` param
2. They call `getEmailContent(locale)` from `lib/email/content.ts` to load the catalog
3. The resolved `content` object is passed as a prop to each React template
4. Subject lines are interpolated server-side via `interpolate(template, vars)`
5. Falls back to English when the requested locale is unavailable

---

## 11. File Storage

Supabase Storage (S3-compatible) with presigned upload URLs:

```typescript
// lib/storage/upload.ts
const { signedUrl } = await supabase.storage
  .from("uploads")
  .createSignedUploadUrl(filePath);

// Client uploads directly to Supabase (up to 50MB)
const response = await fetch(signedUrl, {
  method: "PUT",
  body: file,
  headers: { "Content-Type": file.type },
});
```

| Feature               | Implementation                                      |
| :-------------------- | :-------------------------------------------------- |
| **Presigned Uploads** | `createSignedUploadUrl()` — client uploads directly |
| **Size Limit**        | 50MB configurable per bucket                        |
| **Progress Tracking** | Client utility with `onUploadProgress` callback     |
| **Public URLs**       | `getPublicUrl()` for serving avatars and images     |
| **Used For**          | User avatars, post images, organization logos       |

---

## 12. Trigger.dev — Background Tasks

Durable background tasks via [Trigger.dev](https://trigger.dev/) SDK v4.3.3:

| Task                       | Type        | Schedule / Trigger                   |
| :------------------------- | :---------- | :----------------------------------- |
| `cleanup-expired-sessions` | Cron        | Daily — remove stale sessions        |
| `reset-monthly-usage`      | Cron        | 1st of month — reset credits_used    |
| `send-email-digest`        | Cron        | Weekly — activity summary emails     |
| `trial-expiring`           | Triggerable | Fires 3 days before trial ends       |
| `subscription-reminder`    | Triggerable | Fires on subscription status changes |

Tasks are defined in `trigger/` directory with full dashboard observability, automatic retries, and error reporting.

---

## 13. Internationalization (i18n)

Full i18n stack using `next-intl` with 3 languages out of the box:

| Feature             | Implementation                                                    |
| :------------------ | :---------------------------------------------------------------- |
| **Framework**       | `next-intl` with `useTranslations()` + `generateMetadata()`       |
| **Languages**       | English, Spanish, French (`locales/frontend/{en,es,fr}.ts`)       |
| **Locale Switcher** | Glassmorphism dropdown with cookie persistence (`NEXT_LOCALE`)    |
| **Marketing Pages** | Hero, Pricing, Bento, Comparison, ROI — fully localized           |
| **Auth Pages**      | Login, Signup, Forgot/Reset Password — fully localized            |
| **Email Templates** | All 6 templates via `getEmailContent(locale)` TypeScript catalogs |
| **Feature Flag**    | `config.features.i18n` toggle to disable entirely                 |
| **Add Language**    | `.agent/workflows/add-locale.md` — 6-step guide                   |

---

## 14. Monitoring & Analytics

### Sentry (Error Tracking & APM)

| Feature            | Implementation                                                |
| :----------------- | :------------------------------------------------------------ |
| **SDK**            | `@sentry/nextjs` with `withSentryConfig` in next.config       |
| **DSN**            | `NEXT_PUBLIC_SENTRY_DSN` + `SENTRY_AUTH_TOKEN`                |
| **Tunnel Route**   | `/monitoring` — bypasses ad blockers                          |
| **Source Maps**    | Uploaded on build for readable stack traces                   |
| **Session Replay** | `replaysOnErrorSampleRate: 1.0` — full replay on errors       |
| **Server Actions** | 38 catch blocks instrumented with `Sentry.captureException()` |

### Universal Analytics Adapter

Switch between **9 providers** with a single `NEXT_PUBLIC_ANALYTICS_PROVIDER` env var:

| Provider   | Value       | Integration | Identify | Reset |
| :--------- | :---------- | :---------- | :------- | :---- |
| DataFast   | `datafast`  | CDN script  | ❌       | ❌    |
| Google GA4 | `google`    | CDN script  | ✅       | ✅    |
| Mixpanel   | `mixpanel`  | CDN script  | ✅       | ✅    |
| PostHog    | `posthog`   | CDN script  | ✅       | ✅    |
| Plausible  | `plausible` | CDN script  | ❌       | ❌    |
| Pirsch     | `pirsch`    | CDN script  | ❌       | ❌    |
| Umami      | `umami`     | CDN script  | ✅       | ❌    |
| Vercel     | `vercel`    | npm package | ❌       | ❌    |
| Vemetric   | `vemetric`  | npm SDK     | ✅       | ✅    |

All adapters implement the shared `AnalyticsAdapter` interface. The factory at `lib/analytics/index.ts` uses lazy `require()` imports. 10 pre-built event helpers (`trackSignup()`, `trackPurchase()`, etc.) auto-dispatch to whichever provider is active.

### System Health Dashboard

`components/marketing/system-status.tsx` — public health dashboard showing API, Database, Auth, Payments, AI, and Background Jobs status via `/api/health`.

---

## 15. Folder Structure & Route Groups

The `app/` directory uses Next.js **Route Groups** to organize code without affecting URL paths.

```
app/
├── (auth)/                 # Authentication pages
│   ├── login/
│   ├── signup/
│   ├── forgot-password/
│   ├── reset-password/
│   ├── magic-link/
│   ├── invite/             # Org invitation
│   └── layout.tsx
│
├── (marketing)/            # Public pages
│   ├── page.tsx            # Landing (/)
│   ├── pricing/
│   ├── blog/
│   ├── contact/            # Contact form (server action + Zod)
│   ├── docs/               # API docs (Scalar)
│   ├── privacy/
│   ├── terms/
│   └── layout.tsx
│
├── (protected)/            # Authenticated
│   ├── dashboard/
│   │   ├── page.tsx        # Home
│   │   ├── settings/
│   │   ├── projects/
│   │   ├── developer/      # API keys
│   │   ├── support/        # AI chat, tickets
│   │   └── admin/          # Admin panel
│   ├── admin/
│   │   ├── users/          # User management
│   │   ├── organizations/  # Org management
│   │   ├── contacts/       # Contact submissions
│   │   ├── knowledge-base/ # RAG docs CRUD
│   │   ├── tickets/        # Support queue
│   │   ├── conversations/  # AI conversation viewer
│   │   └── system/         # System health
│   ├── billing/
│   ├── onboarding/
│   └── layout.tsx
│
├── actions/                # Server Actions
├── api/                    # API Routes (18 dirs)
│   ├── webhooks/           # Payment webhooks
│   ├── admin/              # Admin endpoints
│   ├── billing/            # Checkout, portal
│   ├── support/            # AI chat, RAG
│   └── ...
└── layout.tsx              # Root layout
```

---

## 16. Key Architectural Highlights

### Enterprise-Ready Security

| Feature                  | Implementation                               |
| :----------------------- | :------------------------------------------- |
| RLS on every table       | Defense-in-depth at database level           |
| Edge Rate Limiting       | Stops abuse before hitting database          |
| IP Circuit Breaker       | Auto-bans repeat violators                   |
| CSP Headers              | XSS and injection prevention                 |
| Webhook Signature Verify | Cryptographic verification for all providers |
| Zod Schema Validation    | All API boundaries validate inputs           |
| Atomic Credit Deduction  | Prevents race conditions with `FOR UPDATE`   |

### Performance Optimizations

| Optimization        | Component                   | Bundle Savings |
| :------------------ | :-------------------------- | :------------- |
| LazyMotion          | `MotionProvider`            | ~85KB          |
| Dynamic Charts      | `next/dynamic` for Recharts | ~100-150KB     |
| Named Exports       | `lib/ai/index.ts`           | Tree-shaking   |
| Server-Only Imports | `@react-pdf/renderer`       | ~200KB         |

### Built-In Features

| Feature              | Description                                               |
| :------------------- | :-------------------------------------------------------- |
| Multi-Tenancy        | Organization/team system with RBAC (Owner, Admin, Member) |
| Affiliate System     | Click tracking, conversions, payouts                      |
| AI Support Agent     | Chat with lazy creation, RAG, real-time sync, escalation  |
| RAG Knowledge Base   | Vector-powered docs (`text-embedding-004` + pgvector)     |
| Real-Time Broadcasts | `lib/realtime/broadcast.ts` for admin panel live updates  |
| Admin Dashboard      | User mgmt, org mgmt, contacts, tickets, KB, system health |
| Legal Doc Generator  | AI-powered Privacy Policy, Terms generation               |
| Blog CMS             | Full CRUD with SEO fields                                 |
| API Key Management   | Developer keys with scopes, rate limits, usage tracking   |
| Onboarding Flow      | Multi-step wizard with progress tracking                  |
| Health API           | `/api/health` for uptime monitoring                       |

### E2E Test Suite (`tests/e2e/`)

| Test File            | Coverage                                       |
| :------------------- | :--------------------------------------------- |
| `admin.spec.ts`      | Admin access control (7 routes), API endpoints |
| `auth.spec.ts`       | Login, signup, magic link flows                |
| `billing.spec.ts`    | Subscription, credits, checkout redirect       |
| `checkout.spec.ts`   | Payment flow, success/cancel states            |
| `org-invite.spec.ts` | Team invitations, member management            |

**Custom Fixtures** (`tests/e2e/fixtures.ts`):

| Fixture             | Type      | Purpose                                      |
| :------------------ | :-------- | :------------------------------------------- |
| `authenticatedPage` | `Page`    | Pre-authenticated page with session state    |
| `isAuthenticated`   | `boolean` | Conditionally skip tests if auth unavailable |
| `testUserEmail`     | `string`  | Access test user email from environment      |

```bash
npm run test:e2e  # Run full Playwright suite
```

> [!NOTE]
> For setup instructions, see [BACKEND_SETUP.md](./BACKEND_SETUP.md). For deployment, see [deployment/](./deployment/).

---

---

## 17. Code Documentation Standards

All code modifications must adhere to the **Strict Documentation Standard**.

### Global File Header

Every file (page, component, lib, API route) must start with this ASCII header:

```typescript
/**
 * =============================================================================
 * MODULE NAME
 * =============================================================================
 *
 * Brief description of the module's purpose.
 *
 * ARCHITECTURE:
 * - **Key Concept 1**: Explanation
 * - **Key Concept 2**: Explanation
 * - **Design**: Reference to SKILL.md standard
 *
 * @example
 * Usage example if applicable
 */
```

### JSDoc Requirements

- **Components**: Describe props, state, and complex logic.
- **Functions**: Describe params, return configuration, and throws.
- **Hooks**: Describe usage and side effects.
- **Zod Schemas**: Describe validation rules.

---

## 18. Nextra Documentation System

The project ships with a **Nextra V4** documentation site at `/docs`, serving 19 MDX pages organized into 5 sidebar sections.

### Architecture

```
 content/                         # MDX source files (19 pages)
   ├── _meta.ts                   # Sidebar nav config (MetaRecord)
   ├── index.mdx                  # Docs home
   └── *.mdx                      # Individual doc pages

 app/(marketing)/docs/
   ├── layout.tsx                 # DocsLayout (sidebar, search, TOC)
   └── [[...mdxPath]]/page.tsx    # Catch-all route → content/*.mdx

 mdx-components.tsx               # MDX component overrides (project root)
```

### How It Works

1. **Content Directory** — All docs live as `.mdx` files in `content/`
2. **Sidebar Navigation** — `content/_meta.ts` exports a `MetaRecord` defining page order, titles, and section separators
3. **Catch-All Route** — `app/(marketing)/docs/[[...mdxPath]]/page.tsx` resolves URL slugs to MDX files via `generateStaticParams`
4. **Nextra Layout** — `app/(marketing)/docs/layout.tsx` wraps pages with `DocsLayout` providing sidebar, breadcrumbs, TOC, and search
5. **MDX Components** — `mdx-components.tsx` at project root overrides default MDX elements

### Content Inventory

| Section          | Pages                                                                |
| :--------------- | :------------------------------------------------------------------- |
| **Setup**        | Getting Started, Backend Setup, Frontend Setup, Email & SMTP         |
| **Architecture** | Technical Architecture, Frontend Architecture, Features, SEO         |
| **Integrations** | Payments, Storage & Uploads, Deployment, Security                    |
| **AI & Tooling** | AI Agent Readiness, God Level Prompts                                |
| **Reference**    | Recipes & Tutorials, Launch Checklist, QA Checklist, Troubleshooting |

### Adding a New Doc Page

1. Create `content/your-page.mdx` with markdown content
2. Add entry to `content/_meta.ts`: `"your-page": "Page Title"`
3. Page auto-routes to `/docs/your-page`

---

## Security Architecture

### CSRF Protection (Double-Submit Cookie)

All state-mutating API requests are protected by a double-submit cookie pattern implemented in `proxy.ts`:

```
Browser Request (POST/PUT/PATCH/DELETE to /api/*)
    │
    ▼
proxy.ts Middleware
    │
    ├── Is route CSRF-exempt? ──→ Yes → Pass through
    │   (webhooks, auth, health,
    │    qstash, waitlist, affiliate,
    │    guest-checkout)
    │
    └── No → Validate CSRF token
        │
        ├── X-CSRF-Token header === __csrf_token cookie? → Pass through
        │
        └── Mismatch or missing → 403 Forbidden
```

| Layer                | Implementation                         | File              |
| :------------------- | :------------------------------------- | :---------------- |
| **Token Validation** | Header vs cookie comparison            | `proxy.ts`        |
| **Token Injection**  | `CsrfProvider` + `useCsrfToken()` hook | Client components |
| **Exempt Routes**    | Prefix and exact-match lists           | `proxy.ts`        |

### Security Layers Summary

| Layer                    | Implementation                     | Protection Against                     |
| :----------------------- | :--------------------------------- | :------------------------------------- |
| **RLS Policies**         | Applied on all 14+ tables          | Multi-tenant data isolation            |
| **CSRF Protection**      | Double-submit cookie in `proxy.ts` | Cross-site request forgery             |
| **Edge Rate Limiting**   | Upstash Redis at middleware level  | DDoS, brute force, credential stuffing |
| **Circuit Breaker**      | Auto IP ban after 5 violations     | Persistent attackers                   |
| **CSP Headers**          | Strict `Content-Security-Policy`   | XSS, code injection, clickjacking      |
| **Webhook Verification** | HMAC-SHA256 signature validation   | Forged webhook attacks                 |
| **Input Validation**     | Zod schemas on all boundaries      | SQL injection, XSS, malformed data     |

---

## SEO Architecture

### Centralized Metadata Generation

All pages use `generatePageMetadata()` from `lib/seo/index.ts` for consistent metadata:

```typescript
// Any page
import { generatePageMetadata } from "@/lib/seo";

export const metadata = generatePageMetadata({
  title: "Page Title",
  description: "Page description",
  noIndex: false, // true for authenticated pages
});
```

### JSON-LD Structured Data

The `<JsonLd>` component (`components/seo/json-ld.tsx`) injects schema.org structured data:

| Page         | Schema Type  | Generator Function             |
| :----------- | :----------- | :----------------------------- |
| Landing Page | Organization | `generateOrganizationSchema()` |
| Pricing Page | Product      | `generateProductSchema()`      |
| Blog Posts   | Article      | `generateArticleSchema()`      |

### SEO Infrastructure

| Feature                | File                         | Description                         |
| :--------------------- | :--------------------------- | :---------------------------------- |
| **Metadata Generator** | `lib/seo/index.ts`           | Centralized metadata for all pages  |
| **JSON-LD Component**  | `components/seo/json-ld.tsx` | Generic structured data injector    |
| **Sitemap**            | `app/sitemap.ts`             | Auto-generated XML sitemap          |
| **Robots.txt**         | `app/robots.ts`              | Search engine crawl directives      |
| **Protected Pages**    | Various                      | `noIndex: true` on auth-gated pages |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
