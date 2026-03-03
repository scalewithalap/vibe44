# Backend

> Server Actions, API routes, oRPC procedures, middleware, rate limiting, background jobs, and server-side patterns.

## Server Actions

### The 4-Step Pattern

Every Server Action in `app/actions/` follows this exact sequence:

```typescript
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

const schema = z.object({
  title: z.string().min(1).max(200),
});

export async function createResource(input: z.infer<typeof schema>) {
  // 1. Auth check
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return { success: false, error: "Unauthorized" };

  // 2. Zod validation
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input" };

  // 3. Drizzle operation
  const [result] = await db
    .insert(table)
    .values({
      ...parsed.data,
      userId: user.id,
    })
    .returning();

  // 4. Cache invalidation
  revalidatePath("/dashboard/resources");
  return { success: true, data: result };
}
```

### Action File Inventory

| File                          | Actions                                                                      |
| :---------------------------- | :--------------------------------------------------------------------------- |
| `user.ts`                     | Profile CRUD, avatar upload, account deletion with full cascade              |
| `billing.ts`                  | Checkout session, billing portal, credit deduction, subscription sync        |
| `organization.ts`             | Org CRUD, member invite/remove/role change, org deletion with member cascade |
| `project.ts`                  | Project CRUD with org or user ownership                                      |
| `admin.ts`                    | Admin-only operations: user management, impersonation, role changes          |
| `support.ts`                  | Ticket CRUD, replies, status transitions, admin-specific ticket operations   |
| `knowledge-base.ts`           | KB entry CRUD, embedding generation, re-embedding                            |
| `ai-conversation.ts`          | Conversation CRUD, message creation with AI response, context injection      |
| `api-keys.ts`                 | Key generation (SHA-256 hashed), revocation, usage tracking                  |
| `blog.ts`                     | Post CRUD, publish/unpublish, category management                            |
| `legal.ts`                    | AI-powered legal document generation, consent tracking                       |
| `contact.ts`                  | Contact form submission handling                                             |
| `affiliate.ts`                | Affiliate registration, referral tracking, payout processing                 |
| `waitlist.ts`                 | Pre-launch waitlist signup                                                   |
| `notification-preferences.ts` | Email preference toggles (marketing, security)                               |
| `analytics.ts`                | Usage data fetching for dashboard charts                                     |
| `onboarding.ts`               | Goal selection, profile completion percentage tracking                       |
| `activity-log.ts`             | Activity history with type-safe action categories (36 types)                 |
| `storage.ts`                  | File upload/download with signed URLs, per-tier storage limits               |
| `mfa.ts`                      | TOTP enrollment, challenge, unenrollment                                     |
| `passkeys.ts`                 | WebAuthn registration and login                                              |

### Return Pattern

All Server Actions return a consistent shape:

```typescript
type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };
```

No action throws exceptions to the client. Error messages use i18n keys via `getTranslations()`.

## oRPC API Layer

### Overview

Type-safe RPC endpoints exposed at `/api/rpc/*` via oRPC. Generates OpenAPI 3.0.3 spec. Interactive API docs via Scalar at `/docs/api`.

### Architecture

```
lib/api/
├── procedures.ts        # baseProcedure, authedProcedure, adminProcedure
├── middleware.ts         # Auth middleware, rate limiting
├── contract.ts          # OpenAPI spec generation
└── routers/
    ├── billing.ts       # Credit balance, usage stats
    ├── health.ts        # Service health checks
    └── [feature].ts     # Feature-specific procedures
```

### Procedure Types

| Procedure         | Auth Required | Use Case                 |
| :---------------- | :------------ | :----------------------- |
| `baseProcedure`   | No            | Public endpoints, health |
| `authedProcedure` | Yes           | User-specific data       |
| `adminProcedure`  | Yes + Admin   | Admin operations         |

### Error Handling

oRPC uses typed error codes with i18n messages:

```typescript
throw new ORPCError("NOT_FOUND", {
  message: t("Common.serverErrors.notFound"),
});
```

Available codes: `NOT_FOUND`, `UNAUTHORIZED`, `FORBIDDEN`, `BAD_REQUEST`, `INTERNAL_SERVER_ERROR`.

### Client Usage

```typescript
import { client } from "@/lib/rpc/client";

// Type-safe call
const balance = await client.billing.getBalance();
```

The RPC client derives its base URL from `config.app.url` — no hardcoded `localhost:3000`.

