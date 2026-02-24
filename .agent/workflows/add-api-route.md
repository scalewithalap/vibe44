---
description: How to add a new API route to the application
---

# Add API Route Workflow

## When to Use API Routes vs Server Actions

| Use Case                    | Approach      |
| --------------------------- | ------------- |
| Form submissions            | Server Action |
| Data mutations from UI      | Server Action |
| Webhooks from third parties | API Route     |
| Public API endpoints        | API Route     |
| File uploads                | API Route     |
| Streaming responses         | API Route     |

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

// Input validation schema
const requestSchema = z.object({
  // Define expected request body
});

/**
 * Handle [METHOD] requests.
 */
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

## 3. For Webhook Routes

```typescript
export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const payload = await request.text();
    const signature = request.headers.get("x-signature-header") || "";

    // Verify signature
    const isValid = verifySignature(payload, signature);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // Process webhook
    const event = JSON.parse(payload);
    await handleWebhookEvent(event);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Webhook] Error:", error);
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}
```

## 4. For Streaming Routes

```typescript
export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Stream data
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

## 5. Add Rate Limiting (if public)

```typescript
import { rateLimit, applyCircuitBreaker } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  // Check circuit breaker
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (await applyCircuitBreaker(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  // Check rate limit
  const { success } = await rateLimit(ip);
  if (!success) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }

  // Continue with request...
}
```

## 6. Add API Usage Logging

For API routes that serve external consumers or need monitoring:

```typescript
import { logApiUsage } from "@/lib/analytics/api-usage";

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    // ... your route logic ...

    // Log successful request (non-blocking)
    logApiUsage({
      userId: user?.id,
      endpoint: "/api/your-route",
      method: "POST",
      statusCode: 200,
      responseTimeMs: Date.now() - startTime,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    logApiUsage({
      endpoint: "/api/your-route",
      method: "POST",
      statusCode: 500,
      responseTimeMs: Date.now() - startTime,
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });
    throw error;
  }
}
```

> 💡 `logApiUsage()` is fire-and-forget — it never throws, so it won't affect your route's response time or reliability.

## Checklist

- [ ] Route file created in `app/api/`
- [ ] Zod validation for request body
- [ ] Authentication check (if not public)
- [ ] Rate limiting (if public)
- [ ] Error handling with proper status codes
- [ ] API usage logging (if external/monitored)
- [ ] Impersonation-aware: `getEffectiveUserId(user.id)` for data-fetching routes
- [ ] JSDoc documentation
- [ ] Tested locally
