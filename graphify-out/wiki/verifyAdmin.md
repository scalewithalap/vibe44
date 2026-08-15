# verifyAdmin

> 50 nodes · cohesion 0.10

## Key Concepts

- **getDefaultTierId()** (85 connections) — `lib/config/pricing.ts`
- **actions/billing.ts** (60 connections) — `app/actions/billing.ts`
- **checkout/route.ts** (36 connections) — `app/api/billing/checkout/route.ts`
- **routers/billing.ts** (33 connections) — `lib/rpc/routers/billing.ts`
- **product-checkout/route.ts** (32 connections) — `app/api/billing/product-checkout/route.ts`
- **getPaymentProvider()** (23 connections) — `lib/payments/index.ts`
- **guest-checkout/route.ts** (21 connections) — `app/api/billing/guest-checkout/route.ts`
- **buildSameOriginUrl()** (16 connections) — `lib/security/redirects.ts`
- **getPaymentProviderType()** (15 connections) — `lib/payments/index.ts`
- **POST()** (14 connections) — `app/api/billing/checkout/route.ts`
- **POST()** (13 connections) — `app/api/billing/product-checkout/route.ts`
- **getBillingData()** (12 connections) — `app/actions/billing.ts`
- **getPriceId()** (12 connections) — `lib/config/pricing.ts`
- **createCheckout()** (11 connections) — `app/actions/billing.ts`
- **BillingContent()** (11 connections) — `components/dashboard/billing/billing-page.tsx`
- **POST()** (10 connections) — `app/api/billing/guest-checkout/route.ts`
- **syncBillingFromProvider()** (9 connections) — `app/actions/billing.ts`
- **updateSeats()** (9 connections) — `app/actions/billing.ts`
- **BillingInterval** (9 connections) — `lib/config/pricing.ts`
- **isDefaultTier()** (9 connections) — `lib/config/pricing.ts`
- **redirects.ts** (9 connections) — `lib/security/redirects.ts`
- **cancelSubscription()** (8 connections) — `app/actions/billing.ts`
- **openBillingPortal()** (8 connections) — `app/actions/billing.ts`
- **createCheckout** (6 connections) — `lib/rpc/routers/billing.ts`
- **isSeatsEnabled()** (4 connections) — `lib/config/app.ts`
- *... and 25 more nodes in this community*

## Relationships

- [captureError](captureError.md) (64 shared connections)
- [app.ts](app.ts.md) (47 shared connections)
- [lib/config.ts](lib-config.ts.md) (29 shared connections)
- [getEffectiveUserId](getEffectiveUserId.md) (20 shared connections)
- [ratelimit/index.ts](ratelimit-index.ts.md) (19 shared connections)
- [post-editor.tsx](post-editor.tsx.md) (9 shared connections)
- [ticket-list.tsx](ticket-list.tsx.md) (9 shared connections)
- [sidebar.tsx](sidebar.tsx.md) (9 shared connections)
- [pricing/page.tsx](pricing-page.tsx.md) (8 shared connections)
- [💬 AI Chat](💬_AI_Chat.md) (8 shared connections)
- [getDefaultTierId](getDefaultTierId.md) (7 shared connections)
- [schema.ts](schema.ts.md) (6 shared connections)

## Source Files

- `app/actions/billing.ts`
- `app/api/billing/checkout/route.ts`
- `app/api/billing/guest-checkout/route.ts`
- `app/api/billing/product-checkout/route.ts`
- `components/dashboard/billing/billing-page.tsx`
- `lib/config/app.ts`
- `lib/config/pricing.ts`
- `lib/config/products.ts`
- `lib/payments/index.ts`
- `lib/rpc/routers/billing.ts`
- `lib/security/redirects.ts`
- `tests/unit/security/redirects.test.ts`

## Audit Trail

- EXTRACTED: 392 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*