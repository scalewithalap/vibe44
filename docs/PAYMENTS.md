# Payments

> Universal Payment Adapter supporting 5 providers via one interface. Switch providers by changing one env var. Zero code changes.

## How It Works

```
Application Code
    ↓
getPaymentProvider()          ← reads PAYMENT_PROVIDER env var
    ↓
Returns Stripe|Polar|LemonSqueezy|Dodo|Creem implementation
    ↓
All implement the same PaymentProvider interface
```

Application code never references a specific provider. The factory pattern abstracts the entire payment layer behind a single interface.

## Supported Providers

| Provider      | Env Value       | SDK / API       | MoR | Webhook Secret Env Var         |
| :------------ | :-------------- | :-------------- | :-- | :----------------------------- |
| Stripe        | `stripe`        | Stripe Node SDK | No  | `STRIPE_WEBHOOK_SECRET`        |
| Polar         | `polar`         | `@polar-sh/sdk` | Yes | `POLAR_WEBHOOK_SECRET`         |
| Lemon Squeezy | `lemon-squeezy` | REST API + HMAC | Yes | `LEMON_SQUEEZY_WEBHOOK_SECRET` |
| Dodo Payments | `dodo`          | REST API + HMAC | Yes | `DODO_PAYMENTS_WEBHOOK_KEY`    |
| Creem         | `creem`         | REST API + HMAC | Yes | `CREEM_WEBHOOK_SECRET`         |

> **MoR = Merchant of Record.** Polar, Lemon Squeezy, Dodo, and Creem handle tax collection, invoicing, and compliance on your behalf. Stripe requires you to handle these yourself (or use Stripe Tax).

## Configuration

```bash
# .env.local
PAYMENT_PROVIDER=stripe  # Change this one value to switch providers

# Stripe
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_FREE_MONTHLY_PRICE_ID=price_...
STRIPE_STARTER_MONTHLY_PRICE_ID=price_...
STRIPE_PRO_MONTHLY_PRICE_ID=price_...
# + yearly and lifetime variants

# Polar
POLAR_API_KEY=...
POLAR_WEBHOOK_SECRET=...
POLAR_ORGANIZATION_ID=...

# Lemon Squeezy (same pattern for Dodo and Creem)
LEMON_SQUEEZY_API_KEY=...
LEMON_SQUEEZY_WEBHOOK_SECRET=...
LEMON_SQUEEZY_STORE_ID=...
```

## PaymentProvider Interface

Every provider implements these methods:

```typescript
interface PaymentProvider {
  createCheckoutSession(params: CheckoutParams): Promise<{ url: string }>;
  createBillingPortalSession(params: PortalParams): Promise<{ url: string }>;
  handleWebhook(
    body: string,
    headers: Record<string, string>,
  ): Promise<WebhookEvent>;
  getSubscription(subscriptionId: string): Promise<Subscription | null>;
  cancelSubscription(subscriptionId: string): Promise<void>;
}
```

Application code only calls these methods via `getPaymentProvider()`. See `lib/payments/types.ts` for full type definitions.

## Billing Models

Configure in `lib/config/billing.ts`:

| Model              | Config Key                  | How It Works                                    |
| :----------------- | :-------------------------- | :---------------------------------------------- |
| Subscriptions      | `billing.subscriptions`     | Monthly/yearly recurring via provider           |
| Lifetime purchases | `billing.lifetimePurchases` | One-time payment, permanent access              |
| AI credits         | `billing.credits`           | Deducted per AI message (atomicPG `FOR UPDATE`) |
| Seat-based billing | `billing.seats`             | Per-member pricing within organizations         |
| Free trials        | `billing.trial`             | N-day trial before payment required             |
| Digital products   | `billing.digitalProducts`   | One-time downloadable purchases                 |

**Dependency:** Seat-based billing requires organizations to be enabled. `isSeatsEnabled()` auto-returns `false` when `features.organizations` is `false`.

## Pricing Tiers

All plans are defined in `lib/config/pricing.ts` — the single source of truth:

```typescript
export const PRICING_TIERS = {
  free: {
    id: "free",
    name: "Free",
    monthlyPriceInCents: 0,
    limits: {
      projects: 3,
      teamMembers: 1,
      apiRequestsPerDay: 100,
      storageMB: 100,
    },
    credits: { monthly: 50, rollover: false },
    rateLimit: { requests: 100, window: "1m" },
    features: ["Basic AI chat", "3 projects", "Community support"],
    // ...
  },
  starter: {
    /* ... */
  },
  pro: {
    /* ... */
  },
};
```

### Customizing Plans

| Operation     | Steps                                                                                             |
| :------------ | :------------------------------------------------------------------------------------------------ |
| Add a tier    | Add key to `PRICING_TIERS`, set prices (cents), limits, features, provider env vars               |
| Change prices | Update cents values in config, create new price entries in provider dashboard, update env vars    |
| Rename tier   | Change `name` only (display). Do NOT change the key — it's stored in `profiles.subscription_tier` |
| Remove tier   | Set `isAvailable: false` to grandfather existing subscribers                                      |
| Change limits | Edit `limits`, `credits`, `rateLimit` — enforced server-side automatically                        |

