# getDefaultTierId

> 50 nodes · cohesion 0.12

## Key Concepts

- **WebhookResult** (41 connections) — `lib/payments/types.ts`
- **resolveCheckoutUserId()** (35 connections) — `lib/payments/db-sync.ts`
- **syncSubscriptionToDb()** (33 connections) — `lib/payments/db-sync.ts`
- **updateProfileSubscription()** (20 connections) — `lib/payments/db-sync.ts`
- **LemonSqueezyProvider** (20 connections) — `lib/payments/providers/lemon-squeezy.ts`
- **DodoProvider** (16 connections) — `lib/payments/providers/dodo.ts`
- **.handleWebhook()** (15 connections) — `lib/payments/providers/lemon-squeezy.ts`
- **.handlePaymentSucceeded()** (14 connections) — `lib/payments/providers/dodo.ts`
- **.handleWebhook()** (14 connections) — `lib/payments/providers/dodo.ts`
- **.handleWebhook()** (13 connections) — `lib/payments/providers/creem.ts`
- **.handleOrderCreated()** (13 connections) — `lib/payments/providers/lemon-squeezy.ts`
- **.handleCheckoutCompleted()** (12 connections) — `lib/payments/providers/creem.ts`
- **.handleSubscriptionActive()** (10 connections) — `lib/payments/providers/creem.ts`
- **.handleSubscriptionUpdated()** (9 connections) — `lib/payments/providers/creem.ts`
- **.handleSubscriptionCancelled()** (9 connections) — `lib/payments/providers/dodo.ts`
- **.handleSubscriptionUpdated()** (9 connections) — `lib/payments/providers/dodo.ts`
- **.handleSubscriptionCancelled()** (8 connections) — `lib/payments/providers/creem.ts`
- **.handleSubscriptionActive()** (8 connections) — `lib/payments/providers/dodo.ts`
- **initLemonSqueezy()** (8 connections) — `lib/payments/providers/lemon-squeezy.ts`
- **.handleSubscriptionPaid()** (7 connections) — `lib/payments/providers/creem.ts`
- **extractCustomerId()** (7 connections) — `lib/payments/providers/dodo.ts`
- **getDodoClient()** (7 connections) — `lib/payments/providers/dodo.ts`
- **.handlePaymentSuccess()** (7 connections) — `lib/payments/providers/lemon-squeezy.ts`
- **.handleSubscriptionCreated()** (7 connections) — `lib/payments/providers/lemon-squeezy.ts`
- **.handleSubscriptionUpdated()** (7 connections) — `lib/payments/providers/lemon-squeezy.ts`
- *... and 25 more nodes in this community*

## Relationships

- [getEffectiveUserId](getEffectiveUserId.md) (78 shared connections)
- [Steps](Steps.md) (23 shared connections)
- [app/layout.tsx](app-layout.tsx.md) (18 shared connections)
- [captureError](captureError.md) (13 shared connections)
- [errors.ts](errors.ts.md) (8 shared connections)
- [verifyAdmin](verifyAdmin.md) (7 shared connections)
- [dependencies](dependencies.md) (4 shared connections)
- [app.ts](app.ts.md) (2 shared connections)
- [next.config.ts](next.config.ts.md) (2 shared connections)
- [post-editor.tsx](post-editor.tsx.md) (1 shared connections)
- [state.ts](state.ts.md) (1 shared connections)
- [affiliate.ts](affiliate.ts.md) (1 shared connections)

## Source Files

- `lib/payments/db-sync.ts`
- `lib/payments/providers/creem.ts`
- `lib/payments/providers/dodo.ts`
- `lib/payments/providers/lemon-squeezy.ts`
- `lib/payments/types.ts`

## Audit Trail

- EXTRACTED: 306 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*