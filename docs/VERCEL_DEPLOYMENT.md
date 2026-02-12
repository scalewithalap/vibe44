# Deploy to Vercel

> **The recommended way to deploy AgentNative for best Next.js performance.**
> **Time Required:** ~10 minutes (first deploy) | ~2 minutes (subsequent deploys)
> **Prerequisite:** Complete [Backend Setup](../BACKEND_SETUP.md) first — you’ll need the env vars.

> 💡 **Why Vercel?** Vercel built Next.js. Their edge network, serverless functions, and build pipeline are purpose-built for the App Router. You get automatic ISR, edge middleware, and preview deployments out of the box. For AgentNative, this means:
>
> - **Edge Rate Limiting** runs in <1ms via Vercel Edge Functions
> - **Server Components** stream HTML directly from Vercel’s edge
> - **Preview Deployments** for every PR (built-in CI/CD)
> - **Zero DevOps** — no Dockerfiles, no nginx, no PM2

> [!IMPORTANT]
> **Production Checklist Before Going Live:**
>
> 1. ✅ All env vars set (especially `NEXT_PUBLIC_APP_URL` with your custom domain)
> 2. ✅ Webhook URLs updated from `localhost` to production domain
> 3. ✅ Custom SMTP configured (see [SMTP Setup](../SUPABASE_SMTP_EMAIL_SETUP.md))
> 4. ✅ Supabase Site URL updated to production domain

---

## Table of Contents

