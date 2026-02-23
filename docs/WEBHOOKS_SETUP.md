# Payment Provider Webhook Setup Guide

Based on the [PAYMENTS.md](../../../docs/PAYMENTS.md) documentation and the webhook event listeners implemented in the `lib/payments/providers/` folder, here is the complete guide to configuring webhooks in each payment provider's dashboard.

> **Note on Webhook URL:** Replace `<YOUR_APP_URL>` with your actual production or staging domain (e.g., `https://my-saas.com`). In local development, use tools like Ngrok or Stripe CLI to expose your local server.

---

## 1. Stripe

**Webhook Endpoint URL:**  
`https://<YOUR_APP_URL>/api/webhooks/stripe`

**Events to Listen For:**

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

**After Setup:**
Copy the Webhook Signing Secret (`whsec_...`) and add it to your `.env.local` as `STRIPE_WEBHOOK_SECRET`.

---

## 2. Polar

**Webhook Endpoint URL:**  
`https://<YOUR_APP_URL>/api/webhooks/polar`

**Events to Listen For:**

- `checkout.created`
- `checkout.updated`
- `order.created`
- `subscription.created`
- `subscription.updated`
- `subscription.canceled`
- `subscription.active`

**After Setup:**
Copy the Webhook Secret and add it to your `.env.local` as `POLAR_WEBHOOK_SECRET`.

---

## 3. Lemon Squeezy

**Webhook Endpoint URL:**  
`https://<YOUR_APP_URL>/api/webhooks/lemon-squeezy`

**Events to Listen For:**

- `order_created`
- `subscription_created`
- `subscription_updated`
- `subscription_cancelled`
- `subscription_resumed`
- `subscription_expired`
- `subscription_payment_success`
- `subscription_payment_failed`

**After Setup:**
Copy the generated Webhook Secret and add it to your `.env.local` as `LEMON_SQUEEZY_WEBHOOK_SECRET`.

---

## 4. Dodo Payments

**Webhook Endpoint URL:**  
`https://<YOUR_APP_URL>/api/webhooks/dodo`

**Events to Listen For:**

- `payment.succeeded`
- `payment.failed`
- `subscription.active`
- `subscription.renewed`
- `subscription.plan_changed`
- `subscription.updated`
- `subscription.cancelled`
- `subscription.failed`
- `subscription.expired`
- `subscription.on_hold`

**After Setup:**
Copy the Webhook Secret and add it to your `.env.local` as `DODO_PAYMENTS_WEBHOOK_KEY`.

---

## 5. Creem

**Webhook Endpoint URL:**  
`https://<YOUR_APP_URL>/api/webhooks/creem`

**Events to Listen For:**

- `checkout.completed`
- `subscription.active`
- `subscription.trialing`
- `subscription.paid`
- `subscription.canceled`
- `subscription.expired`
- `subscription.paused`
- `subscription.update`
- `subscription.past_due`
- `subscription.unpaid`

**After Setup:**
Copy the Webhook Secret and add it to your `.env.local` as `CREEM_WEBHOOK_SECRET`.

---

## Universal Checklist for All Providers

1. Ensure the webhook URL ends with the correct provider name: _(stripe, polar, lemon-squeezy, dodo, or creem)_.
2. Select ONLY the events listed above. Selecting unnecessary events works because the system ignores unhandled ones, but causes unnecessary database reads (`isWebhookEventProcessed` idempotency checks).
3. Ensure the corresponding webhook secret from the dashboard has been added to your `.env.local`.
4. Ensure your server is running (`npm run dev`) and accessible to the internet if testing webhooks locally.
5. The centralized webhook handler passes the **full HTTP headers** to each provider — providers like Polar and Dodo require multiple headers (`webhook-id`, `webhook-timestamp`, `webhook-signature`) for HMAC verification.
