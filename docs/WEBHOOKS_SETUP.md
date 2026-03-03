# Webhook Setup

> Configure payment provider webhooks to receive real-time events. Each provider needs a webhook URL, specific events, and a signing secret.

## Webhook URLs

Replace `<YOUR_DOMAIN>` with your production domain. For local development, use tools like ngrok or the Stripe CLI.

| Provider      | Webhook URL                                        |
| :------------ | :------------------------------------------------- |
| Stripe        | `https://<YOUR_DOMAIN>/api/webhooks/stripe`        |
| Polar         | `https://<YOUR_DOMAIN>/api/webhooks/polar`         |
| Lemon Squeezy | `https://<YOUR_DOMAIN>/api/webhooks/lemon-squeezy` |
| Dodo Payments | `https://<YOUR_DOMAIN>/api/webhooks/dodo`          |
| Creem         | `https://<YOUR_DOMAIN>/api/webhooks/creem`         |

---

## 1. Stripe

**Events to listen for:**

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

**After setup:** Copy the Webhook Signing Secret (`whsec_...`) → add to `.env.local` as `STRIPE_WEBHOOK_SECRET`.

**Local testing:**

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

---

## 2. Polar

**Events to listen for:**

- `checkout.created`
- `checkout.updated`
- `order.created`
- `subscription.created`
- `subscription.updated`
- `subscription.canceled`
- `subscription.active`

**After setup:** Copy the Webhook Secret → add to `.env.local` as `POLAR_WEBHOOK_SECRET`.

---

## 3. Lemon Squeezy

**Events to listen for:**

- `order_created`
- `subscription_created`
- `subscription_updated`
- `subscription_cancelled`
- `subscription_resumed`
- `subscription_expired`
- `subscription_payment_success`
- `subscription_payment_failed`

**After setup:** Copy the Webhook Secret → add to `.env.local` as `LEMON_SQUEEZY_WEBHOOK_SECRET`.

---

## 4. Dodo Payments

**Events to listen for:**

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

**After setup:** Copy the Webhook Secret → add to `.env.local` as `DODO_PAYMENTS_WEBHOOK_KEY`.

---

## 5. Creem

**Events to listen for:**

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

**After setup:** Copy the Webhook Secret → add to `.env.local` as `CREEM_WEBHOOK_SECRET`.

---

## Universal Checklist

After configuring any provider:

1. **URL format** — Endpoint must end with the correct provider name: `stripe`, `polar`, `lemon-squeezy`, `dodo`, or `creem`
2. **Events** — Select only the events listed above. Unhandled events are ignored but cause unnecessary `webhook_logs` lookups
3. **Secret** — Webhook signing secret must be added to `.env.local` with the correct env var name
4. **Accessibility** — Server must be running and accessible to the internet (use ngrok for local testing)
5. **Headers** — Polar and Dodo require multiple headers (`webhook-id`, `webhook-timestamp`, `webhook-signature`) for HMAC verification. The webhook handler passes the full HTTP headers to each provider automatically

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