**Rules:**

- Exactly one tier must have `isDefault: true`
- The `id` field must match the object key
- Prices are in **cents** ($29/mo = `2900`)
- Provider product IDs are read from env vars

## Checkout Flow

```
User clicks "Upgrade to Pro"
    ↓
Server Action: createCheckoutSession({ tier: "pro", interval: "monthly" })
    ↓
getPaymentProvider().createCheckoutSession({
    priceId: resolved from PRICING_TIERS + env vars,
    customerId: profiles.stripe_customer_id (or equivalent),
    successUrl: /billing?success=true,
    cancelUrl: /billing?canceled=true,
    metadata: { userId, tier }
})
    ↓
Redirect to provider-hosted checkout page
    ↓
User completes payment
    ↓
Provider sends webhook → /api/webhooks/[provider]
    ↓
handleWebhook() verifies HMAC-SHA256 signature
    ↓
processWebhookEvent() checks idempotency via webhook_logs
    ↓
syncSubscriptionToDb() updates:
  - profiles.subscription_tier = "pro"
  - subscriptions table (status, current_period_end, provider_subscription_id)
  - invoices table (amount, status, invoice_url)
    ↓
User sees active subscription on refresh
```

### Guest Checkout

If `config.features.guestCheckout` is `true`, users can purchase without creating an account first. The webhook handler creates a profile record when the checkout completes.

## Webhook Setup

Each provider sends events to a dedicated endpoint:

| Provider      | Webhook URL                   | Required Events                                                                                                 |
| :------------ | :---------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| Stripe        | `/api/webhooks/stripe`        | `checkout.session.completed`, `customer.subscription.created/updated/deleted`, `invoice.paid/payment_failed`    |
| Polar         | `/api/webhooks/polar`         | `checkout.created/updated`, `order.created`, `subscription.created/updated/canceled/active`                     |
| Lemon Squeezy | `/api/webhooks/lemon-squeezy` | `order_created`, `subscription_created/updated/cancelled/resumed/expired/payment_success/payment_failed`        |
| Dodo          | `/api/webhooks/dodo`          | `payment.succeeded/failed`, `subscription.active/renewed/plan_changed/updated/cancelled/failed/expired/on_hold` |
| Creem         | `/api/webhooks/creem`         | `checkout.completed`, `subscription.active/trialing/paid/canceled/expired/paused/update/past_due/unpaid`        |

### Local Testing

```bash
# Stripe
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Others: use ngrok
ngrok http 3000
# Then set webhook URL to: https://{ngrok-id}.ngrok.io/api/webhooks/{provider}
```

## Webhook Security

### HMAC-SHA256 Verification

All providers verify webhook authenticity using cryptographic signatures:

| Provider      | Signature Header(s)                                      |
| :------------ | :------------------------------------------------------- |
| Stripe        | `stripe-signature`                                       |
| Polar         | `webhook-id` + `webhook-timestamp` + `webhook-signature` |
| Lemon Squeezy | `x-signature`                                            |
| Dodo          | `webhook-id` + `webhook-timestamp` + `webhook-signature` |
| Creem         | `x-creem-signature`                                      |

`crypto.timingSafeEqual()` is used for constant-time comparison (prevents timing attacks).

### Idempotency

```
Webhook received
    ↓
processWebhookEvent(eventId, provider, handler)
    ↓
Check webhook_logs for existing event_id + provider
    ├── Found → skip (return early)
    └── Not found → execute handler → record result
```

Duplicate webhook deliveries (retries) do not cause duplicate database mutations.

## Credit System

### Deduction

AI credit deduction uses PostgreSQL `FOR UPDATE` row locking via the `deduct_credits()` stored procedure:

```sql
SELECT deduct_credits(user_id, cost);
-- Returns remaining balance
-- Throws if insufficient credits
```

This prevents race conditions when a user sends multiple concurrent AI messages.

### Replenishment

Monthly credit replenishment happens on subscription renewal via webhook. The amount is defined per-tier in `PRICING_TIERS.credits.monthly`.

`rollover: false` means unused credits expire at the end of the billing period.

## Subscription Lifecycle

| Event             | Webhook                             | Database Update                                                |
| :---------------- | :---------------------------------- | :------------------------------------------------------------- |
| Checkout complete | `checkout.session.completed` (etc.) | Insert subscription, update `profiles.subscription_tier`       |
| Renewal success   | `invoice.paid` (etc.)               | Update `current_period_end`, insert invoice, replenish credits |
| Payment failed    | `invoice.payment_failed` (etc.)     | Update subscription status, log event                          |
| Cancellation      | `subscription.deleted` (etc.)       | Set status to `canceled`, update `cancel_at_period_end`        |
| Plan change       | `subscription.updated` (etc.)       | Update tier, recalculate limits                                |

## Database Tables

| Table           | Purpose                                |
| :-------------- | :------------------------------------- |
| `subscriptions` | Active subscription records            |
| `purchases`     | Lifetime and digital product purchases |
| `invoices`      | Payment receipts and invoice URLs      |
| `webhook_logs`  | Event audit trail + idempotency        |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
