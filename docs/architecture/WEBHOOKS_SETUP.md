# 🔗 Webhook Setup

> Configure payment provider webhooks for real-time events. Each provider needs a URL, specific events, and a signing secret.

## Webhook URLs

Replace `<YOUR_DOMAIN>` with your production domain. For local dev, use ngrok or Stripe CLI.

| Provider      | URL                                                  |
| :------------ | :--------------------------------------------------- |
| Stripe        | `https://<YOUR_DOMAIN>/api/webhooks/stripe`        |
| Polar         | `https://<YOUR_DOMAIN>/api/webhooks/polar`         |
| Lemon Squeezy | `https://<YOUR_DOMAIN>/api/webhooks/lemon-squeezy` |
| Dodo Payments | `https://<YOUR_DOMAIN>/api/webhooks/dodo`          |
| Creem         | `https://<YOUR_DOMAIN>/api/webhooks/creem`         |

---

## 1. Stripe

**Events:**

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

**After setup:** Copy Webhook Signing Secret (`whsec_...`) → `STRIPE_WEBHOOK_SECRET`

**Local:** `stripe listen --forward-to localhost:3000/api/webhooks/stripe`

---

## 2. Polar

**Events:**

- `checkout.created`
- `checkout.updated`
- `order.created`
- `subscription.created`
- `subscription.updated`
- `subscription.canceled`
- `subscription.active`

**After setup:** Copy Webhook Secret → `POLAR_WEBHOOK_SECRET`

---

## 3. Lemon Squeezy

**Events:**

- `order_created`
- `subscription_created`
- `subscription_updated`
- `subscription_cancelled`
- `subscription_resumed`
- `subscription_expired`
- `subscription_payment_success`
- `subscription_payment_failed`

**After setup:** Copy Webhook Secret → `LEMON_SQUEEZY_WEBHOOK_SECRET`

---

## 4. Dodo Payments

**Events:**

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

**After setup:** Copy Webhook Secret → `DODO_PAYMENTS_WEBHOOK_KEY`

---

## 5. Creem

**Events:**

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

**After setup:** Copy Webhook Secret → `CREEM_WEBHOOK_SECRET`

---

## ✅ Universal Checklist

1. **URL** — Must end with correct provider name: `stripe`, `polar`, `lemon-squeezy`, `dodo`, or `creem`
2. **Events** — Select only listed events. Unhandled events are ignored but cause unnecessary `webhook_logs` lookups
3. **Secret** — Signing secret must be in `.env.local` with the correct var name
4. **Access** — Server must be internet-accessible (ngrok for local)
5. **Headers** — Polar and Dodo require `webhook-id`, `webhook-timestamp`, `webhook-signature` for HMAC. Handler passes full headers automatically

---

***Built with* ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
