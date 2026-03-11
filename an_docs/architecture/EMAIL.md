# 📧 Email

> Universal Email Adapter — 2 providers, 7 typed templates, i18n in 3 languages, background job safeguards.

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

Switch providers with one env var. Zero code changes.

---

## 📦 Providers

| Provider | Env Value    | Batch Limit | Key Feature                                       |
| :------- | :----------- | :---------- | :------------------------------------------------ |
| Postmark | `postmark` | 500/request | Deliverability-focused, auto-chunking             |
| Resend   | `resend`   | —          | Developer-friendly,`Promise.allSettled` metrics |

> Postmark auto-chunks batches exceeding 500 and processes sequentially. No multiple tags per message — warning logged.

---

## ⚙️ Configuration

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

---

## 🔒 Type Safety

`EmailTemplateType` — strict union, not open `string`:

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

Typos caught at compile time.

---

## 📋 Templates

| Template                  | Trigger             | Content                       |
| :------------------------ | :------------------ | :---------------------------- |
| `welcome`               | Post-signup         | Welcome + getting started CTA |
| `password-reset`        | Forgot password     | Reset link                    |
| `magic-link`            | Magic link login    | Login link                    |
| `org-invite`            | Team invitation     | Accept invite CTA             |
| `ticket-notification`   | Support update      | Reply notification            |
| `trial-expiring`        | Trial nearing end   | Upgrade CTA                   |
| `subscription-reminder` | Renewal approaching | Renewal info                  |
| `email-digest`          | Weekly summary      | Activity digest               |

---

## 🌐 i18n Content

```
locales/emails/
├── en.ts   # English (source of truth)
├── es.ts   # Spanish
└── fr.ts   # French
```

```typescript
import { getEmailContent } from "@/locales/emails";
const content = getEmailContent("welcome", "es");
```

---

## 💻 Usage

```typescript
import { sendEmail } from "@/lib/email";

await sendEmail({
  to: "user@example.com",
  template: "welcome",
  data: { name: "John", locale: "en" },
});
```

---

## 🔔 Notification Preferences

Settings → Notifications:

| Setting          | Column               | Default  |
| :--------------- | :------------------- | :------- |
| Marketing emails | `marketing_emails` | `true` |
| Security alerts  | `security_emails`  | `true` |

Stored in `notification_preferences`. All send functions respect these.

---

## 📋 Background Safeguards

| Safeguard          | Implementation                                           |
| :----------------- | :------------------------------------------------------- |
| XSS prevention     | `escapeHtml()` sanitizes `user.fullName` before HTML |
| Validated delivery | `result.value.success` checked before stats            |
| Dynamic pricing    | Plan names from `getPricingTier()`, never hardcoded    |

---

## ➕ Adding a Template

Follow `.agent/workflows/add-email-template.md`:

1. Define content in `locales/emails/{en,es,fr}.ts` (all 3 languages)
2. Add to `EmailTemplateType` union
3. Create rendering function in `lib/email/templates/`
4. Trigger from Server Action or background job

---

***Built with* ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
