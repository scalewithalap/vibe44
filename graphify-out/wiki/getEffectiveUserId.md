# getEffectiveUserId

> 73 nodes · cohesion 0.08

## Key Concepts

- **db-sync.ts** (70 connections) — `lib/payments/db-sync.ts`
- **creem.ts** (45 connections) — `lib/payments/providers/creem.ts`
- **dodo.ts** (45 connections) — `lib/payments/providers/dodo.ts`
- **lemon-squeezy.ts** (42 connections) — `lib/payments/providers/lemon-squeezy.ts`
- **payments/index.ts** (41 connections) — `lib/payments/index.ts`
- **polar.ts** (41 connections) — `lib/payments/providers/polar.ts`
- **stripe.ts** (41 connections) — `lib/payments/providers/stripe.ts`
- **usage.ts** (36 connections) — `lib/billing/usage.ts`
- **payments/types.ts** (25 connections) — `lib/payments/types.ts`
- **savePurchase()** (17 connections) — `lib/payments/db-sync.ts`
- **isValidTierId()** (14 connections) — `lib/config/pricing.ts`
- **convertAffiliateReferral()** (14 connections) — `lib/payments/db-sync.ts`
- **Subscription** (14 connections) — `lib/payments/types.ts`
- **SubscriptionStatus** (14 connections) — `lib/payments/types.ts`
- **mapPriceIdToTier()** (12 connections) — `lib/payments/db-sync.ts`
- **CheckoutParams** (12 connections) — `lib/payments/types.ts`
- **CheckoutResult** (12 connections) — `lib/payments/types.ts`
- **PaymentMethod** (12 connections) — `lib/payments/types.ts`
- **PortalResult** (12 connections) — `lib/payments/types.ts`
- **isWebhookEventProcessed()** (11 connections) — `lib/payments/db-sync.ts`
- **logWebhookEventComplete()** (11 connections) — `lib/payments/db-sync.ts`
- **logWebhookEventStart()** (11 connections) — `lib/payments/db-sync.ts`
- **SeatUpdate** (11 connections) — `lib/payments/types.ts`
- **payments/utils.ts** (11 connections) — `lib/payments/utils.ts`
- **PRICING_TIERS** (10 connections) — `lib/config/pricing.ts`
- *... and 48 more nodes in this community*

## Relationships

- [getDefaultTierId](getDefaultTierId.md) (78 shared connections)
- [app.ts](app.ts.md) (51 shared connections)
- [Steps](Steps.md) (31 shared connections)
- [app/layout.tsx](app-layout.tsx.md) (26 shared connections)
- [lib/config.ts](lib-config.ts.md) (20 shared connections)
- [verifyAdmin](verifyAdmin.md) (20 shared connections)
- [captureError](captureError.md) (15 shared connections)
- [pricing/page.tsx](pricing-page.tsx.md) (11 shared connections)
- [errors.ts](errors.ts.md) (11 shared connections)
- [webhook-handler.ts](webhook-handler.ts.md) (9 shared connections)
- [next.config.ts](next.config.ts.md) (7 shared connections)
- [state.ts](state.ts.md) (5 shared connections)

## Source Files

- `@polar-sh/sdk/webhooks`
- `lib/billing/usage.ts`
- `lib/config/pricing.ts`
- `lib/payments/db-sync.ts`
- `lib/payments/index.ts`
- `lib/payments/providers/creem.ts`
- `lib/payments/providers/dodo.ts`
- `lib/payments/providers/lemon-squeezy.ts`
- `lib/payments/providers/polar.ts`
- `lib/payments/providers/stripe.ts`
- `lib/payments/types.ts`
- `lib/payments/utils.ts`
- `tests/unit/payments/get-payment-provider-type.test.ts`
- `tests/unit/payments/lemon-squeezy-webhook.test.ts`
- `tests/unit/payments/payment-utils.test.ts`
- `tests/unit/payments/polar-webhook.test.ts`
- `tests/unit/payments/product-name-mapping.test.ts`
- `tests/unit/payments/stripe-webhook.test.ts`

## Audit Trail

- EXTRACTED: 519 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*