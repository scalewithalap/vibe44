# Deploy to Railway

> **Full-stack alternative to Vercel with built-in database and container support.**
> **Time Required:** ~10 minutes (first deploy) | ~2 minutes (subsequent deploys)
> **Prerequisite:** Complete [Backend Setup](../BACKEND_SETUP.md) first — you’ll need the env vars.

> 💡 **When to Choose Railway Over Vercel:**
>
> - **You want everything in one platform** — Railway can host your app AND a PostgreSQL database (though AgentNative uses Supabase by default)
> - **You need long-running processes** — Railway supports persistent containers, not just serverless functions
> - **You prefer container-based deployments** — Railway builds and runs Docker containers, giving you full control over the runtime
> - **Cost predictability** — Railway charges per-resource usage (~$5-20/mo for a typical SaaS) vs. Vercel’s per-invocation pricing which can spike unpredictably

> [!IMPORTANT]
> **Production Checklist Before Going Live:**
>
> 1. ✅ All env vars set (especially `NEXT_PUBLIC_APP_URL` with your Railway domain)
> 2. ✅ Webhook URLs updated to production domain
> 3. ✅ Custom SMTP configured (see [SMTP Setup](../SUPABASE_SMTP_EMAIL_SETUP.md))
> 4. ✅ Supabase Site URL updated to production domain

---

## Table of Contents

1. [One-Click Deploy](#one-click-deploy)
2. [Manual Deployment](#manual-deployment)
3. [Environment Variables](#2-configure-environment-variables)
4. [Database Migration](#4-run-database-migration)
5. [Webhook Configuration](#5-configure-webhooks)
6. [Custom Domain](#6-custom-domain-optional)
7. [Railway vs Vercel](#railway-vs-vercel)
8. [Troubleshooting](#troubleshooting)

---

## One-Click Deploy

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template)

---

## Manual Deployment

### 1. Create Project

1. Go to [railway.app](https://railway.app)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Connect and select your repository

### 2. Configure Environment Variables

In **Railway Dashboard → Variables**, add the following:

#### Core (Required)

| Variable                               | Description                                         |
| :------------------------------------- | :-------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`                  | Railway URL (e.g.,`https://yourapp.up.railway.app`) |
| `NEXT_PUBLIC_APP_NAME`                 | Your application name                               |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase project URL                                |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key                       |
| `SUPABASE_SECRET_KEY`                  | Supabase service role key                           |
| `DATABASE_URL`                         | Supabase pooled connection string                   |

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

### 3. Configure Build Settings

Railway auto-detects Next.js. Verify these settings in **Settings → Build**:

| Setting           | Value           |
| :---------------- | :-------------- |
| **Build Command** | `npm run build` |
| **Start Command** | `npm run start` |
| **Watch Paths**   | Leave default   |

### 4. Run Database Migration

**Option A: Railway CLI**

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Run migration
railway run npm run db:push
```

**Option B: Supabase SQL Editor**

1. Open **Supabase Dashboard → SQL Editor**
2. Copy contents of `supabase/schema.sql`
3. Execute the query

### 5. Configure Webhooks

Update your payment provider dashboard with your Railway URL:

| Provider      | Webhook URL                                                 |
| :------------ | :---------------------------------------------------------- |
| Stripe        | `https://yourapp.up.railway.app/api/webhooks/stripe`        |
| Polar         | `https://yourapp.up.railway.app/api/webhooks/polar`         |
| Lemon Squeezy | `https://yourapp.up.railway.app/api/webhooks/lemon-squeezy` |

### 6. Custom Domain (Optional)

1. Go to **Railway Dashboard → Settings → Domains**
2. Click **"Add Custom Domain"**
3. Add your domain (e.g., `app.yourdomain.com`)
4. Update DNS with the provided **CNAME record**
5. Update `NEXT_PUBLIC_APP_URL` environment variable
6. Update **Supabase Auth → URL Configuration** with your new domain

### 7. Security Headers (Pre-Configured)

AgentNative ships with comprehensive security headers in `next.config.ts`. These are **automatically applied** — no additional configuration needed:

- ✅ **Content Security Policy (CSP)** — XSS and injection protection
- ✅ **X-Frame-Options** — Clickjacking protection
- ✅ **X-Content-Type-Options** — MIME sniffing prevention
- ✅ **Referrer-Policy** — Information leakage control
- ✅ **Permissions-Policy** — Feature access restrictions

> [!TIP]
> If you add third-party scripts or CDNs, update the CSP directives in `next.config.ts` to whitelist them.

### 8. Verify Deployment

After deployment, verify your backend services are connected:

```bash
curl https://yourapp.up.railway.app/api/health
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

You can also visit `https://yourapp.up.railway.app/system` for a visual status dashboard.

---

## Railway vs Vercel

| Feature            | Railway              | Vercel                   |
| :----------------- | :------------------- | :----------------------- |
| **Pricing**        | Pay for usage        | Free tier + pay per seat |
| **Database**       | Built-in PostgreSQL  | External only            |
| **Edge Functions** | No                   | Yes                      |
| **Containers**     | Yes (Docker support) | Limited                  |
| **Deployment**     | Fast                 | Very fast                |
| **Custom Domains** | Yes                  | Yes                      |
| **Cron Jobs**      | Yes (built-in)       | Requires QStash          |
| **Log Retention**  | 7 days (free)        | Limited                  |

**Recommendation:**

- Use **Railway** if you want simplicity and built-in database hosting
- Use **Vercel** for best Next.js performance and edge functions

---

## Troubleshooting

### Deployment Stuck

- Check build logs in **Railway Dashboard → Deployments**
- Verify all required environment variables are set
- Ensure `package.json` has correct `build` and `start` scripts

### Memory Issues

```bash
# Check memory usage in Railway logs
# Upgrade to a larger instance if needed
# Common causes: Large data processing, memory leaks
```

### Database Connection Failed

- Verify `DATABASE_URL` uses the correct connection string
- Check if Supabase project is active (free tier pauses after inactivity)
- Ensure connection string uses **pooled** mode for serverless

### Webhook Timeouts

- Railway has a **30-second timeout** by default
- Use **QStash** for long-running webhook processing:

```typescript
// Instead of processing in the webhook handler
// Queue the job for background processing
await qstash.publishJSON({
  url: `${process.env.NEXT_PUBLIC_APP_URL}/api/jobs/process-webhook`,
  body: { eventId, payload },
});
```

### Build Fails with TypeScript Errors

```bash
# Run type check locally first
npm run type-check

# Common issues:
# - Missing types for new dependencies
# - Strict null checks failing
```

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
