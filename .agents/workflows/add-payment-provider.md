---
name: add-payment-provider
description: Add a new payment provider to the Universal Payment Adapter — implement PaymentProvider interface, webhook handler, DB sync, and factory registration. Use when integrating Paddle, Razorpay, or any new billing provider.
argument-hint: "[provider-name]"
---

# Add Payment Provider

> 📖 **Reference:** [docs/architecture/PAYMENTS.md](../../docs/architecture/PAYMENTS.md) · `.agents/skills/backend/SKILL.md`

Strategy pattern — all providers implement `PaymentProvider` from `lib/payments/types.ts`.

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
  const signature = request.headers.get("x-signature-header") || "";

  const result = await provider.handleWebhook(payload, signature);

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
> - Pass `quantity` to `syncSubscription()` for seat-count data
> - Use **entity-ID-only** idempotency keys (`entity.id`, NOT `${eventType}_${entity.id}`)
> - Call `createInvoice()` with `providerInvoiceId`
> - Rely on `webhook_logs_provider_event_id_unique` constraint for DB-level idempotency (catch duplicate insert errors to skip)
> - Guard `syncSubscriptionToDb` with `if (userId)` — prevents orphaned records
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
- [ ] Entity-ID-only idempotency keys
- [ ] `createInvoice()` called with `providerInvoiceId`
- [ ] Uses `mapProductNameToTier()` for tier resolution
- [ ] Digital product purchases explicitly pass `tierGranted: null` to preserve active subscription tiers
- [ ] Passes `quantity` to `syncSubscription()` for seat-based billing
- [ ] Uses `log.debug()` / `log.warn()` — NEVER raw `console.log`
- [ ] Uses `captureError()` — NEVER raw `console.error`
- [ ] HMAC uses `crypto.timingSafeEqual`
- [ ] `syncSubscriptionToDb` guarded with `if (userId)`
- [ ] Customer IDs persisted via `saveCustomerId`
- [ ] `logWebhookEventComplete()` on both success and failure paths
- [ ] `cancelSubscription()` supports `immediate` parameter
- [ ] `resolveProductIdToTier()` fallback returns `TIER_IDS.FREE`
- [ ] `isOrganizationsEnabled()` wrapper used for seat sync
- [ ] Analytics tracking for checkout/purchase events
- [ ] Customer portal handles return URLs properly (e.g., passing `?portal_return=1` back to `/billing` to trigger `syncBillingFromProvider()` reconciliation)
- [ ] Documentation updated
