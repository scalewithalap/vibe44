# Email

> Universal Email Adapter, templates, SMTP configuration, and i18n email content.

## Overview

AgentNative uses a **Universal Email Adapter** (strategy pattern) — switch providers by changing one env var.

```typescript
import { sendEmail } from "@/lib/email";
await sendEmail({
  to: "user@example.com",
  template: "welcome",
  data: { name: "John", locale: "en" },
});
```

## Supported Providers

| Provider | Env Value  | Key Feature                                 |
| :------- | :--------- | :------------------------------------------ |
| Postmark | `postmark` | Deliverability-focused, recommended default |
| Resend   | `resend`   | Developer-friendly, React email templates   |

> **Batch Limit:** Postmark's `sendBatch()` API caps at **500 emails per request**. The Postmark provider in `lib/email/providers/postmark.ts` automatically chunks larger batches and processes them sequentially to stay within limits. Resend's `sendBatch` includes precise `Promise.allSettled` mapping metrics for tracking delivery results per recipient.

> **Tag Warning:** Postmark does not support multiple tags in its payload. A warning block in `lib/email/providers/postmark.ts` flags operations containing multiple tags.

### Type Safety

`EmailTemplateType` is a **strict union** of 7 specific template names (`"welcome" | "verification" | "password-reset" | "magic-link" | "org-invite" | "ticket-notification" | "trial-expiring"`) — not an open `string`. This prevents typos and ensures compile-time validation when sending emails.

## Configuration

```bash
# .env.local
EMAIL_PROVIDER=postmark  # or: resend

# Postmark
POSTMARK_API_KEY=...

# Resend (alternative)
RESEND_API_KEY=re_...

# Shared settings
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=Your App
EMAIL_REPLY_TO=support@yourdomain.com
```

## Email Templates

| Template                | Trigger               | Content                              |
| :---------------------- | :-------------------- | :----------------------------------- |
| `welcome`               | Post-signup           | Welcome message, getting started CTA |
| `password-reset`        | Forgot password       | Reset link                           |
| `magic-link`            | Magic link login      | Login link                           |
| `org-invite`            | Team invitation       | Accept invite CTA                    |
| `ticket-notification`   | Support ticket update | Reply notification                   |
| `trial-expiring`        | Trial nearing end     | Upgrade CTA                          |
| `subscription-reminder` | Renewal approaching   | Renewal info                         |
| `email-digest`          | Weekly summary        | Activity digest                      |

## i18n Email Content

Email content is localized via `locales/emails/`:

```
locales/emails/
├── en.ts   # English email templates
├── es.ts   # Spanish email templates
└── fr.ts   # French email templates
```

```typescript
import { getEmailContent } from "@/locales/emails";

const content = getEmailContent("welcome", "es");
// Returns Spanish version of the welcome email
```

## Activity Emails & Notifications

Users control their email preferences via the notification settings panel in `/dashboard/settings`:

| Setting          | Column             | Default |
| :--------------- | :----------------- | :------ |
| Marketing emails | `marketing_emails` | `true`  |
| Security alerts  | `security_emails`  | `true`  |

These preferences are stored in the `notification_preferences` table and respected by all email-sending functions.

## Adding a New Email Template

Follow the [add-email-template workflow](../.agent/workflows/add-email-template.md):

1. Define the template content in `locales/emails/{lang}.ts` (all 3 languages)
2. Create a function in `lib/email/templates.ts` that renders the template
3. Trigger the email from the appropriate Server Action or background task

## Background Email Handlers

Trial-expiring, subscription-reminder, and email-digest background handlers (both QStash and Trigger.dev) include the following safeguards:

- **XSS Prevention** — `escapeHtml()` utility sanitizes `user.fullName` before injecting into raw HTML email templates
- **Validated Delivery** — `sendEmail` results are checked with `result.value.success` validation before recording stats, preventing "invisible failures" where failed sends are logged as successful
- **Dynamic Pricing** — Plan names and features are dynamically resolved from `getPricingTier()` using `user.subscriptionTier ?? getDefaultTierId()` — no hardcoded "Pro" or feature strings

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
