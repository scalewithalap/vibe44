# 🔧 Backend Setup Guide

> **Target Audience:** Developers deploying AgentNative for the first time.
> **Time Required:** ~15 minutes (excluding account creation).
> **Prerequisite:** You’ve completed the [Getting Started](../GETTING_STARTED.md) guide and have the project running locally.

> 💡 **Architecture Overview:** This guide connects 6 external services:
> **Supabase** (database + auth) → **Payment Provider** (billing) → **Email Provider** (transactional emails) → **Gemini** (AI chat) → **Upstash** (rate limiting + background jobs) → **ElevenLabs** (voice, optional)
>
> Each service is **adapter-based**, meaning you choose ONE provider per category and configure only its variables. You don’t need all providers — just the ones you’ve chosen.

---

## Table of Contents

1. [Environment Variables](#step-1-environment-variables)
2. [Supabase Database Setup](#step-2-supabase-database-setup)
3. [Payment Provider Setup](#step-3-payment-provider-setup)
4. [Email Provider Setup](#step-4-email-provider-setup)
5. [AI & Background Jobs](#step-5-ai--background-jobs)
6. [Analytics (Universal Adapter)](#step-6-analytics-universal-adapter)
7. [Rate Limiting Setup](#step-7-rate-limiting-setup)
8. [Monitoring (Sentry)](#step-8-monitoring-sentry)
9. [Trigger.dev Setup](#step-9-triggerdev-setup)
10. [i18n Configuration](#step-10-i18n-configuration)
11. [Verification Checklist](#step-11-verification-checklist)
12. [Common Issues & Solutions](#common-issues--solutions)

---

## Step 1: Environment Variables

Copy the example file and **never commit `.env.local`** to version control.

```bash
cp .env.example .env.local
```

> [!CAUTION]
> Never commit your `.env.local` file. It's already in `.gitignore`.

### Core Variables

| Variable               | Example                 | Description                         |
| :--------------------- | :---------------------- | :---------------------------------- |
| `NEXT_PUBLIC_APP_URL`  | `http://localhost:3000` | Production:`https://yourdomain.com` |
| `NEXT_PUBLIC_APP_NAME` | `AgentNative`           | Displayed in emails and UI          |

### Supabase Variables

| Variable                               | Where to Find                   | Description                     |
| :------------------------------------- | :------------------------------ | :------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`             | Dashboard → Settings → API      | Project API URL                 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Dashboard → Settings → API      | New format:`sb_publishable_...` |
| `SUPABASE_SECRET_KEY`                  | Dashboard → Settings → API      | New format:`sb_secret_...`      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`        | Dashboard → Settings → API      | Legacy fallback                 |
| `SUPABASE_SERVICE_ROLE_KEY`            | Dashboard → Settings → API      | Legacy fallback                 |
| `DATABASE_URL`                         | Dashboard → Settings → Database | Use**Transaction** pooler mode  |

> [!NOTE]
> **Key Migration (June 2025+):** Supabase introduced `sb_publishable_...` and `sb_secret_...` keys as replacements for the legacy `anon` and `service_role` keys. AgentNative supports BOTH formats with automatic fallback. New projects should use the new format; existing projects can migrate at any time.

> [!CAUTION]
> **Security Rule:** Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. NEVER put secret keys (service*role, webhook secrets, API secrets) in `NEXT_PUBLIC*` variables. The naming convention is your security boundary.

---

## Step 2: Supabase Database Setup

### 2.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in.
2. Click **"New Project"**.
3. Configure:
   - **Project Name:** Your app name
   - **Database Password:** Generate and save securely
   - **Region:** Closest to your users
4. Wait for initialization (~2 min).

### 2.2 Get API Keys

Navigate to **Settings → API** and copy:

| Dashboard Field  | Environment Variable                   |
| :--------------- | :------------------------------------- |
| Project URL      | `NEXT_PUBLIC_SUPABASE_URL`             |
| anon/public key  | `NEXT_PUBLIC_SUPABASE_ANON_KEY`        |
| service_role key | `SUPABASE_SERVICE_ROLE_KEY`            |
| publishable key  | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| secret key       | `SUPABASE_SECRET_KEY`                  |

> [!WARNING]
> The `service_role` key bypasses RLS. Never expose it in client code.

### 2.3 Get Database Connection String

1. Navigate to **Settings → Database**.
2. Scroll to **Connection string**.
3. Select **Transaction** mode (required for serverless).
4. Replace `[YOUR-PASSWORD]` with your password.
5. Paste into `DATABASE_URL`.

### 2.4 Database Schema Overview

#### Core Tables

| Table                      | Description                                     |
| :------------------------- | :---------------------------------------------- |
| `profiles`                 | User profiles, subscription tier, role, credits |
| `subscriptions`            | Payment provider subscription sync              |
| `invoices`                 | Billing records for PDF generation              |
| `projects`                 | User projects                                   |
| `api_keys`                 | Developer API keys with scopes                  |
| `activity_logs`            | User activity audit trail                       |
| `notification_preferences` | Email notification settings                     |
| `waitlist_subscribers`     | Pre-launch waitlist                             |
| `contact_submissions`      | Contact form submissions (name, email, message) |

#### AI & Support Tables

| Table              | Description                                    |
| :----------------- | :--------------------------------------------- |
| `ai_conversations` | AI chat sessions with lazy creation            |
| `ai_messages`      | Individual chat messages                       |
| `support_tickets`  | Human support tickets (admins see all via RLS) |
| `ticket_replies`   | Ticket reply threads                           |
| `knowledge_base`   | RAG documents with vector embeddings (768 dim) |

> [!TIP]
> Real-time broadcasts are handled by `lib/realtime/broadcast.ts` which syncs messages to admin panel channels.

#### Organization Tables (RBAC)

| Table             | Description          |
| :---------------- | :------------------- |
| `organizations`   | Multi-tenant teams   |
| `org_members`     | Membership junction  |
| `org_invitations` | Pending team invites |

#### Affiliate Tables

| Table               | Description               |
| :------------------ | :------------------------ |
| `affiliates`        | Affiliate partners        |
| `referrals`         | Click/conversion tracking |
| `affiliate_payouts` | Payout records            |

#### Monitoring Tables

| Table            | Description                  |
| :--------------- | :--------------------------- |
| `webhook_logs`   | Webhook idempotency tracking |
| `api_usage_logs` | API request analytics        |

#### Auth Tables

| Table      | Description                                                    |
| :--------- | :------------------------------------------------------------- |
| `passkeys` | WebAuthn credential storage (public keys, counter, transports) |

#### Content & Legal Tables

| Table                      | Description                  |
| :------------------------- | :--------------------------- |
| `blog_posts`               | Blog CMS with SEO fields     |
| `legal_documents`          | AI-generated legal documents |
| `user_legal_consents`      | User consent tracking        |
| `waitlist_subscribers`     | Pre-launch waitlist          |
| `notification_preferences` | Email notification settings  |

### 2.5 Push the Database Schema

The schema is defined in `lib/db/schema.ts` using Drizzle ORM.

```bash
npm run db:push
```

**Success:** All tables created without errors. Verify in **Table Editor**.

> [!IMPORTANT]
> The `knowledge_base` table requires the `pgvector` extension. Supabase enables this by default, but verify it's active in **Database → Extensions**.

### 2.6 Understanding Row Level Security (RLS)

All tables have **RLS enabled by default**. This restricts data access at the database level.

**Key Policies:**

- `profiles`: Users can only access their own row
- `subscriptions`: Users see their own, admins see all
- `support_tickets`: Users see own, admins see all
- `webhook_logs`: Admins only
- `knowledge_base`: Authenticated users read active docs, admins manage

**To view/modify policies:**

1. Go to **Authentication → Policies** in Supabase.
2. Select a table to view its policies.

### 2.7 Security Headers (Pre-Configured)

Security headers are configured in `next.config.ts` - no action required.

| Header                    | Protection          |
| :------------------------ | :------------------ |
| `Content-Security-Policy` | XSS, code injection |
| `X-Frame-Options`         | Clickjacking        |
| `X-Content-Type-Options`  | MIME sniffing       |
| `Referrer-Policy`         | Information leakage |
| `Permissions-Policy`      | Feature abuse       |

---

## Step 3: Payment Provider Setup

> 💡 **Choose ONE Provider.** AgentNative uses the [Universal Payment Adapter](PAYMENT_ARCHITECTURE_AUDIT.md) pattern. You only configure the provider you’re using — the adapter handles the abstraction. All five providers support subscriptions, one-time payments, and webhooks.

| Feature                | Stripe                  | Polar                   | Lemon Squeezy           | Dodo Payments         | Creem                 |
| :--------------------- | :---------------------- | :---------------------- | :---------------------- | :-------------------- | :-------------------- |
| **Best For**           | Full control, scale     | Open-source, indie devs | Digital products, MoR   | Simple, Global        | Crypto + fiat, global |
| **Merchant of Record** | No (you handle tax)     | No (you handle tax)     | Yes (they handle tax)   | Yes (they handle tax) | Yes (they handle tax) |
| **Setup Effort**       | Medium (webhook config) | Low (simpler dashboard) | Low (simpler dashboard) | Low                   | Low (API key only)    |
| **Fees**               | 2.9% + 30¢              | 5% (covers hosting)     | 5% + payment processing | Competitive           | Competitive           |

Set `PAYMENT_PROVIDER` to one of: `stripe` | `polar` | `lemon-squeezy` | `dodo` | `creem`

### Stripe Setup

| Variable                             | Where to Find                               |
| :----------------------------------- | :------------------------------------------ |
| `STRIPE_SECRET_KEY`                  | Dashboard → Developers → API Keys           |
| `STRIPE_WEBHOOK_SECRET`              | Dashboard → Developers → Webhooks → Signing |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Dashboard → Developers → API Keys           |
| `STRIPE_STARTER_MONTHLY_PRICE_ID`    | Dashboard → Products → Price ID             |
| `STRIPE_STARTER_YEARLY_PRICE_ID`     | Dashboard → Products → Price ID             |
| `STRIPE_PRO_MONTHLY_PRICE_ID`        | Dashboard → Products → Price ID             |
| `STRIPE_PRO_YEARLY_PRICE_ID`         | Dashboard → Products → Price ID             |

**Webhook Setup:**

1. Go to **Stripe Dashboard → Developers → Webhooks**.
2. Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. For local development:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
4. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
5. Copy **Signing secret** to `STRIPE_WEBHOOK_SECRET`.

### Polar Setup

| Variable                | Where to Find                     |
| :---------------------- | :-------------------------------- |
| `POLAR_ACCESS_TOKEN`    | Dashboard → Settings → API        |
| `POLAR_WEBHOOK_SECRET`  | Dashboard → Webhooks              |
| `POLAR_ORGANIZATION_ID` | Dashboard → Organization Settings |
| `POLAR_STARTER_*`       | Dashboard → Products              |
| `POLAR_PRO_*`           | Dashboard → Products              |

**Webhook URL:** `https://yourdomain.com/api/webhooks/polar`

### Lemon Squeezy Setup

| Variable                       | Where to Find                   |
| :----------------------------- | :------------------------------ |
| `LEMON_SQUEEZY_API_KEY`        | Dashboard → Settings → API      |
| `LEMON_SQUEEZY_WEBHOOK_SECRET` | Dashboard → Settings → Webhooks |
| `LEMON_SQUEEZY_STORE_ID`       | Dashboard → Stores              |
| `LEMONSQUEEZY_STARTER_*`       | Dashboard → Products → Variants |
| `LEMONSQUEEZY_PRO_*`           | Dashboard → Products → Variants |

**Webhook URL:** `https://yourdomain.com/api/webhooks/lemon-squeezy`

**Events:** `subscription_created`, `subscription_updated`, `subscription_cancelled`, `order_created`

> [!CAUTION]
> Webhook secrets verify request authenticity. Never skip signature verification.

### Dodo Payments Setup

| Variable                    | Where to Find               |
| :-------------------------- | :-------------------------- |
| `DODO_PAYMENTS_API_KEY`     | Dashboard → Developer → API |
| `DODO_PAYMENTS_WEBHOOK_KEY` | Dashboard → Developer → API |
| `DODO_PAYMENTS_ENVIRONMENT` | `test_mode` or `live_mode`  |
| `DODO_STARTER_*`            | Dashboard → Products        |
| `DODO_PRO_*`                | Dashboard → Products        |

**Webhook URL:** `https://yourdomain.com/api/webhooks/dodo`

**Events:** `subscription.active`, `subscription.renewed`, `subscription.cancelled`, `payment.succeeded`

### Creem Setup

| Variable                            | Where to Find                       |
| :---------------------------------- | :---------------------------------- |
| `CREEM_API_KEY`                     | Dashboard → Developer → API Keys    |
| `CREEM_WEBHOOK_SECRET`              | Dashboard → Developer → Webhooks    |
| `CREEM_TEST_MODE`                   | `true` for test mode, omit for live |
| `CREEM_STARTER_MONTHLY_PRODUCT_ID`  | Dashboard → Products → Product ID   |
| `CREEM_STARTER_YEARLY_PRODUCT_ID`   | Dashboard → Products → Product ID   |
| `CREEM_STARTER_LIFETIME_PRODUCT_ID` | Dashboard → Products → Product ID   |
| `CREEM_PRO_MONTHLY_PRODUCT_ID`      | Dashboard → Products → Product ID   |
| `CREEM_PRO_YEARLY_PRODUCT_ID`       | Dashboard → Products → Product ID   |
| `CREEM_PRO_LIFETIME_PRODUCT_ID`     | Dashboard → Products → Product ID   |

**Webhook URL:** `https://yourdomain.com/api/webhooks/creem`

**Events:** `checkout.completed`, `subscription.active`, `subscription.paid`, `subscription.canceled`, `subscription.expired`, `subscription.paused`, `subscription.update`, `subscription.past_due`, `subscription.unpaid`

> [!TIP]
> Set `CREEM_TEST_MODE=true` to use `test-api.creem.io` during development. Creem is a Merchant of Record — they handle global tax compliance.

---

## Step 4: Email Provider Setup

> 💡 **Choose ONE Provider.** Both Postmark and Resend use the same adapter interface. Postmark has superior deliverability for transactional emails; Resend has a more modern DX and generous free tier.

Set `EMAIL_PROVIDER` to: `postmark` | `resend`

| Variable           | Description                     |
| :----------------- | :------------------------------ |
| `POSTMARK_API_KEY` | From Postmark server settings   |
| `RESEND_API_KEY`   | From Resend dashboard (re\_...) |
| `EMAIL_FROM`       | Sender:`noreply@yourdomain.com` |
| `EMAIL_FROM_NAME`  | Display name:`Your App`         |
| `EMAIL_REPLY_TO`   | Support reply address           |

**Email Templates (React Email):**

Templates are located in `lib/email/templates/`:

- `welcome.tsx` - New user welcome
- `password-reset.tsx` - Password reset link
- `subscription-confirmed.tsx` - Plan activation confirmation
- `payment-receipt.tsx` - Payment receipt / invoice
- `trial-expiring.tsx` - Trial expiration warning
- `contact-notification.tsx` - Admin: new contact submission

> 💡 **i18n:** All templates are fully internationalized. Sender functions accept a `locale` parameter and load content from `locales/emails/{locale}.ts` via `getEmailContent(locale)`. See the `/add-locale` workflow to add a new email language.

---

## Step 5: AI & Background Jobs

> 💡 **Costs:** Gemini API pricing is extremely competitive (≈$0.0375 per 1M tokens for flash-lite). For most SaaS products, monthly AI costs will be under $10 even with heavy usage. ElevenLabs is optional and only needed if you want text-to-speech.

### Google Gemini

| Variable         | Where to Find                                              |
| :--------------- | :--------------------------------------------------------- |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) |

**Models Used:**

- Chat: `gemini-2.5-flash-lite`
- Embeddings: `text-embedding-004` (requires v1 API)

### Upstash QStash (Background Jobs)

| Variable                     | Where to Find                  |
| :--------------------------- | :----------------------------- |
| `QSTASH_TOKEN`               | Upstash Console → QStash       |
| `QSTASH_CURRENT_SIGNING_KEY` | Upstash Console → Signing Keys |
| `QSTASH_NEXT_SIGNING_KEY`    | Upstash Console → Signing Keys |

---

## Step 6: Analytics (Universal Adapter)

> 💡 **Universal Analytics Adapter** — Switch between 9 analytics providers with a single env var. Mirrors the payment adapter's strategy pattern for zero-code provider switching.

**Provider Selection:**

Set `NEXT_PUBLIC_ANALYTICS_PROVIDER` in your `.env.local` to one of:

| Provider   | Env Var                          | Value       | Dashboard                                                   |
| :--------- | :------------------------------- | :---------- | :---------------------------------------------------------- |
| DataFast   | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `datafast`  | [datafa.st/dashboard](https://datafa.st/dashboard)          |
| Google GA4 | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `google`    | [analytics.google.com](https://analytics.google.com)        |
| Mixpanel   | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `mixpanel`  | [mixpanel.com](https://mixpanel.com/settings)               |
| PostHog    | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `posthog`   | [app.posthog.com](https://app.posthog.com/project/settings) |
| Plausible  | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `plausible` | [plausible.io/sites](https://plausible.io/sites)            |
| Pirsch     | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `pirsch`    | [dashboard.pirsch.io](https://dashboard.pirsch.io)          |
| Umami      | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `umami`     | Self-hosted or [cloud.umami.is](https://cloud.umami.is)     |
| Vercel     | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `vercel`    | [vercel.com/analytics](https://vercel.com/analytics)        |
| Vemetric   | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `vemetric`  | [vemetric.com](https://vemetric.com)                        |

**Provider-Specific Environment Variables:**

| Variable                          | Provider   | Where to Find                             |
| :-------------------------------- | :--------- | :---------------------------------------- |
| `NEXT_PUBLIC_DATAFAST_WEBSITE_ID` | DataFast   | DataFast Dashboard → Website ID           |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`   | Google GA4 | GA4 Admin → Data Streams → Stream ID      |
| `NEXT_PUBLIC_MIXPANEL_TOKEN`      | Mixpanel   | Mixpanel Settings → Project Token         |
| `NEXT_PUBLIC_POSTHOG_KEY`         | PostHog    | PostHog Project Settings → API Key        |
| `NEXT_PUBLIC_POSTHOG_HOST`        | PostHog    | PostHog instance URL (default: US)        |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`    | Plausible  | Your domain without `https://`            |
| `NEXT_PUBLIC_PIRSCH_CODE`         | Pirsch     | Pirsch Dashboard → Integration → Code     |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID`    | Umami      | Umami Dashboard → Website → Settings      |
| `NEXT_PUBLIC_UMAMI_HOST`          | Umami      | Umami instance URL (self-hosted or cloud) |
| `NEXT_PUBLIC_VEMETRIC_TOKEN`      | Vemetric   | Vemetric Dashboard → Website → Token      |

**Architecture:**

```
lib/analytics/
├── types.ts              # AnalyticsAdapter interface, provider types
├── index.ts              # Factory + 10 pre-built event helpers
├── api-usage.ts          # API usage analytics service
└── providers/
    ├── datafast.ts        # DataFast adapter
    ├── google.ts          # GA4 adapter
    ├── mixpanel.ts        # Mixpanel adapter
    ├── posthog.ts         # PostHog adapter
    ├── plausible.ts       # Plausible adapter
    ├── pirsch.ts          # Pirsch adapter (CDN)
    ├── umami.ts           # Umami adapter (CDN)
    ├── vercel.ts          # Vercel Analytics adapter (npm)
    └── vemetric.ts        # Vemetric adapter (npm)
```

**Pre-Built Event Tracking:**

AgentNative includes 10 pre-built analytics events in `lib/analytics/index.ts`:

| Function              | Event Name          | When to Use                        |
| :-------------------- | :------------------ | :--------------------------------- |
| `trackSignup()`       | `signup`            | After successful registration      |
| `trackLogin()`        | `login`             | After successful authentication    |
| `trackCheckout()`     | `initiate_checkout` | When user starts checkout          |
| `trackPurchase()`     | `purchase`          | After successful payment           |
| `trackSubscription()` | `subscription`      | On subscription activation         |
| `trackNewsletter()`   | `newsletter_signup` | Newsletter form submission         |
| `trackCTA()`          | `cta_click`         | Button/link click tracking         |
| `trackFeature()`      | `feature_used`      | Feature usage tracking             |
| `trackPageView()`     | `pageview`          | Manual pageviews (auto by default) |
| `trackError()`        | `error`             | Client-side error tracking         |

Additionally, `identifyUser()` and `resetAnalytics()` are available for user identification (supported by Mixpanel, PostHog, GA4, Umami, and Vemetric).

> [!NOTE]
> The `AnalyticsProvider` component in the root layout automatically tracks page views on route changes. The `trackPageView()` helper is only needed for special cases.

---

## Step 7: Rate Limiting Setup

### Upstash Redis

| Variable                   | Where to Find              |
| :------------------------- | :------------------------- |
| `UPSTASH_REDIS_REST_URL`   | Upstash Console → Redis    |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Console → REST API |

**Rate Limits by Tier:**

| Tier    | Requests/min | Credits/month |
| :------ | :----------- | :------------ |
| Free    | 60           | 100           |
| Starter | 500          | 1,000         |
| Pro     | 2,000        | 10,000        |

> [!WARNING]
> **Circuit Breaker Behavior:** When a user hits the rate limit 5 times within 5 minutes, their IP is banned for 1 hour. This is intentional — it protects your Supabase database from credential-stuffing and brute-force attacks. Legitimate users will never hit this unless their client code has a retry loop bug.

---

## Step 8: Monitoring (Sentry)

> 💡 **Why Sentry?** Sentry provides error tracking, session replay, and performance monitoring. The tunnel route (`/monitoring`) bypasses ad blockers so you never lose error data.

| Variable                 | Where to Find                             |
| :----------------------- | :---------------------------------------- |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry Dashboard → Settings → Client Keys |
| `SENTRY_AUTH_TOKEN`      | Sentry Dashboard → Auth Tokens            |
| `SENTRY_ORG`             | Your Sentry organization slug             |
| `SENTRY_PROJECT`         | Your Sentry project slug                  |

**Pre-Configured Features:**

- Source map upload on build for readable stack traces
- Session replay (`replaysOnErrorSampleRate: 1.0`) — full replay on errors
- Tunnel route at `/monitoring` to bypass ad blockers
- 38+ server action catch blocks instrumented with `Sentry.captureException()`

---

## Step 9: Trigger.dev Setup

> 💡 **Background Tasks:** Trigger.dev runs durable background tasks with automatic retries. 5 tasks are pre-built: 3 cron jobs + 2 event-triggered tasks.

| Variable             | Where to Find                                            |
| :------------------- | :------------------------------------------------------- |
| `TRIGGER_SECRET_KEY` | [Trigger.dev Dashboard](https://trigger.dev/) → Settings |

**Pre-Built Tasks:**

| Task                       | Type  | Schedule                       |
| :------------------------- | :---- | :----------------------------- |
| `cleanup-expired-sessions` | Cron  | Daily — remove stale sessions  |
| `reset-monthly-usage`      | Cron  | 1st of month — reset credits   |
| `send-email-digest`        | Cron  | Weekly — activity summary      |
| `trial-expiring`           | Event | 3 days before trial ends       |
| `subscription-reminder`    | Event | On subscription status changes |

Tasks are in the `trigger/` directory. View runs and logs in the Trigger.dev dashboard.

---

## Step 10: i18n Configuration

> 💡 **Opt-In:** i18n is gated by `config.features.i18n` in `lib/config.ts`. Set it to `true` to enable the locale switcher.

No environment variables are required. The i18n system uses `next-intl` with TypeScript catalogs:

```
locales/frontend/
├── en.ts    # English (default, with JSDoc comments)
├── es.ts    # Spanish
└── fr.ts    # French
```

**To enable:** Set `features.i18n: true` in `lib/config.ts`. The locale switcher appears in the header automatically.

**To add a language:** Follow `.agent/workflows/add-locale.md` — covers UI catalogs, email catalogs, and verification.

---

## Step 11: Verification Checklist

### ✅ Environment Variables

```bash
cat .env.local | head -20
```

### ✅ Database Connection

```bash
npm run db:push
```

**Success:** Tables created, no errors.
**Failure:** Check `DATABASE_URL` format and password.

### ✅ Application Startup

```bash
npm run dev
```

1. Open `http://localhost:3000`.
2. Sign up with a test email.
3. Verify user appears in Supabase → **Authentication → Users**.

### ✅ Health Check

```bash
curl http://localhost:3000/api/health
```

**Success:** Returns JSON with `status: "healthy"` and all service checks.

### ✅ Payment Flow

1. Set `PAYMENT_PROVIDER` and configure API keys.
2. Navigate to billing/pricing page.
3. Attempt test checkout:
   - **Stripe:** Use `4242 4242 4242 4242`
   - **Polar:** Use test mode
   - **Lemon Squeezy:** Use test mode
   - **Dodo Payments:** Use test mode

**Success:** Checkout redirects to payment provider.

### ✅ Webhook Verification

1. Complete a test purchase.
2. Check server logs for webhook activity.
3. Verify record in `subscriptions` table.
4. Verify `webhook_logs` entry shows `status: 'success'`.

**Success:** Subscription synced to database with idempotency.

### ✅ E2E Tests

Run the Playwright E2E test suite to verify all integrations:

```bash
npm run test:e2e
```

| Test File            | Coverage                                       |
| :------------------- | :--------------------------------------------- |
| `admin.spec.ts`      | Admin access control (7 routes), API endpoints |
| `auth.spec.ts`       | Login, signup, magic link flows                |
| `billing.spec.ts`    | Subscription, credits, checkout redirect       |
| `checkout.spec.ts`   | Payment flow, success/cancel states            |
| `org-invite.spec.ts` | Team invitations, member management            |

**Success:** All tests pass without failures.

---

## Common Issues & Solutions

| Issue                                   | Solution                                               |
| :-------------------------------------- | :----------------------------------------------------- |
| **"Invalid API key"**                   | Verify keys match dashboard exactly                    |
| **"Missing tables"**                    | Run `npm run db:push` or execute `supabase/schema.sql` |
| **"RLS policy error"**                  | Ensure authenticated requests; check policies          |
| **"Webhook signature failed"**          | Update `*_WEBHOOK_SECRET` with correct signing secret  |
| **"Database connection refused"**       | Use Transaction pooler mode; verify password           |
| **"pgvector not found"**                | Enable extension in Supabase → Database → Extensions   |
| **"Embedding dimension mismatch"**      | Ensure embedding column is `vector(768)`               |
| **"Rate limit exceeded"**               | Wait for reset or check Redis config                   |
| **"401 Invalid Link" (Password Reset)** | Verify `/auth/callback` exchanges code server-side     |

---

## Going to Production

### Pre-Launch Checklist

- [ ] Configure email templates in provider dashboard
- [ ] Set production environment variables (all `NEXT_PUBLIC_*` URLs, webhook secrets)
- [ ] Enable production webhooks with your public domain
- [ ] Test end-to-end payment flow in production
- [ ] Configure custom domain in Supabase (optional)
- [ ] Review [Security Audit](SECURITY_AUDIT.md) before launch
- [ ] Set up monitoring (see [Troubleshooting Guide](TROUBLESHOOTING_GUIDE.md))
- [ ] Verify docs render at `/docs` (19-page Nextra documentation site)
- [ ] Complete the full [Launch Checklist](/docs/launch-checklist) (7 phases, 60+ items)
- [ ] Remove mock data (see below)

### Removing Mock Data

> 💡 **Why mock data exists:** AgentNative ships with mock data so the dashboard looks fully populated out of the box. The system uses a single boolean flag (`USE_MOCK_DATA`) as a fallback — when database queries return empty results, mock data fills the void. As real users sign up, mock data becomes irrelevant.

#### Quick Disable

```typescript
// lib/mock-data.ts — Change this:
export const USE_MOCK_DATA = true;
// To this:
export const USE_MOCK_DATA = false;
```

This instantly stops all dashboard components from falling back to mock data.

> [!WARNING]
> Disabling mock data shows empty states if no real data exists. Ensure your database has been seeded or has real user activity.

#### Files Using Mock Data

| File                                      | Mock Source          | Purpose                  |
| :---------------------------------------- | :------------------- | :----------------------- |
| `app/(protected)/dashboard/page.tsx`      | `MOCK_METRICS`       | Dashboard overview stats |
| `app/(protected)/dashboard/page.tsx`      | `MOCK_SALES`         | Recent sales list        |
| `app/(protected)/dashboard/page.tsx`      | `MOCK_REVENUE_DATA`  | Revenue chart data       |
| `app/(protected)/dashboard/page.tsx`      | `MOCK_ACTIVITY_DATA` | Activity chart data      |
| `components/dashboard/recent-sales.tsx`   | `MOCK_SALES`         | Sales list fallback      |
| `components/dashboard/overview-stats.tsx` | `MOCK_METRICS`       | Stats cards fallback     |

#### Step-by-Step Removal

In each file above, find the mock data fallback pattern:

```typescript
// FIND this pattern:
if (USE_MOCK_DATA && data.length === 0) {
  return MOCK_DATA;
}
// REPLACE with:
return data || [];
```

For metrics specifically, replace with zero-value defaults:

```typescript
const metrics = metricsProp || {
  totalRevenue: 0,
  totalUsers: 0,
  totalSales: 0,
  activeNow: 0,
};
```

Once all references are removed, delete the mock data file:

```bash
rm lib/mock-data.ts
```

#### Verification

- [ ] Dashboard shows "No data yet" cards when no users exist
- [ ] Recent Sales shows "No transactions yet" message
- [ ] Charts show empty state (not broken/blank)
- [ ] No console errors related to undefined data
- [ ] `npm run type-check` passes
- [ ] `npm run build` passes

#### Rollback

```bash
# Re-enable from git if you deleted the file:
git checkout HEAD -- lib/mock-data.ts
# Then set USE_MOCK_DATA = true
```

---

**_Built with ❤️ by Scale with Alap.
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)_**
