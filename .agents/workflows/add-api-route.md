---
name: add-api-route
description: Use when creating or changing a Next.js API route, REST endpoint, webhook handler, upload endpoint, or server-side data endpoint.
argument-hint: "[route-path]"
---

# Add API Route

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

> ðŸ“– **Reference:** [docs/architecture/BACKEND.md](../../docs/architecture/BACKEND.md) Â· `.agents/skills/backend/SKILL.md`

## Decision: Server Action vs API Route

| Use Case                    | Pattern       |
| :-------------------------- | :------------ |
| Form submissions            | Server Action |
| Data mutations from UI      | Server Action |
| Webhooks from third parties | API Route     |
| Public API endpoints        | API Route     |
| File uploads, streaming     | API Route     |
| WebAuthn ceremonies         | API Route     |

## 1. Create Route File

Location: `app/api/[route-name]/route.ts`

## 2. Route Template

```typescript
/**
 * =============================================================================
 * [ROUTE NAME] API
 * =============================================================================
 *
 * [Description of what this API does]
 *
 * @endpoint GET/POST /api/[route-name]
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { log } from "@/lib/system/logger";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";

const requestSchema = z.object({
  // Define expected request body
});

// Dynamic route params, query params, and bodies each get their own small schema.
// Example for app/api/resource/[id]/route.ts:
const paramsSchema = z.object({
  id: z.uuid(),
});

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

// Route reads must project explicit columns and clamp caller-controlled
// pagination before Drizzle executes. Cursor pages cap at 100 rows; offset
// pages cap at 200 rows unless the domain requires a lower limit.
export async function POST(request: NextRequest) {
  try {
    // 1. Enforce Rate Limiting (MANDATORY)
    const rateLimitResponse = await checkRateLimit(request);
    if (rateLimitResponse) return rateLimitResponse;

    // 2. Authenticate
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 3. Validate input before touching Drizzle
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      // NEVER return parsed.error.flatten() to the client (prevents schema disclosure)
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 },
      );
    }

    // 4. Business logic; Drizzle reads use explicit field projections
    const result = await processRequest(parsed.data, user.id);

    // 4. Return response
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    log.error("[API Route] Error", { error });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
```

## 3. Webhook Route Template

```typescript
export async function POST(request: NextRequest) {
  try {
    const payload = await request.text();
    const signature = request.headers.get("x-signature-header") || "";

    const isValid = verifySignature(payload, signature);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(payload);
    await handleWebhookEvent(event);

    return NextResponse.json({ received: true });
  } catch (error) {
    log.error("[Webhook] Error", { error });
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}
```

## 4. Streaming Route Template

```typescript
export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(encoder.encode("data: chunk1\n\n"));
      controller.enqueue(encoder.encode("data: chunk2\n\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
```

## 5. Rate Limiting (Public Endpoints)

```typescript
import { rateLimit, applyCircuitBreaker } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request) || "unknown";
  if (await applyCircuitBreaker(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { success } = await rateLimit(ip);
  if (!success) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }
  // Continue...
}
```

## 6. API Usage Logging

```typescript
import { logApiUsage } from "@/lib/analytics/api-usage";

// Fire-and-forget â€” never throws, never blocks response
logApiUsage({
  userId: user?.id,
  endpoint: "/api/your-route",
  method: "POST",
  statusCode: 200,
  responseTimeMs: Date.now() - startTime,
});
```

GET routes must validate `request.nextUrl.searchParams` with a Zod schema or a
shared helper from `@/lib/validations/query` before calling `.limit()`,
`.offset()`, or enum filters. Never pass `Number(searchParams.get(...))`
directly into Drizzle.

Client-facing, developer, and super-admin routes must not return
`parsed.error.flatten()` or raw provider exception text. Log validation details
server-side and return a stable generic or translated error payload.

Billing REST routes (`checkout`, `portal`, `cancel`, `subscription`) must resolve
`getEffectiveUserId(user.id)` before billing reads or mutations so
impersonation semantics match Server Actions.

Authenticated public-page routes must not rely on a global CSRF exemption.
Mutating support calls, invite acceptance, and other signed-in browser calls
must be made through root-provided `csrfFetch()` / `useOptionalCSRF()`; only
unauthenticated guest chat may remain public without a CSRF token.

Upload signing routes must validate bucket, MIME type, and declared size before
issuing credentials. Derive object extensions from the validated MIME allowlist,
not from the client-provided filename.

Public health routes must expose aggregate liveness only. Dependency readiness,
missing-secret details, Redis state, and payment readiness belong behind
authenticated super-admin/oRPC health surfaces.

QStash routes are a special ingress boundary. Keep `/api/qstash` on the
signature-first path: verify with `parseVerifiedBody()`, then validate the
verified payload with a loose Zod object requiring `type`. Handler-specific
fields remain passthrough data for `lib/qstash/handlers/*`.

## 7. Payment Webhook Idempotency

Payment webhooks must go through the Universal Payment Adapter. Provider implementations claim the idempotency row before mutations:

```typescript
const logId = await logWebhookEventStart({
  provider: "stripe",
  eventId: event.id,
  eventType: event.type,
  payload,
});

if (!logId) {
  return { success: true, skipped: true };
}

try {
  await syncSubscriptionToDb(subscription);
  await logWebhookEventComplete(logId, true, undefined, durationMs);
} catch (error) {
  await logWebhookEventComplete(
    logId,
    false,
    getErrorMessage(error),
    durationMs,
  );
  throw error;
}
```

Completed `success` rows skip, active `processing` rows under 5 minutes skip, and `failed` or stale `processing` rows are retried with `attempts + 1`. Providers must supply durable event IDs; reject missing IDs instead of generating timestamp fallbacks.

Subscription and purchase sync must also respect provider-resource uniqueness:
`(provider, provider_subscription_id)` for subscriptions and
`(provider, provider_payment_id)` for purchases.

## Checklist

- [ ] Route file created in `app/api/`
- [ ] Zod validation for request body, query params, and dynamic route params
- [ ] Auth check (if not public)
- [ ] Super-Admin routes use `verifyAdmin()` before mutation logic
- [ ] Drizzle queries select explicit fields only
- [ ] Rate limiting implemented via `checkRateLimit(request)`
- [ ] Redirect URLs are secured using `buildSameOriginUrl()`
- [ ] Error handling with proper status codes
- [ ] API usage logging (if external/monitored)
- [ ] Impersonation-aware: `getEffectiveUserId(user.id)` for data-fetching routes to ensure correct data isolation
- [ ] CSRF-aware: authenticated mutating browser routes are covered by middleware and client calls send `X-CSRF-Token`
- [ ] Upload-safe: signed upload URLs validate bucket, MIME, size, and MIME-derived extension
- [ ] Health-safe: public health responses do not expose dependency names, secret names, or provider readiness details
- [ ] Public, authenticated, developer, and super-admin validation errors do not include `parsed.error.flatten()` or raw provider details
- [ ] QStash payloads are signature-verified before task-type validation
- [ ] Payment webhooks claim `webhook_logs(provider, event_id)` before DB mutations
- [ ] Payment sync remains idempotent at provider resource level
- [ ] JSDoc documentation
- [ ] Tested locally
