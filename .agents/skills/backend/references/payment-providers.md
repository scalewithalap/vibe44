# Payment Architecture (Universal Adapter)

**Factory pattern** — `getPaymentProvider()` reads `PAYMENT_PROVIDER` env var. NEVER import provider SDKs directly.

```typescript
import { getPaymentProvider } from "@/lib/payments";
const provider = await getPaymentProvider();
await provider.createCheckoutSession({ ... });
```

## 5 Providers

Stripe, Polar, Lemon Squeezy, Dodo, Creem

## PaymentProvider Interface (`lib/payments/types.ts`)

| Method                            | Description                                                                       |
| :-------------------------------- | :-------------------------------------------------------------------------------- |
| `createCheckoutSession()`         | Creates a checkout session for the given tier                                     |
| `createBillingPortalSession()`    | Opens the provider's billing portal for the user                                  |
| `handleWebhook(payload, headers)` | Processes incoming webhooks — full header passthrough for HMAC verification       |
| `getSubscription()`               | Retrieves subscription details from the provider                                  |
| `cancelSubscription(id, opts?)`   | Cancel subscription — `immediate` flag for instant cancel; defaults to period end |
| `getOrCreateCustomer()`           | Checks DB first, persists via `saveCustomerId`                                    |

## Pricing Tiers (`lib/config/pricing.ts`)

| Tier    | Price  |
| :------ | :----- |
| Free    | $0/mo  |
| Starter | $29/mo |
| Pro     | $49/mo |

## Cancellation Behavior

All 5 providers cancel at period end by default. Immediate cancellation (`{ immediate: true }`) only for account deletion. Account deletion selects every active-like stored subscription (`active`, `trialing`, `past_due`, `unpaid`, `paused`), resolves the stored provider, and cancels each provider subscription before local deletion. If a provider subscription is missing an ID, uses an unsupported provider, fails cancellation, or if configured-bucket storage cleanup / Supabase Auth deletion fails, stop before reporting successful local deletion.

## Payment Readiness

Use `getPaymentProviderReadiness()` from `lib/payments/readiness.ts` for
deployment health. It checks the selected provider's API key/access token,
webhook secret, and active paid-tier price/product IDs without calling provider
APIs or exposing secret values. Dodo uses `DODO_WEBHOOK_SECRET`.

## Redirect URL Control

Checkout success/cancel URLs and billing portal return URLs are built through
`buildSameOriginUrl()` from `@/lib/security/redirects`. Provider-facing
redirects must resolve against `config.app.url` and match the approved checkout,
pricing, billing, dashboard settings, or organization settings paths. Never pass
arbitrary external URLs from a request body to a provider.

## Digital Product Fulfillment

Purchases for digital products generate a secure `download_token` in the `purchases` table with a configurable `download_expires_at` (72h default). Serving logic: `app/api/downloads/[token]`.

## Guest Checkout Provisioning

Public guest-checkout routes create provider checkout sessions only. Subscription account creation/provisioning happens after verified webhook confirmation. One-time digital product guests are fulfilled by receipt email and tokenized download access, not by granting a subscription tier during the public checkout request.

## Paid Product Name Mapping

`mapProductNameToTier()` is used only after metadata tier IDs and configured provider price/product IDs fail to identify the paid tier.

- Matches paid tier IDs and display names from `PRICING_TIERS`
- Maps config-driven `highIntentAliases` such as `business`, `agency`, and `enterprise` to the configured paid tier
- Falls back to the lowest paid tier for unknown paid provider names
- Falls back to `getDefaultTierId()` only when no paid tiers exist
- Emits a `[mapProductNameToTier]` warning so provider integrations can migrate toward metadata `tierId` or configured provider IDs

This prevents completed one-time purchases from being under-granted as the default free tier.

## Scalable Guest Lookups

Guest checkouts MUST use O(1) indexed database queries against the `profiles` table to resolve identities by email, explicitly bypassing O(N) unpaginated Supabase Admin API calls. This guarantees high-performance webhook fulfillment.

## Webhook Idempotency (`lib/payments/db-sync.ts`)

- `isWebhookEventProcessed(provider, eventId)` — success rows skip, active `processing` rows under 5 minutes skip
- `logWebhookEventStart(provider, eventId, eventType)` — claims the `(provider, event_id)` row with `onConflictDoUpdate()` against the partial unique index where `event_id IS NOT NULL`
- Retry contract: `failed` rows and stale `processing` rows are reused with `attempts + 1`; handlers skip when the claim returns `null`
- Use durable provider event IDs; reject providers that omit required durable IDs instead of generating timestamp fallbacks
- Subscription sync upserts on `(provider, provider_subscription_id)`
- Purchase sync treats duplicate `(provider, provider_payment_id)` as idempotent success and returns the existing purchase ID
- Flow: verify signatures → claim idempotency row → sync DB → create invoice → mark success/failure → return 200

> 📖 **Deep Dive:** [docs/architecture/PAYMENTS.md](../../../docs/architecture/PAYMENTS.md) — provider-specific hardening, DB sync utilities, billing models