## Edge Middleware (proxy.ts)

The middleware runs on every request before the App Router. It handles:

1. **Route classification** — categorizes routes into public, auth, protected, admin, API
2. **Rate limiting** — Upstash Redis, per-tier limits from `lib/config/pricing.ts`
3. **Circuit breaker** — auto IP ban after 5 violations (configurable)
4. **CSP nonce generation** — per-request cryptographic nonce, `strict-dynamic`
5. **CSRF validation** — double-submit cookie with future-timestamp guard
6. **Session refresh** — automatic Supabase token rotation
7. **MFA enforcement** — checks `getAuthenticatorAssuranceLevel()`, redirects if AAL2 not met
8. **Feature flag redirects** — disabled modules redirect to `/dashboard`

### Route Classification

| Route Group | Pattern                          | Behavior                           |
| :---------- | :------------------------------- | :--------------------------------- |
| Public      | `/`, `/pricing`, `/blog/*`       | No auth required, rate limited     |
| Auth        | `/login`, `/signup`, `/forgot-*` | Redirect to dashboard if logged in |
| Protected   | `/dashboard/*`, `/billing/*`     | Redirect to login if not authed    |
| Admin       | `/super-admin/*`                 | Require `role = 'super-admin'`     |
| API         | `/api/*`                         | Rate limiting, CORS headers        |

## API Routes

| Route                          | Method | Purpose                                    |
| :----------------------------- | :----- | :----------------------------------------- |
| `/api/auth/callback`           | GET    | OAuth/magic link code exchange (PKCE)      |
| `/api/health`                  | GET    | Service health check (DB, auth, payments)  |
| `/api/rpc/[...path]`           | ALL    | oRPC handler for typed API procedures      |
| `/api/webhooks/stripe`         | POST   | Stripe webhook processing                  |
| `/api/webhooks/polar`          | POST   | Polar webhook processing                   |
| `/api/webhooks/lemon-squeezy`  | POST   | Lemon Squeezy webhook processing           |
| `/api/webhooks/dodo`           | POST   | Dodo Payments webhook processing           |
| `/api/webhooks/creem`          | POST   | Creem webhook processing                   |
| `/api/auth/passkey/register/*` | POST   | WebAuthn registration (options + verify)   |
| `/api/auth/passkey/login/*`    | POST   | WebAuthn authentication (options + verify) |
| `/api/chat`                    | POST   | AI chat (streaming via Server-Sent Events) |
| `/api/voice/*`                 | POST   | TTS and STT endpoints (ElevenLabs)         |

## Webhook Processing

### Universal Pattern

All webhook routes follow the same pattern:

```typescript
export async function POST(request: NextRequest) {
  const body = await request.text();
  const headers = Object.fromEntries(request.headers);

  const provider = getPaymentProvider();
  const event = await provider.handleWebhook(body, headers);
  // HMAC-SHA256 verification happens inside handleWebhook()

  await processWebhookEvent(event.id, providerName, async () => {
    // Idempotent event handling
    await syncSubscriptionToDb(event);
  });

  return NextResponse.json({ received: true });
}
```

### Idempotency

The `processWebhookEvent()` wrapper:

1. Checks `webhook_logs` for existing `event_id` + `provider` → skips if found
2. Executes the handler
3. Records success/failure with error message and attempt count

This prevents duplicate mutations from webhook retries (common in production).

## Background Jobs

### Trigger.dev

```
trigger/
├── trial-expiring.ts         # Notify users 3 days before trial ends
├── subscription-reminder.ts  # Renewal reminder emails
└── email-digest.ts           # Weekly activity digest
```

### QStash (Alternative)

```
app/api/cron/
├── trial-expiring/route.ts
├── subscription-reminder/route.ts
└── email-digest/route.ts
```

### Job Safeguards

All background email handlers include:

- **XSS prevention** — `escapeHtml()` sanitizes user names before HTML injection
- **Validated delivery** — `result.value.success` checked before recording stats
- **Dynamic pricing** — plan names resolved from `getPricingTier()` at runtime, never hardcoded

## Health Check

`GET /api/health` returns status for all services:

```json
{
  "status": "healthy",
  "services": {
    "database": "connected",
    "auth": "connected",
    "payments": "configured",
    "email": "configured",
    "ai": "configured",
    "analytics": "configured"
  }
}
```

If a service is not configured (env var missing), it returns `"not_configured"` instead of failing.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
