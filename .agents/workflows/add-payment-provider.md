---
name: add-payment-provider
description: Use when adding or changing a payment provider, checkout behavior, billing portal integration, webhook handler, or payment adapter.
argument-hint: "[provider-name]"
---

# Add Payment Provider

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 850+ test definitions across 75+ unit test files.

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

> 📖 **Reference:** [docs/architecture/PAYMENTS.md](../../docs/architecture/PAYMENTS.md) · `.agents/skills/backend/SKILL.md`

Strategy pattern — all providers implement `PaymentProvider` from `lib/payments/types.ts`.

Provider redirects are trust boundaries. Checkout success/cancel URLs and
billing portal return URLs must be built by application code with
`buildSameOriginUrl()` and approved same-origin paths; provider adapters should
never receive arbitrary external URLs from request bodies.

## 1. Create Provider File

Location: `lib/payments/providers/[provider-name].ts`

## 2. Implement the Interface

```typescript
import type { PaymentProvider, CheckoutParams, CheckoutResult } from "../types";

export class NewProvider implements PaymentProvider {
  readonly name = "new-provider";

  async createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult> {
    /* ... */
  }
  async createBillingPortalSession(customerId: string, returnUrl: string) {
    /* ... */
  }
  async handleWebhook(
    payload: string | Buffer,
    headers: string | Record<string, string>,
  ) {
    /* ... */
  }
  async getSubscription(subscriptionId: string) {
    /* ... */
  }
  async cancelSubscription(subscriptionId: string, immediate?: boolean) {
    /* ... */
  }
  async getOrCreateCustomer(userId: string, email: string) {
    /* ... */
  }
}
```

## 3. Register in Factory

Edit `lib/payments/index.ts`:

```typescript
case "new-provider":
  const { NewProvider } = await import("./providers/new-provider");
  return new NewProvider();
```

## 4. Add Environment Variables

Add to `.env.example`:

```
NEW_PROVIDER_API_KEY=
NEW_PROVIDER_WEBHOOK_SECRET=
NEW_PROVIDER_[TIER_ID]_MONTHLY_PRICE_ID=
NEW_PROVIDER_[TIER_ID]_YEARLY_PRICE_ID=
```

## 5. Create Webhook Route

Location: `app/api/webhooks/[provider-name]/route.ts`

```typescript
import { getPaymentProvider } from "@/lib/payments";

export async function POST(request: Request) {
  const provider = await getPaymentProvider();
  const payload = await request.text();
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key] = value;
  });

  const result = await provider.handleWebhook(payload, headers);

  if (!result.success) {
    return new Response("Webhook error", { status: 400 });
  }
  return new Response("OK", { status: 200 });
}
```

> [!IMPORTANT]
> **Webhook Implementation Rules:**
>
> - Use `mapProductNameToTier()` from `lib/payments/utils.ts` mapping to `TIER_IDS`
> - Preserve the paid fallback contract: product-name-only paid events map aliases (`premium`, `lifetime`, `agency`, `enterprise`) to the highest paid tier and unknown paid names to the lowest paid tier
> - Treat the `[mapProductNameToTier]` warning as an integration hygiene signal; prefer metadata `tierId` or configured provider IDs whenever the provider supports them
> - Pass `quantity` to `syncSubscription()` for seat-count data
> - Use durable provider event IDs for `webhook_logs`; reject missing required event IDs instead of generating timestamp fallbacks
> - Call `createInvoice()` with `providerInvoiceId`
> - Call `logWebhookEventStart()` before DB mutations; return success when it returns `null`
> - Rely on `webhook_logs_provider_event_id_unique` with `onConflictDoUpdate()` for DB-level idempotency and retries
> - Preserve retry states: `success` rows skip, active `processing` rows under 5 minutes skip, `failed` and stale `processing` retry with `attempts + 1`
> - Preserve provider-resource idempotency: `syncSubscriptionToDb()` upserts by `(provider, provider_subscription_id)` and `savePurchase()` returns existing purchases for duplicate `(provider, provider_payment_id)`
> - Guard `syncSubscriptionToDb` with `if (userId)` — prevents orphaned records
> - Guest checkouts MUST use O(1) indexed database queries against the `profiles` table to resolve identities by email. Never use O(N) unpaginated Supabase Admin API calls.
> - Public checkout routes create provider sessions only; subscription provisioning happens after verified webhook confirmation, while one-time digital products use email/token fulfillment.
> - Use `crypto.timingSafeEqual` for HMAC — NEVER string `===`
> - Use `captureError()` from `@sentry/nextjs` — NEVER raw `console.error`
> - Use `log.debug()` / `log.warn()` — NEVER raw `console.log`

## 6. Analytics Tracking

```typescript
import { trackCheckout, trackPurchase } from "@/lib/analytics";
trackCheckout({ product_id: "prod_123", price: "29", plan: "pro" });
trackPurchase({ product_id: "prod_123", price: "29", order_id: "ord_456" });
```

## 7. Testing

1. Set `PAYMENT_PROVIDER=new-provider` in `.env.local`
2. Test checkout flow
3. Test webhook handling with provider's test mode
4. Verify analytics events fire

## Checklist

- [ ] Provider class implements `PaymentProvider` interface
- [ ] Registered in factory (`lib/payments/index.ts`)
- [ ] Environment variables added to `.env.example`
- [ ] Webhook route created with signature verification
- [ ] `handleWebhook()` accepts `string | Record<string, string>` for headers
- [ ] Durable provider event IDs; missing required IDs are rejected
- [ ] `logWebhookEventStart()` claims the row before subscription, purchase, or invoice mutation
- [ ] Duplicate `success` rows and active `processing` rows return success without reprocessing
- [ ] Failed and stale-processing webhook rows retry and increment attempts
- [ ] Duplicate provider subscription/payment IDs do not create duplicate billing rows
- [ ] `createInvoice()` called with `providerInvoiceId`
- [ ] Uses `mapProductNameToTier()` for tier resolution
- [ ] Product-name-only tier resolution never under-grants completed paid purchases to the default/free tier
- [ ] Digital product purchases explicitly pass `tierGranted: null` to preserve active subscription tiers
- [ ] Passes `quantity` to `syncSubscription()` for seat-based billing
- [ ] Uses `log.debug()` / `log.warn()` — NEVER raw `console.log`
- [ ] Uses `captureError()` — NEVER raw `console.error`
- [ ] HMAC uses `crypto.timingSafeEqual`
- [ ] `syncSubscriptionToDb` guarded with `if (userId)`
- [ ] Customer IDs persisted via `saveCustomerId`
- [ ] `logWebhookEventComplete()` runs on both success and failure paths
- [ ] `cancelSubscription()` supports `immediate` parameter
- [ ] Account deletion path cancels every active-like stored provider subscription and fails closed if any immediate provider cancellation fails
- [ ] `resolveProductIdToTier()` fallback returns `getDefaultTierId()` or `TIER_IDS.TIER_ONE`
- [ ] `isOrganizationsEnabled()` wrapper used for seat sync
- [ ] Checkout and portal return URLs are same-origin and allowlisted before provider calls
- [ ] Analytics tracking for checkout/purchase events
- [ ] Customer portal handles return URLs properly (e.g., passing `?portal_return=1` back to `/billing` to trigger `syncBillingFromProvider()` reconciliation)
- [ ] Documentation updated
