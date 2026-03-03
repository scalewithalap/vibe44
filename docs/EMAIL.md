# Email

> Universal Email Adapter with 2 providers, 7 typed templates, i18n content in 3 languages, and background job safeguards.

## How It Works

```
Application Code
    ↓
sendEmail({ to, template, data })     ← reads EMAIL_PROVIDER env var
    ↓
Returns Postmark | Resend implementation
    ↓
Both implement the same interface
```

Switch providers by changing one env var. Zero code changes.

## Providers

| Provider | Env Value  | Batch Limit | Key Feature                                      |
| :------- | :--------- | :---------- | :----------------------------------------------- |
| Postmark | `postmark` | 500/request | Deliverability-focused, auto-chunking            |
| Resend   | `resend`   | —           | Developer-friendly, `Promise.allSettled` metrics |

> **Postmark batch limit:** The Postmark provider in `lib/email/providers/postmark.ts` automatically chunks batches exceeding 500 emails and processes them sequentially. Postmark does not support multiple tags per message — a warning is logged if attempted.

## Configuration

```bash
# .env.local
EMAIL_PROVIDER=postmark  # or: resend

# Postmark
POSTMARK_API_KEY=...

# Resend
RESEND_API_KEY=re_...

# Shared
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=Your App
EMAIL_REPLY_TO=support@yourdomain.com
```

## Type Safety

`EmailTemplateType` is a strict union — not an open `string`:

```typescript
type EmailTemplateType =
  | "welcome"
  | "verification"
  | "password-reset"
  | "magic-link"
  | "org-invite"
  | "ticket-notification"
  | "trial-expiring";
```

Typos in template names are caught at compile time.

## Templates

| Template                | Trigger               | Content                               |
| :---------------------- | :-------------------- | :------------------------------------ |
| `welcome`               | Post-signup           | Welcome message + getting started CTA |
| `password-reset`        | Forgot password       | Reset link                            |
| `magic-link`            | Magic link login      | Login link                            |
| `org-invite`            | Team invitation       | Accept invite CTA                     |
| `ticket-notification`   | Support ticket update | Reply notification                    |
| `trial-expiring`        | Trial nearing end     | Upgrade CTA                           |
| `subscription-reminder` | Renewal approaching   | Renewal info                          |
| `email-digest`          | Weekly summary        | Activity digest                       |

## i18n Email Content

Email content is localized in `locales/emails/`:

```
locales/emails/
├── en.ts   # English (source of truth)
├── es.ts   # Spanish
└── fr.ts   # French
```

```typescript
import { getEmailContent } from "@/locales/emails";

const content = getEmailContent("welcome", "es");
// Returns Spanish version of the welcome email
```

## Usage

```typescript
import { sendEmail } from "@/lib/email";

await sendEmail({
  to: "user@example.com",
  template: "welcome",
  data: { name: "John", locale: "en" },
});
```

## Notification Preferences

Users control email preferences via Dashboard → Settings → Notifications:

| Setting          | Column             | Default |
| :--------------- | :----------------- | :------ |
| Marketing emails | `marketing_emails` | `true`  |
| Security alerts  | `security_emails`  | `true`  |

Stored in the `notification_preferences` table. All email-sending functions respect these preferences.

## Background Email Handlers

Trial-expiring, subscription-reminder, and email-digest background jobs (both QStash and Trigger.dev) include these safeguards:

| Safeguard          | Implementation                                                                    |
| :----------------- | :-------------------------------------------------------------------------------- |
| XSS prevention     | `escapeHtml()` sanitizes `user.fullName` before HTML injection                    |
| Validated delivery | `result.value.success` checked before recording stats (no false-positive logging) |
| Dynamic pricing    | Plan names resolved from `getPricingTier()` using user's tier, never hardcoded    |

## Adding a New Template

Follow `.agent/workflows/add-email-template.md`:

1. Define content in `locales/emails/{en,es,fr}.ts` (all 3 languages)
2. Add the template name to `EmailTemplateType` union
3. Create rendering function in `lib/email/templates/`
4. Trigger from the appropriate Server Action or background job

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
