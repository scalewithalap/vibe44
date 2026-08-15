# Steps

> 19 nodes · cohesion 0.19

## Key Concepts

- **saveCustomerId()** (19 connections) — `lib/payments/db-sync.ts`
- **PolarProvider** (16 connections) — `lib/payments/providers/polar.ts`
- **.handleCheckoutCreated()** (14 connections) — `lib/payments/providers/polar.ts`
- **getCustomerIdByUserId()** (11 connections) — `lib/payments/db-sync.ts`
- **.handleWebhook()** (11 connections) — `lib/payments/providers/polar.ts`
- **getPolarClient()** (7 connections) — `lib/payments/providers/polar.ts`
- **.handleSubscriptionCreated()** (6 connections) — `lib/payments/providers/polar.ts`
- **.handleSubscriptionUpdated()** (6 connections) — `lib/payments/providers/polar.ts`
- **.getOrCreateCustomer()** (5 connections) — `lib/payments/providers/lemon-squeezy.ts`
- **.getOrCreateCustomer()** (5 connections) — `lib/payments/providers/polar.ts`
- **.getSubscription()** (5 connections) — `lib/payments/providers/polar.ts`
- **.handleSubscriptionCanceled()** (5 connections) — `lib/payments/providers/polar.ts`
- **.mapPolarStatus()** (5 connections) — `lib/payments/providers/polar.ts`
- **.getOrCreateCustomer()** (4 connections) — `lib/payments/providers/dodo.ts`
- **.createBillingPortalSession()** (4 connections) — `lib/payments/providers/polar.ts`
- **.cancelSubscription()** (3 connections) — `lib/payments/providers/polar.ts`
- **.getPaymentMethods()** (3 connections) — `lib/payments/providers/polar.ts`
- **.mapPolarEventType()** (3 connections) — `lib/payments/providers/polar.ts`
- **.updateSeatCount()** (2 connections) — `lib/payments/providers/polar.ts`

## Relationships

- [getEffectiveUserId](getEffectiveUserId.md) (31 shared connections)
- [getDefaultTierId](getDefaultTierId.md) (23 shared connections)
- [captureError](captureError.md) (6 shared connections)
- [app/layout.tsx](app-layout.tsx.md) (4 shared connections)
- [errors.ts](errors.ts.md) (2 shared connections)
- [next.config.ts](next.config.ts.md) (1 shared connections)
- [dependencies](dependencies.md) (1 shared connections)

## Source Files

- `lib/payments/db-sync.ts`
- `lib/payments/providers/dodo.ts`
- `lib/payments/providers/lemon-squeezy.ts`
- `lib/payments/providers/polar.ts`

## Audit Trail

- EXTRACTED: 101 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*