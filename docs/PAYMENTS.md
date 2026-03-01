# Payments

> Universal Payment Adapter reference. Covers 5 providers, webhook handling, billing models, guest checkout, and configuration.

## Overview

AgentNative uses a **Universal Payment Adapter** (strategy pattern) so you can switch payment providers by changing a single environment variable — zero code changes.

```typescript
import { getPaymentProvider } from "@/lib/payments";
const provider = await getPaymentProvider();
await provider.createCheckoutSession({ ... });
```

## Supported Providers

| Provider      | Env Value       | Best For                                   |
| :------------ | :-------------- | :----------------------------------------- |
| Stripe        | `stripe`        | Global, full-featured, seat billing        |
| Polar         | `polar`         | Open-source focused, developer tools       |
| Lemon Squeezy | `lemon-squeezy` | Digital products, MoR (Merchant of Record) |
| Dodo Payments | `dodo`          | Simple API, emerging markets               |
| Creem         | `creem`         | Creator economy, global tax compliance     |

## Configuration

### 1. Set the Provider

```bash
# .env.local
PAYMENT_PROVIDER=stripe  # or: polar, lemon-squeezy, dodo, creem
```

### Billing Feature Toggles

All billing features are independently configurable in `lib/config/app.ts`:

| Toggle                      | Default | Controls                                           |
| :-------------------------- | :------ | :------------------------------------------------- |
| `billing.subscriptions`     | `true`  | Monthly/yearly/lifetime recurring plans            |
| `billing.credits.enabled`   | `true`  | Usage-based credit system (deduction, overage)     |
| `billing.seats.enabled`     | `true`  | Per-seat pricing for organizations (requires orgs) |
| `billing.lifetimePurchases` | `true`  | Lifetime deal toggle on pricing page               |
| `billing.digitalProducts`   | `true`  | One-time digital product purchases (download flow) |

Helper functions from `lib/config/app.ts` provide runtime guards: `isCreditsEnabled()`, `isSeatsEnabled()`, `isSubscriptionsEnabled()`, `isLifetimePurchasesEnabled()`, `isDigitalProductsEnabled()`, `isTrialEnabled()`. All billing API routes use these to reject checkouts for disabled revenue models.

> **Dependency:** `isSeatsEnabled()` auto-returns `false` when `features.organizations` is disabled, because seats are per-organization and have no entity to attach to without orgs.

### 2. Add Provider-Specific Keys

**Stripe:**

```bash
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_STARTER_MONTHLY_PRICE_ID=price_...
STRIPE_STARTER_YEARLY_PRICE_ID=price_...
STRIPE_STARTER_LIFETIME_PRICE_ID=price_...
STRIPE_PRO_MONTHLY_PRICE_ID=price_...
STRIPE_PRO_YEARLY_PRICE_ID=price_...
STRIPE_PRO_LIFETIME_PRICE_ID=price_...
```

**Polar:**

```bash
POLAR_ACCESS_TOKEN=...
POLAR_WEBHOOK_SECRET=...
POLAR_ORGANIZATION_ID=...
POLAR_STARTER_MONTHLY_PRODUCT_ID=...
# ... (same pattern for yearly/lifetime/pro)
```

**Lemon Squeezy:**

```bash
LEMON_SQUEEZY_API_KEY=...
LEMON_SQUEEZY_WEBHOOK_SECRET=...
LEMON_SQUEEZY_STORE_ID=...
LEMONSQUEEZY_STARTER_MONTHLY_VARIANT_ID=...
# ... (same pattern)
```

**Dodo:**

```bash
DODO_PAYMENTS_API_KEY=...
DODO_PAYMENTS_WEBHOOK_KEY=...
DODO_PAYMENTS_ENVIRONMENT=live_mode
DODO_STARTER_MONTHLY_PRODUCT_ID=pdt_...
# ... (same pattern)
```

**Creem:**

```bash
CREEM_API_KEY=...
CREEM_WEBHOOK_SECRET=...
CREEM_TEST_MODE=true
CREEM_STARTER_MONTHLY_PRODUCT_ID=prod_...
# ... (same pattern)
```

## Pricing Tiers

Defined in `lib/config/pricing.ts` — the **single source of truth** for all subscription plans:

| Tier    | Default Price | Features                                           |
| :------ | :------------ | :------------------------------------------------- |
| Free    | $0/mo         | Basic access, limited projects, limited AI credits |
| Starter | $29/mo        | Unlimited projects, advanced AI, organizations     |
| Pro     | $49/mo        | Everything + voice, priority support, unlimited AI |

### Customizing Plans

All billing, rate limiting, validation, and pricing UI logic reads from `PRICING_TIERS` — no other config file needs to change.

