# next.config.ts

> 9 nodes · cohesion 0.22

## Key Concepts

- **PaymentProvider** (20 connections) — `lib/payments/types.ts`
- **.cancelSubscription()** (1 connections) — `lib/payments/types.ts`
- **.createBillingPortalSession()** (1 connections) — `lib/payments/types.ts`
- **.createCheckoutSession()** (1 connections) — `lib/payments/types.ts`
- **.getOrCreateCustomer()** (1 connections) — `lib/payments/types.ts`
- **.getPaymentMethods()** (1 connections) — `lib/payments/types.ts`
- **.getSubscription()** (1 connections) — `lib/payments/types.ts`
- **.handleWebhook()** (1 connections) — `lib/payments/types.ts`
- **.updateSeatCount()** (1 connections) — `lib/payments/types.ts`

## Relationships

- [getEffectiveUserId](getEffectiveUserId.md) (7 shared connections)
- [getDefaultTierId](getDefaultTierId.md) (2 shared connections)
- [errors.ts](errors.ts.md) (1 shared connections)
- [Steps](Steps.md) (1 shared connections)
- [app/layout.tsx](app-layout.tsx.md) (1 shared connections)

## Source Files

- `lib/payments/types.ts`

## Audit Trail

- EXTRACTED: 20 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*