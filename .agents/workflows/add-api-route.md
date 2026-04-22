---
name: add-api-route
description: Add a new Next.js API route with auth, validation, rate limiting, and i18n. Use when creating REST endpoints, webhook handlers, or server-side data endpoints.
argument-hint: "[route-path]"
---

# Add API Route

> 📖 **Reference:** [docs/architecture/BACKEND.md](../../docs/architecture/BACKEND.md) · `.agents/skills/backend/SKILL.md`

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
import { z } from "zod";

const requestSchema = z.object({
  // Define expected request body
});

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Validate input
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    // 3. Business logic
    const result = await processRequest(parsed.data, user.id);

    // 4. Return response
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("[API Route] Error:", error);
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
    console.error("[Webhook] Error:", error);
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

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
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

// Fire-and-forget — never throws, never blocks response
logApiUsage({
  userId: user?.id,
  endpoint: "/api/your-route",
  method: "POST",
  statusCode: 200,
  responseTimeMs: Date.now() - startTime,
});
```

## Checklist

- [ ] Route file created in `app/api/`
- [ ] Zod validation for request body
- [ ] Auth check (if not public)
- [ ] Rate limiting (if public)
- [ ] Error handling with proper status codes
- [ ] API usage logging (if external/monitored)
- [ ] Impersonation-aware: `getEffectiveUserId(user.id)` for data-fetching routes to ensure correct data isolation
- [ ] JSDoc documentation
- [ ] Tested locally
