# Vibe44_Codebase_Audit_Report

## 1. Executive Summary

Graphify mapped the codebase at 1,745 nodes, 2,895 edges, and 387 communities. The highest-connectivity nodes are `t()` with 166 links, `captureError()` with 154, API handlers (`GET()` 106, `POST()` 99), `createClient()` 81, `getUser()` 75, and `getEffectiveUserId()` 60. This matches a codebase whose core risk is concentrated in three communities: admin/user action surfaces, API/webhook/provider routes, and authenticated dashboard/server action flows. OWASP category framing follows the official [OWASP Top 10:2025](https://owasp.org/Top10/2025/) list.

The baseline docs requested at the repository root do not exist (`ARCHITECTURE.md`, `SECURITY_AUDIT.md`). I used the confirmed files at `docs/architecture/ARCHITECTURE.md` and `docs/security/SECURITY_AUDIT.md`. Those docs claim zero security findings, full CSRF coverage for mutating requests, correct webhook idempotency, and complete RLS. The code does not fully match those claims.

Positive controls found:

- `supabase/schema.sql` enables RLS across the main application tables and generally uses `(select auth.uid())` or `(SELECT auth.uid())` subqueries.
- `webhook_logs` has a provider/event unique index in `lib/db/schema/webhooks.ts`.
- Payment routes delegate through the Universal Payment Adapter via `lib/payments/webhook-handler.ts`.
- `revalidateTag()` calls found in application code use the required `"max"` argument.
- `components/providers/motion-provider.tsx` uses `LazyMotion` and `domAnimation`; no direct `framer-motion` imports were found.

Confirmed drift:

- Payment webhook idempotency is not keyed to provider delivery IDs for Polar and Lemon Squeezy.
- Mutating authenticated API routes are excluded from CSRF by broad prefix exemptions.
- Support conversation routes query tables that are not in the active schema.
- Multiple server actions violate the documented Auth -> Validate -> Execute -> Return sequence.
- Explicit `any` remains in production TypeScript surfaces.
- Frontend components contain dark-mode, touch-target, and `next/image` standard violations.

## 2. Critical Vulnerabilities (P0)

### P0-1: Payment webhook idempotency collapses distinct billing lifecycle events

**OWASP 2025 mapping:** A06:2025 Insecure Design, A08:2025 Software or Data Integrity Failures, A09:2025 Security Logging & Alerting Failures.

**Evidence:**

- `lib/payments/providers/polar.ts:270` states that `order.created`, `order.paid`, and `order.updated` for the same order are intentionally deduplicated.
- `lib/payments/providers/polar.ts:273` sets `eventId` from `eventData.id`, not from a unique webhook delivery ID.
- `lib/payments/providers/polar.ts:296-318` handles `checkout.created`, `checkout.updated`, `order.created`, and subscription events, but no explicit `order.paid` switch case exists even though `lib/payments/providers/polar.ts:833` maps `order.paid` to `invoice.paid`.
- `lib/payments/providers/lemon-squeezy.ts:359` sets `eventId` from `event.data.id`, and the comment at `lib/payments/providers/lemon-squeezy.ts:356-358` confirms all events for the same entity are deduplicated.
- `lib/payments/providers/lemon-squeezy.ts:387-405` handles distinct subscription lifecycle events, but the idempotency key can collapse `subscription_created`, `subscription_updated`, and `subscription_cancelled` for the same subscription.
- `lib/payments/db-sync.ts:631-667` skips any prior successful provider/event pair, and `lib/db/schema/webhooks.ts:56-60` enforces uniqueness on `(provider, eventId)`.

**Impact:** A successful early event can cause later paid, updated, cancelled, or expired events for the same entity to be skipped. This can prevent fulfillment, cancellation, subscription downgrade, or billing-state correction. This directly compromises billing logic.

### P0-2: Authenticated mutating API routes are blanket CSRF-exempt

**OWASP 2025 mapping:** A01:2025 Broken Access Control, A06:2025 Insecure Design.

**Evidence:**

- `proxy.ts:200-214` exempts every route under `/api/support/` and the whole `/api/upload` endpoint from double-submit CSRF validation.
- `app/api/support/conversations/route.ts:123-176` creates conversations with `POST`.
- `app/api/support/conversations/[id]/route.ts:135-193` mutates conversations with `PATCH`.
- `app/api/support/conversations/[id]/route.ts:202-240` deletes conversations with `DELETE`.
- `app/api/upload/route.ts:46-242` signs direct upload URLs for authenticated users.
- `lib/storage/upload.ts:53` and `lib/storage/upload.ts:107` already support passing a CSRF-aware fetch function, so the `/api/upload` exemption is not required for protected clients.

**Impact:** Authenticated state-changing endpoints bypass the platform's documented CSRF standard. SameSite cookies reduce common cross-site form attacks, but the code explicitly claims a double-submit token model for all mutating API requests and then excludes protected mutation routes by prefix.

## 3. Architectural Drift (P1)

### P1-1: Support conversation routes use stale table names

**Evidence:**

- `app/api/support/conversations/route.ts:57`, `app/api/support/conversations/route.ts:65`, and `app/api/support/conversations/route.ts:153` query `support_conversations` and `support_messages`.
- `app/api/support/conversations/[id]/route.ts:60`, `app/api/support/conversations/[id]/route.ts:69`, `app/api/support/conversations/[id]/route.ts:166`, and `app/api/support/conversations/[id]/route.ts:220` do the same.
- The active schema defines `ai_conversations` and `ai_messages` in `supabase/schema.sql:551` and `supabase/schema.sql:612`.
- The Drizzle schema defines `aiConversations` and `aiMessages` in `lib/db/schema/support.ts:33` and `lib/db/schema/support.ts:81`.
- The active service layer is `lib/ai/conversations.ts`, with `createConversation()`, `getConversation()`, `getConversationHistory()`, and `updateConversationStatus()`.

**Impact:** These routes are either broken at runtime or split support data across a nonexistent legacy model. This violates the "preserve existing systems" rule and bypasses the established Drizzle/service layer.

### P1-2: Server Actions do not consistently follow Auth -> Validate -> Execute -> Return or canonical `ActionResult`

**Evidence:**

- `app/actions/projects.ts:56-64`, `app/actions/projects.ts:170-180`, and `app/actions/projects.ts:262-270` validate before auth.
- `app/actions/api-keys.ts:59-63`, `app/actions/api-keys.ts:161-163`, and `app/actions/api-keys.ts:238-242` validate before auth.
- `app/actions/billing.ts:72-79`, `app/actions/billing.ts:236-240`, `app/actions/billing.ts:307-315`, and `app/actions/billing.ts:837-844` validate or gate before auth.
- `app/actions/user.ts:213-220` validates delete-account confirmation before auth.
- `app/actions/passkeys.ts:52` defines a local `ActionResult`.
- `lib/affiliate/internal.ts:34` defines another local `ActionResult`.
- The canonical type exists at `lib/types/action-result.ts:20`.

**Impact:** Unauthenticated callers can distinguish validation behavior before authentication. Return-type shape also drifts across actions, reducing API-boundary safety.

### P1-3: Internal error details are returned to clients

**Evidence:**

- `lib/payments/webhook-handler.ts:81` returns `{ error: result.error }` to webhook callers.
- Providers return raw `error.message` from webhook failures: `lib/payments/providers/stripe.ts:362`, `lib/payments/providers/polar.ts:357`, `lib/payments/providers/lemon-squeezy.ts:451`, `lib/payments/providers/dodo.ts:375`, and `lib/payments/providers/creem.ts:448`.
- `app/api/support/chat/route.ts:763` returns `AI model configuration error: ${error.message}`.
- `app/api/health/route.ts:68` and `app/api/health/route.ts:113` return dependency exception messages from a public health route.

**Impact:** Provider configuration, model names, network failures, and dependency errors can leak to clients or external webhook senders.

### P1-4: SSRF guard exists but is not used

**Evidence:**

- `lib/security/ssrf.ts:90` defines `isAllowedUrl()`.
- `lib/security/ssrf.ts:142` defines `sanitizeUrl()`.
- The only application matches for `sanitizeUrl()` and `isAllowedUrl()` are the utility itself and examples.
- `lib/voice/providers/murf.ts:194` fetches `data.audioFile` returned by the external Murf API without `sanitizeUrl()`.

**Impact:** The direct source is a provider response, not a raw browser field, but server-side fetching of external URLs without the existing SSRF allow/deny utility is still architectural drift and becomes exploitable if the provider response or transport is compromised.

### P1-5: Frontend design-system drift in dark mode and touch targets

**Evidence:**

- `app/(protected)/onboarding/page.tsx:245` uses `bg-[#FAFAFA]` and `text-slate-900` without a dark-mode counterpart.
- `app/(protected)/onboarding/page.tsx:298`, `326`, `335`, `398`, `401`, `427`, `430`, `504`, and `507` use raw white/gray/slate surfaces without semantic tokens or `dark:` overrides.
- `components/marketing/contact/contact-form.tsx:142`, `162`, `186`, `207`, `228`, and `249` use `bg-white/50` inputs without dark overrides.
- `components/ui/button.tsx:58-65` defines default and icon controls below 44px (`h-9`, `h-8`, `size-9`, `size-8`, `size-6`).
- Concrete sub-44px uses include `components/support/public/chat-widget.tsx:90`, `111`, `145`, `components/super-admin/waitlist/waitlist-table.tsx:264`, `280`, `293`, `302`, and `components/dashboard/projects/projects-client.tsx:383`.

**Impact:** This violates the frontend skill's dark-mode, semantic-token, and touch-target standards. The issue is broad because `Button` is a shared primitive.

### P1-6: `next/image` sizing standard is not consistently applied

**Evidence:**

- `components/auth/forms/mfa-challenge-form.tsx:139-154` renders fixed logo images without `style={{ width: "auto", height: "auto" }}`.
- `components/auth/forms/reset-password-form.tsx:251-266` renders fixed logo images without the same style.
- `app/(protected)/onboarding/page.tsx:248-254` renders a fixed logo without the style.

**Impact:** This violates the platform image-sizing rule and can trigger layout warnings or inconsistent aspect-ratio behavior.

### P1-7: i18n parity and user-facing string drift

**Evidence:**

- The actual locale root is `locales/`, not `messages/`.
- `app/api/upload/route.ts:51`, `63`, `77-79`, `94`, `120`, `149`, `169`, `188`, `193`, `201`, `218`, and `238` return hardcoded user-facing errors.
- Additional hardcoded action/API examples include `app/actions/waitlist.ts:97`, `182`, `246`, `279`, `303`, `355`, and `395`; `app/actions/admin/legal.ts:127`, `169`, `200`, `237`; `app/api/billing/checkout/route.ts:100`, `108`, `185`, `198`; and `app/api/admin/knowledge-base/route.ts:101`, `116`, `190`, `203`, `261`, `270`, `389`, `401`.

**Impact:** Locale parity across `en`, `es`, and `fr` cannot be guaranteed for these paths, and API clients receive untranslated copy.

## 4. Performance & DX (P2)

### P2-1: Explicit `any` remains in production code

**Evidence:**

- `app/error.tsx:35-36` and `app/(protected)/error.tsx:35-36` use `(window as any).datafast`.
- `lib/billing/usage.ts:81` uses `createClient<any>`.
- `components/support/public/chat-messages.tsx:194` types a markdown renderer as `any`.
- `app/api/analytics/sales/route.ts:92` types `t` as `any`.
- `components/marketing/system/system-status.tsx:365` types `t` as `any`.
- `components/dashboard/billing/billing-page.tsx:188`, `508`, and `705` cast translation keys `as any`.
- `components/dashboard/projects/projects-client.tsx:523` types a status value as `any`.
- `components/marketing/landing/problems-section.tsx:220` types `icon` as `any`.
- `app/(marketing)/blog/[slug]/page.tsx:93` and `107` use `any` for MDX/AST rendering.

**Impact:** The repository is not zero-`any` at UI, API, and billing boundaries.

### P2-2: Recharts responsive containers use nonzero SSR dimensions

**Evidence:**

- `components/ui/chart.tsx:92` sets `minWidth={100}` and `minHeight={150}`.
- `components/dashboard/charts/activity-chart.tsx:107` sets `minWidth={100}` and `minHeight={200}`.
- `components/dashboard/charts/overview-chart.tsx:151` sets `minWidth={100}` and `minHeight={300}`.
- `app/(protected)/super-admin/analytics/page.tsx:224` and `266` use the preferred `minWidth={0}` and `minHeight={0}` pattern.

**Impact:** Dashboard charts are inconsistent with the safer existing analytics pattern and can contribute to hydration/layout shifts.

### P2-3: Production logging standard is inconsistently applied

**Evidence:**

- The codebase has `lib/system/logger.ts`, but `console.error` is still used in actions and routes, including `app/actions/api-keys.ts:144`, `221`, `309`, `357`, `393`; `app/actions/affiliate.ts:189`, `237`, `309`, `356`, `503`, `546`; and multiple admin routes.

**Impact:** Logging format, filtering, and privacy controls are inconsistent across high-churn operational paths.

### P2-4: Database documentation drift for `deduct_credits`

**Evidence:**

- `docs/architecture/DATABASE.md:224-227` says `deduct_credits(UUID, INTEGER)` should revoke authenticated execution and grant only `service_role`.
- `supabase/schema.sql:1399` defines `deduct_credits(p_user_id uuid, p_amount int, p_action text)`.
- `supabase/schema.sql:1427-1433` enforces caller ownership or service role.
- `supabase/schema.sql:1531` grants execution to `authenticated`.

**Impact:** The implementation includes an ownership guard, so this is not a confirmed privilege escalation. The architecture doc is stale and will cause future agents to make unsafe or incompatible changes.

## 5. Actionable Remediation Plan

### 1. Fix webhook idempotency keys before touching provider fulfillment logic

Patch `lib/payments/providers/polar.ts` to key idempotency from the provider delivery header when present and to process `order.paid` explicitly:

```ts
const eventType = event.type;
const eventData = event.data as Record<string, unknown>;
const deliveryId =
  headersObj["webhook-id"] ??
  headersObj["polar-webhook-id"] ??
  headersObj["x-polar-webhook-id"];
const entityId = (eventData.id as string | undefined) ?? "";
const eventId = deliveryId ?? `${eventType}:${entityId}`;

case "order.paid":
  result = await this.handleCheckoutCreated(eventData);
  break;
```

Patch `lib/payments/providers/lemon-squeezy.ts` to stop using entity ID alone:

```ts
const headersObj = typeof headers === "string" ? {} : headers;
const deliveryId = headersObj["webhook-id"] ?? headersObj["x-event-id"];
const eventId =
  deliveryId ??
  [
    event.meta.event_name,
    event.data.type,
    event.data.id,
    String(
      event.data.attributes.updated_at ??
        event.data.attributes.created_at ??
        "",
    ),
  ].join(":");
```

Keep `isWebhookEventProcessed()`, `logWebhookEventStart()`, `logWebhookEventComplete()`, and `webhook_logs`; do not introduce a parallel idempotency store.

### 2. Narrow CSRF exemptions instead of disabling the middleware

Patch `proxy.ts` so protected support conversation routes and `/api/upload` are no longer exempt:

```ts
const CSRF_EXEMPT_PREFIXES = [
  "/api/webhooks/",
  "/api/auth/",
  "/api/health",
  "/api/qstash",
  "/api/waitlist",
  "/api/affiliate/track",
];

const CSRF_EXEMPT_EXACT = [
  "/api/billing/guest-checkout",
  "/api/billing/product-checkout",
  "/api/support/chat",
  "/api/support/voice",
  "/api/support/voice/stt",
  "/api/support/transcribe",
];
```

Then verify all protected callers use `csrfFetch`. `lib/storage/upload.ts` already accepts a custom fetch function; do not create a new upload client.

### 3. Replace stale support conversation table access with the existing AI conversation model

Patch `app/api/support/conversations/route.ts` to use the existing service and Drizzle schema:

```ts
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { aiConversations, aiMessages } from "@/lib/db/schema";
import { createConversation } from "@/lib/ai/conversations";
import { isAiChatEnabled } from "@/lib/config/app";

if (!isAiChatEnabled()) {
  return NextResponse.json({ error: tServerErrors("notFound") }, { status: 404 });
}

const conversationId = await createConversation(
  user.id,
  parsed.data.title || tSupport("newConversationDefaultTitle"),
);

return NextResponse.json(
  { conversation: { id: conversationId } },
  { status: 201 },
);
```

Patch list/detail/update/delete paths to query `aiConversations` and `aiMessages`, preserving the `.where(eq(aiConversations.userId, user.id))` ownership filter. Do not recreate `support_conversations`.

### 4. Stop returning raw provider and dependency errors

Patch `lib/payments/webhook-handler.ts`:

```ts
if (!result.success) {
  captureError(
    new Error(result.error || "Webhook processing failed"),
    `${config.label}Webhook`,
  );
  return NextResponse.json(
    { error: "Webhook processing failed" },
    { status: 400 },
  );
}
```

Patch `app/api/support/chat/route.ts` by logging/capturing the original error but returning a translation key response:

```ts
if (error instanceof Error && error.message.toLowerCase().includes("model")) {
  captureError(error, "support_chat_model_configuration");
  return NextResponse.json(
    { error: tSupport("serverActions.processMessageError") },
    { status: 503 },
  );
}
```

Patch `app/api/health/route.ts` to expose status classes only:

```ts
return {
  status: "unhealthy",
  latencyMs: Date.now() - start,
  message: "Database unreachable",
};
```

### 5. Route external provider URLs through the existing SSRF utility

Patch `lib/voice/providers/murf.ts`:

```ts
import { sanitizeUrl } from "@/lib/security/ssrf";

const safeAudioUrl = sanitizeUrl(data.audioFile);
if (!safeAudioUrl) {
  captureError(new Error("[Murf] Unsafe audioFile URL"), "murf_audio_url_blocked");
  throw new Error("[Murf] TTS generation failed");
}

const audioResponse = await fetch(safeAudioUrl);
```

This uses the existing `lib/security/ssrf.ts` utility and preserves the current voice provider adapter boundary.
