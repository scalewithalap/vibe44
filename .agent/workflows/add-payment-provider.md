---
description: How to add a new payment provider to the Universal Adapter
---

# Add Payment Provider Workflow

## Overview

The payment system uses the **Strategy Pattern**. All providers (Stripe, Polar, Lemon Squeezy, Dodo, Creem) implement the `PaymentProvider` interface defined in `lib/payments/types.ts`.

## 1. Create Provider File

Location: `lib/payments/providers/[provider-name].ts`

## 2. Implement the Interface

```typescript
import type { PaymentProvider, CheckoutParams, CheckoutResult } from "../types";

export class NewProvider implements PaymentProvider {
  readonly name = "new-provider";

  async createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult> {
    // Implementation
  }

  async createBillingPortalSession(customerId: string, returnUrl: string) {
    // Implementation
  }

  async handleWebhook(
    payload: string | Buffer,
    headers: string | Record<string, string>,
  ) {
    // Extract signature from headers (string or Record)
    // Verify signature, check idempotency, process event
  }

  async getSubscription(subscriptionId: string) {
    // Implementation
  }

  async cancelSubscription(subscriptionId: string, immediate?: boolean) {
    // Implementation
  }

  async getOrCreateCustomer(userId: string, email: string) {
    // Implementation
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
```

## 5. Create Webhook Route

Location: `app/api/webhooks/[provider-name]/route.ts`

Template:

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

> **Important:** In your `handleWebhook()` implementation:
>
> - Use `mapProductNameToTier()` from `lib/payments/utils.ts` to resolve product names to tier IDs
> - Pass `quantity` to `syncSubscription()` when seat-count data is available in the webhook payload
> - Use **entity-ID-only** idempotency keys (e.g., `entity.id`) — do NOT prefix with event type
> - Call `createInvoice()` with `providerInvoiceId` to link invoices back to the provider's transaction
> - Use `isWebhookEventProcessed()` and `logWebhookEventStart()` from `lib/payments/db-sync.ts` for idempotency
> - Call `logWebhookEventComplete()` on both success and failure paths
> - Guard `syncSubscriptionToDb` with `if (userId)` check to prevent orphaned records
> - Persist customer IDs in database (`saveCustomerId`) to reduce redundant API lookups
> - Use `crypto.timingSafeEqual` for HMAC signature comparison (not `===`)
> - Use `captureError()` from `@sentry/nextjs` for error capture — never raw `console.error`
> - Support `immediate` parameter in `cancelSubscription()` for instant cancellation

## 6. Add Price ID Environment Variables

Add product/price IDs to `.env.example`:

```
NEW_PROVIDER_STARTER_MONTHLY_PRICE_ID=
NEW_PROVIDER_STARTER_YEARLY_PRICE_ID=
NEW_PROVIDER_PRO_MONTHLY_PRICE_ID=
NEW_PROVIDER_PRO_YEARLY_PRICE_ID=
```

## 7. Update Documentation

- Add provider to `docs/BACKEND_SETUP.md`
- Add webhook URL to deployment guides

## 8. Add Analytics Tracking

Track payment events using the pre-built analytics functions:

```typescript
import { trackCheckout, trackPurchase } from "@/lib/analytics";

// When user initiates checkout
trackCheckout({ product_id: "prod_123", price: "29", plan: "pro" });

// After successful webhook confirms purchase
trackPurchase({ product_id: "prod_123", price: "29", order_id: "ord_456" });
```

## 9. Testing

1. Set `PAYMENT_PROVIDER=new-provider` in `.env.local`
2. Test checkout flow
3. Test webhook handling with provider's test mode
4. Verify analytics events fire correctly

## Checklist

- [ ] Provider class implements `PaymentProvider` interface
- [ ] Registered in factory (`lib/payments/index.ts`)
- [ ] Environment variables added to `.env.example`
- [ ] Webhook route created with signature verification
- [ ] `handleWebhook()` accepts `string | Record<string, string>` for headers
- [ ] Entity-ID-only idempotency keys (via `isWebhookEventProcessed` + `logWebhookEventStart`)
- [ ] `createInvoice()` called with `providerInvoiceId` for all one-time and subscription payments
- [ ] Price ID env vars configured
- [ ] Uses `mapProductNameToTier()` from `lib/payments/utils.ts` for tier resolution
- [ ] Passes `quantity` to `syncSubscription()` for seat-based billing
- [ ] Uses `log.debug()` / `log.warn()` from `lib/system/logger.ts` — **never** raw `console.log` / `console.warn`
- [ ] Uses `captureError()` from `@sentry/nextjs` for all error capture — **never** raw `console.error`
- [ ] Webhook HMAC uses `crypto.timingSafeEqual` (not string `===` comparison)
- [ ] `syncSubscriptionToDb` guarded with `if (userId)` to prevent orphaned DB records
- [ ] Customer IDs persisted in DB via `saveCustomerId` to reduce API lookups
- [ ] `logWebhookEventComplete()` called on both success and failure paths
- [ ] `cancelSubscription()` supports `immediate` parameter
- [ ] `resolveProductIdToTier()` fallback returns `"free"` (not `"unknown"`)
- [ ] `isOrganizationsEnabled()` wrapper used (not direct `config.features.organizations` access)
- [ ] Analytics tracking for checkout/purchase events
- [ ] Documentation updated in `docs/BACKEND_SETUP.md`
- [ ] Webhook URL documented in deployment guides

> 📖 **Reference Docs:** [PAYMENT_ARCHITECTURE_AUDIT.md](../../docs/PAYMENT_ARCHITECTURE_AUDIT.md) · [BACKEND_SETUP.md](../../docs/BACKEND_SETUP.md)
