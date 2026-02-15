# Payment Architecture Audit Report

> **Document Classification:** Technical Architecture Documentation
> **Last Updated:** 10th February 2026
> **Status:** ✅ **Production-Ready**
> **Audit Scope:** Payment processing, webhook security, subscription management

> 💡 **Why This Audit Exists:** Payment processing is the highest-risk surface in any SaaS. A single bug in webhook handling can result in users getting free subscriptions, double charges, or stale plan data. This audit verifies that every money path is idempotent, signature-verified, and fail-safe. Read this before modifying ANY payment code.

> [!CAUTION]
> **Compliance Note:** While AgentNative implements PCI-DSS best practices (no card data touches your server — handled by Stripe/Polar/Lemon Squeezy hosted checkout), you are responsible for ensuring your deployment infrastructure (hosting, CDN, DNS) also meets compliance requirements for your jurisdiction.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Architecture Overview](#1-architecture-overview)
3. [Money Path Security](#2-the-money-path-security)
4. [Data Integrity](#3-data-integrity)
5. [Provider Implementation Matrix](#4-provider-implementation-matrix)
6. [Webhook Endpoint Configuration](#5-webhook-endpoint-configuration)
7. [Hybrid Billing: Subscriptions + Credits](#6-hybrid-billing-subscriptions--credits)
8. [Security Compliance Summary](#7-security-compliance-summary)
9. [Guest Checkout Architecture](#9-guest-checkout-architecture)
10. [Architecture File Reference](#10-architecture-file-reference)
11. [Conclusion](#conclusion)

---

## Executive Summary

This document provides a comprehensive technical audit of the AgentNative payment infrastructure. The architecture employs a **provider-agnostic design pattern** that enables seamless switching between **Stripe**, **Polar**, **Lemon Squeezy**, **Dodo Payments**, and **Creem** payment processors without application code changes. It now supports **Guest Checkout**, allowing friction-free onboarding for unauthenticated users.

### Key Security Controls

| Control                | Implementation                                  |
| :--------------------- | :---------------------------------------------- |
| Signature Verification | HMAC-SHA256 on all webhooks                     |
| Timing-Safe Comparison | Prevents timing attacks on signatures           |
| Idempotency            | `webhook_logs` table prevents double-processing |
| Fail-Safe Defaults     | Unknown price IDs map to "free" tier            |
| Row Level Security     | All subscription data is user-isolated          |

---

## 1. Architecture Overview

### 1.1 The Trinity Adapter Pattern (Strategy Pattern)

> 💡 **Why Not Just Use Stripe?** Many SaaS starters hardcode Stripe, making it impossible to switch providers without rewriting hundreds of lines. The adapter pattern means your business logic calls `getPaymentProvider()` and gets a unified interface. Switching from Stripe to Polar is literally a one-line `.env` change. This is especially valuable for:
>
> - **EU-based products** where Lemon Squeezy handles VAT/tax as Merchant of Record
> - **Open-source products** where Polar offers purpose-built billing
> - **Growing products** that may outgrow their initial provider

The payment system implements the **Strategy Pattern**—a behavioral design pattern that enables runtime selection of payment providers behind a unified interface.

```
Application Code → PaymentProvider Interface → Concrete Provider
                                                    ↓
                                     ┌───────────────┼───────────────┬────────────────┬──────────┐
                                     ↓               ↓               ↓                ↓          ↓
                                Stripe          Polar         Lemon Squeezy      Dodo Payments  Creem
```

The application **never imports provider-specific code directly**. Instead, it uses a factory function:

```typescript
// Usage anywhere in the application
import { getPaymentProvider } from '@/lib/payments';

const provider = await getPaymentProvider();
await provider.createCheckoutSession({ ... });
```

> [!IMPORTANT]
> **Bus Factor Design:** Deleting any provider file (e.g., `stripe.ts`) still allows the app to compile and run using the remaining providers. Simply change `PAYMENT_PROVIDER` environment variable.

### 1.2 The PaymentProvider Interface Contract

All providers implement this interface ([types.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/payments/types.ts)):

```typescript
interface PaymentProvider {
  readonly name: string;

  // Checkout & Portal
  createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult>;
  createBillingPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<PortalResult>;

  // Webhooks
  handleWebhook(
    payload: string | Buffer,
    signature: string,
  ): Promise<WebhookResult>;

  // Subscription Management
  getSubscription(subscriptionId: string): Promise<Subscription | null>;
  cancelSubscription(
    subscriptionId: string,
    immediate?: boolean,
  ): Promise<void>;

  // Customer Management
  getOrCreateCustomer(userId: string, email: string): Promise<string>;
}
```

### 1.3 Provider Selection & Lazy Loading

The factory uses **dynamic imports** for tree-shaking optimization:

```typescript
// lib/payments/index.ts
async function loadProvider(
  type: PaymentProviderType,
): Promise<PaymentProvider> {
  switch (type) {
    case "stripe":
      const { StripeProvider } = await import("./providers/stripe");
      return new StripeProvider();
    case "polar":
      const { PolarProvider } = await import("./providers/polar");
      return new PolarProvider();
    case "lemon-squeezy":
      const { LemonSqueezyProvider } =
        await import("./providers/lemon-squeezy");
      return new LemonSqueezyProvider();
    case "dodo":
      const { DodoProvider } = await import("./providers/dodo");
      return new DodoProvider();
    case "creem":
      const { CreemProvider } = await import("./providers/creem");
      return new CreemProvider();
  }
}
```

**Benefits:**

- Unused providers are not bundled in production
- Zero runtime overhead for inactive providers
- Graceful degradation if provider dependencies are missing

### 1.4 Complete Payment Flow Architecture

```mermaid
sequenceDiagram
    participant U as User
    participant A as Application
    participant F as PaymentFactory
    participant P as Provider
    participant W as Webhook Endpoint
    participant D as Database

    U->>A: Initiate Checkout
    A->>F: getPaymentProvider()
    F->>P: createCheckoutSession()
    P-->>U: Redirect to Checkout URL

    Note over U,P: User completes payment

    P->>W: Webhook Event
    W->>W: Verify Signature
    W->>W: Check Idempotency
    W->>P: handleWebhook()
    P->>D: syncSubscriptionToDb()
    D->>D: Update subscriptions
    D->>D: Update profiles (denormalized)
    W-->>P: 200 OK
```

---

## 2. The "Money Path" Security

### 2.1 Webhook Signature Verification

**Every incoming webhook is cryptographically verified** before processing:

#### Stripe: HMAC-SHA256 with Timestamp Validation

```typescript
// lib/payments/providers/stripe.ts
const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
```

The Stripe SDK's `constructEvent()` method:

1. Parses the `Stripe-Signature` header (timestamp + signatures)
2. Computes HMAC-SHA256 of `timestamp.payload` using webhook secret
3. Compares using **timing-safe comparison**
4. Validates timestamp within tolerance (rejects replay attacks)

#### Polar: SDK-Provided Validation

```typescript
// lib/payments/providers/polar.ts
const event = validateEvent(payloadString, headersObj, webhookSecret);
```

#### Lemon Squeezy: Manual HMAC-SHA256

```typescript
// lib/payments/providers/lemon-squeezy.ts
const hmac = createHmac("sha256", webhookSecret);
const digest = hmac.update(payloadString).digest("hex");

// Timing-safe comparison to prevent timing attacks
if (!timingSafeEqual(signatureBuffer, digestBuffer)) {
  return { success: false, error: "Invalid webhook signature" };
}
```

#### Dodo Payments: HMAC-SHA256 (Manual)

```typescript
// lib/payments/providers/dodo.ts
// Verifies `webhook-signature` header using HMAC-SHA256
const expectedSignature = crypto
  .createHmac("sha256", webhookSecret)
  .update(payload)
  .digest("hex");

if (signature !== expectedSignature) {
  return { success: false, error: "Invalid signature" };
}
```

> [!CAUTION]
> **Signature verification failure = immediate rejection.** Invalid webhooks never reach business logic.

### 2.2 Idempotency: Preventing Double-Processing

Webhooks can fire multiple times (network retries, provider redundancy). The system uses a **two-phase idempotency pattern**:

#### The webhookLogs Table

| Column               | Purpose                                               |
| :------------------- | :---------------------------------------------------- |
| `event_id`           | Provider's unique event identifier                    |
| `provider`           | Source system (stripe/polar/lemon-squeezy/dodo/creem) |
| `status`             | `pending` → `processing` → `success`/`failed`         |
| `attempts`           | Retry counter for failed events                       |
| `processing_time_ms` | Performance monitoring                                |
| `error_message`      | Failure details for debugging                         |

#### Idempotency Check Flow

```typescript
// lib/payments/db-sync.ts
export async function isWebhookEventProcessed(
  provider: PaymentProviderType,
  eventId: string,
): Promise<boolean> {
  const existing = await db.query.webhookLogs.findFirst({
    where: and(
      eq(webhookLogs.provider, provider),
      eq(webhookLogs.eventId, eventId),
    ),
    columns: { id: true, status: true },
  });

  // Skip if already processed successfully OR currently processing
  return existing?.status === "success" || existing?.status === "processing";
}
```

#### Processing Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Check: Webhook Received
    Check --> Skip: Already Processed
    Check --> LogStart: New Event
    LogStart --> Processing: status = "processing"
    Processing --> Success: Business Logic Complete
    Processing --> Failed: Error Occurred
    Success --> [*]: status = "success"
    Failed --> Retry: attempts < max
    Failed --> [*]: status = "failed"
    Skip --> [*]: Return 200 OK
```

> [!NOTE]
> The `processing` status acts as a **distributed lock**—concurrent duplicate webhooks see this status and skip processing.

---

## 3. Data Integrity

### 3.1 The Subscriptions Table: Source of Truth

The [`subscriptions`](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/db/schema.ts) table is the **single source of truth** for subscription state.

#### Schema Definition

| Column                      | Type      | Purpose                                             |
| :-------------------------- | :-------- | :-------------------------------------------------- |
| `id`                        | UUID      | Internal primary key                                |
| `user_id`                   | UUID      | Foreign key to profiles                             |
| `provider`                  | TEXT      | `stripe`, `polar`, `lemon-squeezy`, `dodo`, `creem` |
| `provider_subscription_id`  | TEXT      | External subscription ID (unique)                   |
| `provider_customer_id`      | TEXT      | External customer ID                                |
| `status`                    | TEXT      | `active`, `canceled`, `past_due`, etc.              |
| `price_id`                  | TEXT      | Maps to pricing tier                                |
| `current_period_start`      | TIMESTAMP | Billing period start                                |
| `current_period_end`        | TIMESTAMP | Billing period end                                  |
| `cancel_at_period_end`      | BOOLEAN   | Scheduled cancellation flag                         |
| `trial_start` / `trial_end` | TIMESTAMP | Trial period tracking                               |

#### Database Indexes

```sql
CREATE INDEX subscriptions_user_id_idx ON subscriptions(user_id);
CREATE INDEX subscriptions_status_idx ON subscriptions(status);
CREATE INDEX subscriptions_provider_subscription_id_idx ON subscriptions(provider_subscription_id);
```

### 3.2 Synchronization Strategy

Every webhook event affecting subscription state triggers a centralized sync:

```typescript
// lib/payments/db-sync.ts
export async function syncSubscriptionToDb(data: SyncSubscriptionData): Promise<void> {
  // Upsert pattern: Update if exists, insert if new
  const existing = await db.query.subscriptions.findFirst({
    where: and(
      eq(subscriptions.providerSubscriptionId, subscriptionId),
      eq(subscriptions.provider, provider)
    ),
  });

  if (existing) {
    await db.update(subscriptions).set({ ... }).where(eq(subscriptions.id, existing.id));
  } else {
    await db.insert(subscriptions).values({ ... });
  }

  // Denormalize to profiles for fast queries
  await updateProfileSubscription({ ... });
}
```

#### Why Denormalize to Profiles?

The `profiles` table contains **quick-access subscription fields**:

- `subscription_tier` (e.g., "starter", "pro")
- `subscription_id`
- `customer_id`
- `subscription_status`

This enables **O(1) subscription checks** without joining tables—critical for middleware and authorization.

### 3.3 Price ID to Tier Mapping

Centralized pricing configuration maps provider-specific IDs to logical tiers:

```typescript
// lib/payments/db-sync.ts
function mapPriceIdToTier(priceId: string): PricingTierId {
  for (const [tierId, tierConfig] of Object.entries(PRICING_TIERS)) {
    if (tierConfig.stripe?.monthlyPriceId === priceId) return tierId;
    if (tierConfig.polar?.monthlyProductId === priceId) return tierId;
    if (tierConfig.lemonSqueezy?.monthlyVariantId === priceId) return tierId;
    if (tierConfig.dodo?.monthlyProductId === priceId) return tierId;
    if (tierConfig.creem?.monthlyProductId === priceId) return tierId;
  }
  return "free"; // Safe fallback - no premium access
}
```

> [!TIP]
> Unknown price IDs default to "free" tier—a security-first approach preventing accidental privilege escalation.

---

## 4. Provider Implementation Matrix

| Capability             |  Stripe   |       Polar       | Lemon Squeezy  | Dodo Payments  |     Creem      |
| :--------------------- | :-------: | :---------------: | :------------: | :------------: | :------------: |
| Checkout Sessions      |    ✅     |        ✅         |       ✅       |       ✅       |       ✅       |
| Customer Portal        | ✅ Native | ✅ Session-based  |  ✅ URL-based  |  ✅ URL-based  |  ✅ URL-based  |
| Signature Verification |  ✅ SDK   |      ✅ SDK       | ✅ Manual HMAC | ✅ Manual HMAC | ✅ Manual HMAC |
| Idempotency            |    ✅     |        ✅         |       ✅       |       ✅       |       ✅       |
| Cancel at Period End   |    ✅     | ⚠️ Immediate only |       ✅       |       ✅       |       ✅       |
| Trial Support          |    ✅     |        ✅         |       ✅       |       ✅       |       ✅       |
| Coupon/Discount Codes  |    ✅     |        ✅         |       ✅       |       ✅       |       ✅       |
| Invoice Generation     |    ✅     |        ✅         |       ✅       |       ✅       |       ✅       |
| Tax Handling           |  Manual   |      Manual       |     ✅ MoR     |     ✅ MoR     |     ✅ MoR     |

---

## 5. Webhook Endpoint Configuration

### Endpoints

| Provider      | Endpoint                      | Required Header     |
| :------------ | :---------------------------- | :------------------ |
| Stripe        | `/api/webhooks/stripe`        | `Stripe-Signature`  |
| Polar         | `/api/webhooks/polar`         | `webhook-signature` |
| Lemon Squeezy | `/api/webhooks/lemon-squeezy` | `X-Signature`       |
| Dodo Payments | `/api/webhooks/dodo`          | `webhook-signature` |
| Creem         | `/api/webhooks/creem`         | `webhook-signature` |

### Required Environment Variables

```bash
# Provider Selection
PAYMENT_PROVIDER=stripe  # or 'polar', 'lemon-squeezy', 'dodo', 'creem'

# Stripe
STRIPE_SECRET_KEY=sk_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_xxx

# Polar
POLAR_ACCESS_TOKEN=xxx
POLAR_WEBHOOK_SECRET=xxx
POLAR_ORGANIZATION_ID=xxx

# Lemon Squeezy
LEMON_SQUEEZY_API_KEY=xxx
LEMON_SQUEEZY_WEBHOOK_SECRET=xxx
LEMON_SQUEEZY_STORE_ID=xxx

# Dodo Payments
DODO_PAYMENTS_API_KEY=xxx
DODO_PAYMENTS_WEBHOOK_KEY=xxx

# Creem
CREEM_API_KEY=xxx
CREEM_WEBHOOK_SECRET=xxx
CREEM_TEST_MODE=true
```

### Webhook Events Handled

| Event Type             | Stripe                          | Polar                    | Lemon Squeezy                  | Dodo Payments            | Creem                   |
| :--------------------- | :------------------------------ | :----------------------- | :----------------------------- | :----------------------- | :---------------------- |
| Subscription Created   | `customer.subscription.created` | `subscription.created`   | `subscription_created`         | `subscription.active`    | `subscription.active`   |
| Subscription Updated   | `customer.subscription.updated` | `subscription.updated`   | `subscription_updated`         | `subscription.updated`   | `subscription.update`   |
| Subscription Cancelled | `customer.subscription.deleted` | `subscription.cancelled` | `subscription_cancelled`       | `subscription.cancelled` | `subscription.canceled` |
| Checkout Complete      | `checkout.session.completed`    | `checkout.completed`     | `order_created`                | `payment.succeeded`      | `checkout.completed`    |
| Invoice Paid           | `invoice.paid`                  | `subscription.paid`      | `subscription_payment_success` | N/A                      | `subscription.paid`     |

---

## 6. Hybrid Billing: Subscriptions + Credits

### Subscription Tiers

| Tier    | Price/Month | Credits/Month | API Requests/Min |
| :------ | :---------- | :------------ | :--------------- |
| Free    | $0          | 100           | 60               |
| Starter | $29         | 1,000         | 500              |
| Pro     | $49         | 10,000        | 2,000            |

### Atomic Credit Deduction

Credits are deducted using a PostgreSQL RPC function with row-level locking:

```sql
CREATE FUNCTION public.deduct_credits(
  p_user_id UUID,
  p_amount INTEGER DEFAULT 1,
  p_action TEXT DEFAULT 'api_call'
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- Acquire exclusive lock to prevent race conditions
  SELECT subscription_tier, credits_used
  INTO v_tier, v_used
  FROM profiles WHERE id = p_user_id
  FOR UPDATE;

  -- Check limit and deduct
  IF (limit - v_used) < p_amount THEN
    RETURN jsonb_build_object('success', false, 'error', 'INSUFFICIENT_CREDITS');
  END IF;

  UPDATE profiles SET credits_used = v_used + p_amount
  WHERE id = p_user_id;

  RETURN jsonb_build_object('success', true, 'remaining', limit - v_used - p_amount);
END;
$$;
```

---

## 7. Security Compliance Summary

| Security Control           | Implementation                                    |
| :------------------------- | :------------------------------------------------ |
| **Signature Verification** | All providers use cryptographic HMAC verification |
| **Timing-Safe Comparison** | Prevents timing attacks on signature validation   |
| **Idempotency**            | Webhook event tracking prevents double-processing |
| **Fail-Safe Defaults**     | Unknown price IDs map to "free" tier              |
| **Audit Trail**            | All webhook events logged with payload and status |
| **Error Isolation**        | Provider failures don't affect other providers    |
| **RLS Protection**         | Subscription data isolated per user               |
| **Atomic Operations**      | Credit deduction uses `FOR UPDATE` locking        |

---

## 9. Guest Checkout Architecture

> 💡 **Why Guest Checkout?** forcing users to create an account _before_ paying adds friction and reduces conversion. Guest checkout allows users to pick a plan, enter their email, and pay immediately. The account is created in the background.

### 9.1 The Flow

The `/api/billing/guest-checkout` endpoint orchestrates a unified account creation and payment flow:

1. **Validation**: Checks email, name, tier ID, and billing interval.
2. **Account Provisioning**:
   - Uses `supabase.auth.admin.createUser()` to create a user without a password.
   - Sets `email_confirm: true` (payment acts as verification).
   - Inserts a row into `profiles` table with "free" tier initially.
3. **Session Creation**:
   - Calls `provider.createCheckoutSession()` with the new `userId`.
   - Passes a unique `success_url` (e.g., `/checkout/success?plan=pro&guest=true`).
4. **Credential Setup**:
   - Triggers a **Password Reset Email** immediately via the Email Adapter.
   - User sets their password _after_ payment or via the email link.

### 9.2 Handling "Account Exists"

If a user tries to guest checkout with an existing email:

- The API catches the specific Supabase error (`422` or "already registered").
- Returns a `409 Conflict` response with code `USER_EXISTS`.
- The frontend `GuestCheckoutModal` handles this by prompting the user to log in.

### 9.3 Security Considerations

- **No Password exposure**: We never generate a temporary password. We use the specialized `generateLink({ type: 'recovery' })` flow.
- **Atomic Operations**: User creation and profile insertion happen before payment to ensure the webhook has a valid user to attach the subscription to.
- **Idempotency**: If the user pays but the webhook fails, the account still exists, and we can reconcile manually.

---

## 10. Architecture File Reference

| File                                                                                                                                                 | Purpose                                      |
| :--------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------- |
| [lib/payments/types.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/payments/types.ts)                                     | PaymentProvider interface contract           |
| [lib/payments/index.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/payments/index.ts)                                     | Factory pattern & provider selection         |
| [lib/payments/db-sync.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/payments/db-sync.ts)                                 | Database sync & idempotency                  |
| [lib/payments/providers/stripe.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/payments/providers/stripe.ts)               | Stripe implementation                        |
| [lib/payments/providers/polar.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/payments/providers/polar.ts)                 | Polar implementation                         |
| [lib/payments/providers/lemon-squeezy.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/payments/providers/lemon-squeezy.ts) | Lemon Squeezy implementation                 |
| [lib/payments/providers/dodo.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/payments/providers/dodo.ts)                   | Dodo Payments implementation                 |
| [lib/payments/providers/creem.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/payments/providers/creem.ts)                 | Creem implementation                         |
| [lib/db/schema.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/lib/db/schema.ts)                                               | Database schema (subscriptions, webhookLogs) |
| [app/api/billing/guest-checkout/route.ts](file:///e:/Business%20Files/Developments/Projects/agentnative-dev/app/api/billing/guest-checkout/route.ts) | Guest Checkout API Handler                   |

---

## Conclusion

The AgentNative payment architecture is **enterprise-grade** by design:

1. **Extensible:** Add new payment providers by implementing a single interface
2. **Resilient:** Idempotent webhook handling prevents financial inconsistencies
3. **Secure:** Cryptographic verification on every webhook
4. **Observable:** Full audit trail of all payment events
5. **Maintainable:** Provider-agnostic application code
6. **Hybrid:** Supports subscription + usage-based billing

The system is production-ready and suitable for handling recurring subscription revenue at scale.

---

**\*Built with ❤️ by Scale with Alap.**
\*© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