1. [One-Click Deploy](#one-click-deploy)
2. [Manual Deployment](#manual-deployment)
3. [Environment Variables](#2-configure-environment-variables)
4. [Webhook Configuration](#3-configure-webhooks)
5. [Database Migration](#4-run-database-migration)
6. [Custom Domain](#5-configure-domain)
7. [Troubleshooting](#troubleshooting)

---

## One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/agentnative.git)

---

## Manual Deployment

### 1. Connect Repository

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"**
3. Select your GitHub/GitLab/Bitbucket repository
4. Vercel auto-detects Next.js settings

### 2. Configure Environment Variables

Add these in **Vercel Dashboard → Settings → Environment Variables**:

#### Core (Required)

| Variable                               | Description                                             |
| :------------------------------------- | :------------------------------------------------------ |
| `NEXT_PUBLIC_APP_URL`                  | Your production URL (e.g.,`https://yourapp.vercel.app`) |
| `NEXT_PUBLIC_APP_NAME`                 | Your application name                                   |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase project URL                                    |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key                           |
| `SUPABASE_SECRET_KEY`                  | Supabase service role key                               |
| `DATABASE_URL`                         | Supabase pooled connection string                       |

> [!IMPORTANT]
> Use the **pooled connection string** from Supabase for serverless environments.

#### AI & Voice (Optional)

| Variable                       | Description                        |
| :----------------------------- | :--------------------------------- |
| `ELEVENLABS_API_KEY`           | API key for Text-to-Speech (Voice) |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini API Key (Chat)              |

#### Payments (Choose One)

**Stripe:**

```bash
PAYMENT_PROVIDER=stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_STARTER_MONTHLY_PRICE_ID=price_...
STRIPE_PRO_MONTHLY_PRICE_ID=price_...
```

**Polar:**

```bash
PAYMENT_PROVIDER=polar
POLAR_ACCESS_TOKEN=...
POLAR_WEBHOOK_SECRET=...
POLAR_ORGANIZATION_ID=...
```

**Lemon Squeezy:**

```bash
PAYMENT_PROVIDER=lemon-squeezy
LEMON_SQUEEZY_API_KEY=...
LEMON_SQUEEZY_WEBHOOK_SECRET=...
LEMON_SQUEEZY_STORE_ID=...
```

#### Email (Choose One)

```bash
# Postmark (Default)
EMAIL_PROVIDER=postmark
POSTMARK_API_KEY=...
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=Your App

# OR Resend
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@yourdomain.com
```

#### AI Services

```bash
GEMINI_API_KEY=...          # Google Gemini for AI chat/legal generation
ELEVENLABS_API_KEY=...      # Text-to-Speech & Speech-to-Text (optional)
```

#### Background Jobs & Rate Limiting

```bash
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
QSTASH_TOKEN=...
QSTASH_CURRENT_SIGNING_KEY=...
QSTASH_NEXT_SIGNING_KEY=...
```

### 3. Configure Webhooks

After deployment, configure your payment provider webhooks:

| Provider      | Webhook URL                                             |
| :------------ | :------------------------------------------------------ |
| Stripe        | `https://yourapp.vercel.app/api/webhooks/stripe`        |
| Polar         | `https://yourapp.vercel.app/api/webhooks/polar`         |
| Lemon Squeezy | `https://yourapp.vercel.app/api/webhooks/lemon-squeezy` |

**Required Stripe Events:**

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

### 4. Run Database Migration

**Option A: Vercel CLI (Recommended)**

```bash
# Install Vercel CLI
npm i -g vercel

# Pull environment variables
vercel env pull .env.local

# Run migration
npm run db:push
```

**Option B: Supabase SQL Editor**

1. Open **Supabase Dashboard → SQL Editor**
2. Copy contents of `supabase/schema.sql`
3. Execute the query

### 5. Configure Domain

1. Go to **Vercel Dashboard → Settings → Domains**
2. Add your custom domain
3. Update DNS records as instructed by Vercel
4. Update these environment variables:
   - `NEXT_PUBLIC_APP_URL` → Your new domain
5. Update **Supabase Auth → URL Configuration**:
   - Site URL → Your new domain
   - Redirect URLs → Add your new domain patterns

### 6. Security Headers (Pre-Configured)

AgentNative ships with comprehensive security headers in `next.config.ts`. These are **automatically applied** on Vercel — no additional configuration needed:

- ✅ **Content Security Policy (CSP)** — XSS and injection protection
- ✅ **X-Frame-Options** — Clickjacking protection
- ✅ **X-Content-Type-Options** — MIME sniffing prevention
- ✅ **Referrer-Policy** — Information leakage control
- ✅ **Permissions-Policy** — Feature access restrictions

> [!TIP]
> If you add third-party scripts or CDNs, update the CSP directives in `next.config.ts` to whitelist them.

### 7. Verify Deployment

After deployment, verify your backend services are connected:

```bash
curl https://yourapp.vercel.app/api/health
```

**Expected Response:**

```json
{
  "status": "healthy",
  "services": {
    "database": "connected",
    "redis": "connected"
  }
}
```

Visit `https://yourapp.vercel.app/system` for a visual status dashboard.

---

## Vercel-Specific Features

### Edge Functions

Vercel runs Next.js middleware at the edge by default. The AgentNative middleware (`proxy.ts`) includes:

- **Edge Rate Limiting**: IP-based rate limiting runs before your application code
- **Session Refresh**: Supabase sessions refreshed at the edge
- **Route Protection**: Authentication checks at the edge

### Automatic HTTPS

Vercel provides **automatic SSL certificates** for all domains, including custom domains.

### Preview Deployments

Every pull request automatically gets a preview deployment. Use this to test changes before merging to production.

---

## Troubleshooting

### Build Fails

```bash
# Common causes:
# 1. Missing environment variables
# 2. TypeScript errors

# Run locally first:
npm run build
```

- Check all required environment variables are set
- Ensure `DATABASE_URL` uses the **pooled** connection string

### Webhooks Not Working

1. Verify webhook URL is correct (check for typos)
2. Check webhook secret matches the environment variable
3. Enable all required events in payment provider dashboard
4. Check Vercel function logs for errors:

```bash
vercel logs --follow
```

### Auth Issues

- Verify Supabase URL and keys are correct (check for trailing slashes)
- Check Supabase Auth settings allow your domain in **Redirect URLs**
- Ensure cookies are being set correctly (check browser dev tools)

### Edge Function Timeout

Vercel Edge Functions have a **25ms CPU time limit** (Hobby) or **50ms** (Pro). If you hit this:

1. Move heavy processing to API routes (not edge)
2. Use QStash for background jobs

### Database Connection Issues

```bash
# Symptoms:
# - "Connection terminated unexpectedly"
# - "Too many connections"

# Solutions:
# 1. Use pooled connection string
# 2. Add connection timeout:
DATABASE_URL="postgresql://...?connection_timeout=10"
```

### Function Size Limit

Vercel has a **50MB limit** for serverless functions. To reduce size:

1. Use dynamic imports for heavy dependencies
2. Ensure `serverExternalPackages` is configured in `next.config.ts`
3. Check for accidentally bundled dev dependencies

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
