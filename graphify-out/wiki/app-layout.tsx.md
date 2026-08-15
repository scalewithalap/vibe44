# app/layout.tsx

> 20 nodes · cohesion 0.23

## Key Concepts

- **StripeProvider** (19 connections) — `lib/payments/providers/stripe.ts`
- **.grantOneTimePaymentAccess()** (13 connections) — `lib/payments/providers/stripe.ts`
- **.handleWebhook()** (13 connections) — `lib/payments/providers/stripe.ts`
- **getUserIdByCustomerId()** (12 connections) — `lib/payments/db-sync.ts`
- **getStripeClient()** (11 connections) — `lib/payments/providers/stripe.ts`
- **.handleCheckoutCompleted()** (9 connections) — `lib/payments/providers/stripe.ts`
- **.handleInvoiceFailed()** (8 connections) — `lib/payments/providers/stripe.ts`
- **.handleInvoicePaid()** (8 connections) — `lib/payments/providers/stripe.ts`
- **.handleSubscriptionUpdated()** (7 connections) — `lib/payments/providers/stripe.ts`
- **.createCheckoutSession()** (6 connections) — `lib/payments/providers/stripe.ts`
- **.handleSubscriptionDeleted()** (6 connections) — `lib/payments/providers/stripe.ts`
- **.getOrCreateCustomer()** (5 connections) — `lib/payments/providers/stripe.ts`
- **.getSubscription()** (5 connections) — `lib/payments/providers/stripe.ts`
- **.mapStripeStatus()** (5 connections) — `lib/payments/providers/stripe.ts`
- **.createBillingPortalSession()** (4 connections) — `lib/payments/providers/stripe.ts`
- **.getPaymentMethods()** (4 connections) — `lib/payments/providers/stripe.ts`
- **.updateSeatCount()** (4 connections) — `lib/payments/providers/stripe.ts`
- **.cancelSubscription()** (3 connections) — `lib/payments/providers/stripe.ts`
- **.formatInvoiceDescription()** (3 connections) — `lib/payments/providers/stripe.ts`
- **.mapStripeEventType()** (3 connections) — `lib/payments/providers/stripe.ts`

## Relationships

- [getEffectiveUserId](getEffectiveUserId.md) (26 shared connections)
- [getDefaultTierId](getDefaultTierId.md) (18 shared connections)
- [captureError](captureError.md) (9 shared connections)
- [Steps](Steps.md) (4 shared connections)
- [dependencies](dependencies.md) (2 shared connections)
- [next.config.ts](next.config.ts.md) (1 shared connections)
- [logger.ts](logger.ts.md) (1 shared connections)
- [compilerOptions](compilerOptions.md) (1 shared connections)

## Source Files

- `lib/payments/db-sync.ts`
- `lib/payments/providers/stripe.ts`

## Audit Trail

- EXTRACTED: 105 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*