| Operation         | Steps                                                                                                                                                                                                                |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Add a tier**    | 1. Add a new key to `PRICING_TIERS` (e.g., `agency: { ... }`) with `id` matching the key. 2. Set prices in cents. 3. Add provider-specific IDs via env vars. 4. Set `features`, `limits`, `credits`, `rateLimit`.    |
| **Change prices** | 1. Update `monthlyPriceInCents` / `yearlyPriceInCents` / `lifetimePriceInCents`. 2. Create new price entries in your payment provider dashboard (providers don't allow editing existing prices). 3. Update env vars. |
| **Rename a tier** | Change the `name` field only (display name). Do NOT change the key name — it's stored in `profiles.subscription_tier`. If you must change the key, run a DB migration + update `mapProductNameToTier()`.             |
| **Remove a tier** | Set `isAvailable: false` to grandfather existing subscribers, or delete the key and migrate users to another tier. Ensure exactly one tier has `isDefault: true`.                                                    |
| **Change limits** | Edit `limits` (projects, teamMembers, apiRequestsPerDay, storageMB — use `-1` for unlimited), `credits` (AI usage), and `rateLimit` (requests per window). Enforced server-side automatically.                       |

**Important rules:**

- Exactly **one** tier must have `isDefault: true` (the fallback tier for users without a subscription).
- The `id` field must match the object key (e.g., key `pro` → `id: "pro"`).
- Prices are in **cents** (e.g., $29/mo = `2900`).
- Provider IDs are read from env vars (e.g., `STRIPE_STARTER_MONTHLY_PRICE_ID`). Add new env vars to `.env.local` and `.env.example`.
- `mapProductNameToTier()` in `lib/payments/utils.ts` maps incoming webhook product names to tier IDs — update it if you add tier names that don't fuzzy-match the key.

## Billing Models

Credits and seats are **independent systems** — each has its own `enabled` toggle. Disabling one has zero effect on the other. However, seat-based billing **depends on organizations** — `isSeatsEnabled()` returns `false` when `features.organizations` is disabled.

| Model               | How It Works                                               | Config Toggle               |
| :------------------ | :--------------------------------------------------------- | :-------------------------- |
| Subscriptions       | Monthly or yearly recurring (cancel at period end)         | `billing.subscriptions`     |
| One-time / Lifetime | Single purchase grants permanent access                    | `billing.lifetimePurchases` |
| Digital Products    | One-time purchase with download token delivery             | `billing.digitalProducts`   |
| Usage-based Credits | AI credits deducted per use, reset via cron job            | `billing.credits.enabled`   |
| Seat-based          | Per-org member billing (Stripe native; DB-only for others) | `billing.seats.enabled`\*   |

## PaymentProvider Interface

All providers implement this interface (`lib/payments/types.ts`):

```typescript
interface PaymentProvider {
  createCheckoutSession(params): Promise<{ url: string }>;
  createBillingPortalSession(params): Promise<{ url: string }>;
  handleWebhook(
    payload: string | Buffer,
    headers: string | Record<string, string>,
  ): Promise<WebhookResult>;
  getSubscription(subscriptionId): Promise<Subscription>;
  cancelSubscription(subscriptionId, options?): Promise<void>;
  getOrCreateCustomer(params): Promise<Customer>;
}
```

> **Note:** `cancelSubscription()` supports an optional `{ immediate: boolean }` parameter. The Dodo provider uses this to immediately cancel subscriptions instead of deferring cancellation to the end of the billing period.

```

## Webhook Handling

Each provider has its own webhook route: `app/api/webhooks/{provider}/route.ts`

### Webhook Flow

```

Payment Provider → POST /api/webhooks/{provider}
├── 1. Build full headers record (all HTTP headers)
├── 2. Verify signature (provider-specific HMAC)
├── 3. Check idempotency (webhook_logs table, entity-ID key)
├── 4. Sync database (service role client!)
├── 5. Create invoice (providerInvoiceId linkage)
└── 6. Return 200 immediately

````

> **Header Passthrough:** The centralized `handleProviderWebhook()` in `lib/payments/webhook-handler.ts` builds a flat `Record<string, string>` of all incoming HTTP headers and passes it to `provider.handleWebhook()`. This is required for providers like Polar and Dodo that need multiple headers (`webhook-id`, `webhook-timestamp`, `webhook-signature`) for HMAC verification.

### Idempotency

All providers use **entity-ID-only** idempotency keys (e.g., `order.id`, `event.id`, `event.data.id`). Event type prefixes are **not** included — this ensures that consecutive events for the same entity (e.g., `order.created` + `order.paid`) are deduplicated.

```typescript
import {
  isWebhookEventProcessed,
  logWebhookEventStart,
} from "@/lib/payments/db-sync";

// Entity-only key — NOT prefixed with event type
const eventId = entity.id;
const alreadyProcessed = await isWebhookEventProcessed("stripe", eventId);
if (alreadyProcessed) return { success: true };

await logWebhookEventStart({ provider: "stripe", eventId, eventType, payload });
// ... process event
// ... on complete:
await logWebhookEventComplete({ provider: "stripe", eventId, success: true });
````

### DB Sync Utilities (`lib/payments/db-sync.ts`)

| Function                     | Purpose                                                |
| :--------------------------- | :----------------------------------------------------- |
| `savePurchase()`             | Record one-time payment + auto-generate download token |
| `syncSubscription()`         | Create/update subscription record                      |
| `updateProfileTier()`        | Change user's subscription tier                        |
| `convertAffiliateReferral()` | Process affiliate commission                           |
| `updateOrgSeatCount()`       | Update org seat count after purchase                   |
| `isWebhookEventProcessed()`  | Idempotency check (entity-ID key)                      |
| `logWebhookEventStart()`     | Log webhook event start for tracking                   |
| `logWebhookEventComplete()`  | Log webhook event completion (success/failure path)    |

### Invoice Creation (`lib/invoices/service.ts`)

All 5 providers call `createInvoice()` after successful one-time or subscription payments. Each passes `providerInvoiceId` to link the invoice record back to the provider's transaction:

| Provider      | `providerInvoiceId` Source                   |
| :------------ | :------------------------------------------- |
| Stripe        | `session.id` (one-time) / `invoice.id` (sub) |
| Polar         | `data.id` (order ID)                         |
| Lemon Squeezy | `event.data.id` / `attrs.id`                 |
| Dodo          | `paymentId`                                  |
| Creem         | `order?.id`                                  |

> **Seat-Count Auto-Sync:** When `syncSubscription()` receives a `quantity` field in the webhook payload, it automatically calls `updateOrgSeatCount()` to keep organization seat limits in sync with the subscription. This call is gated behind `isOrganizationsEnabled()` — when orgs are disabled, seat sync is silently skipped. All providers (Stripe, Polar, Lemon Squeezy, Dodo) pass `quantity` through their webhook handlers.

### Provider-Specific Security & Behavior

| Provider | Security                                                                                                          | Customer Resolution                                                                              |
| :------- | :---------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| Creem    | `crypto.timingSafeEqual` HMAC-SHA256 signature verification; all 5 lifecycle events call `syncSubscriptionToDb`   | `getOrCreateCustomer()` checks DB (`getCustomerIdByUserId`) first, persists via `saveCustomerId` |
| Dodo     | `syncSubscriptionToDb` guarded with `if (userId)` to prevent orphaned records; SDK client reused as singleton     | Customer IDs persisted in DB, reducing redundant API lookups                                     |
| Polar    | `mapPolarEventType()` handles `checkout.updated`, `order.created`, `order.paid` with clear internal routing logic | —                                                                                                |

> **Error Capture:** All payment providers use `captureError()` from `@sentry/nextjs` and `log.warn()` from `lib/system/logger.ts` instead of raw `console.error`. This ensures all payment errors are tracked in Sentry.

> **Currency Extraction:** The Creem provider dynamically extracts currency from webhook payloads instead of hardcoding `"usd"`. `resolveProductIdToTier()` falls back to `"free"` (not `"unknown"`) when a product cannot be mapped to a tier.

### Shared Utilities (`lib/payments/utils.ts`)

| Function                 | Purpose                                                                                                                                                                                                              |
| :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mapProductNameToTier()` | Maps provider product names/IDs to internal tier IDs (`free`/`starter`/`pro`). "Agency" and "enterprise" product names map to the `pro` tier. Used by all 5 providers to eliminate duplicated tier-resolution logic. |

## Guest Checkout

Users can purchase without creating an account:

1. Guest fills in email on pricing page.
2. Redirected to payment provider checkout.
3. On success, a Supabase account is auto-created.
4. User sees checkout success page with option to set a password.

Guest checkout route: `app/api/billing/guest-checkout/route.ts`

## Billing Route Hardening

All billing API routes enforce rate limiting and follow data minimization principles:

| Route                       | Hardening                                                                                        |
| :-------------------------- | :----------------------------------------------------------------------------------------------- |
| `checkout/route.ts`         | `checkRateLimit()` prevents spamming the payment provider API                                    |
| `cancel/route.ts`           | `checkRateLimit()` + selects only `subscriptionId` from the profile (data minimization)          |
| `portal/route.ts`           | `checkRateLimit()` prevents spamming portal session requests                                     |
| `subscription/route.ts`     | Queries by `providerSubscriptionId` (not internal UUID) for correct subscription lookups         |
| `product-checkout/route.ts` | Success URL excludes internal `userId`; `listUsers()` uses `perPage: 1000` for pagination safety |
| `product-purchase-status/`  | Authenticated users only — guest `uid` fallback removed to prevent IDOR                          |
| `guest-checkout/route.ts`   | `checkRateLimit()` + `listUsers()` uses `perPage: 1000` for pagination safety                    |

## Server Action

The main billing action (`app/actions/billing.ts`) handles:

- `cancelSubscription()` — Auth check → validate → call provider → sync DB with `cancel_at_period_end` status

## Adding a New Payment Provider

Follow the [add-payment-provider workflow](../.agent/workflows/add-payment-provider.md):

1. Create `lib/payments/providers/{name}.ts` implementing `PaymentProvider`
2. Register in `lib/payments/index.ts` factory
3. Create `app/api/webhooks/{name}/route.ts`
4. Add env vars to `.env.example`
5. Add product IDs to `lib/config/pricing.ts`
6. Ensure webhook signature verification uses `crypto.timingSafeEqual` for HMAC comparison
7. Use `captureError()` from `@sentry/nextjs` for all error capture — never raw `console.error`
8. Implement `logWebhookEventComplete()` on both success and failure paths for idempotency tracking

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
