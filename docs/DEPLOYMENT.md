# Deployment

> Deploy AgentNative to Vercel (recommended) or Railway. Covers repository connection, environment variables, build settings, custom domains, and post-deploy verification.

## Vercel (Recommended)

### 1. Connect Repository

1. Push code to GitHub / GitLab / Bitbucket
2. Go to [vercel.com](https://vercel.com) → Import Project → Select your repo
3. Framework preset: **Next.js** (auto-detected)

### 2. Environment Variables

Add **all** variables from `.env.example` to Vercel → Settings → Environment Variables.

#### Required

| Variable                               | Where to Get                                                                         |
| :------------------------------------- | :----------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`                  | Your production domain (`https://app.yourdomain.com`)                                |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase Dashboard → Settings → API                                                  |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase Dashboard → Settings → API                                                  |
| `SUPABASE_SECRET_KEY`                  | Supabase Dashboard → Settings → API                                                  |
| `DATABASE_URL`                         | Supabase Dashboard → Settings → Database → Connection string (use pooler, port 6543) |
| `PAYMENT_PROVIDER`                     | `stripe`, `polar`, `lemon-squeezy`, `dodo`, or `creem`                               |
| Payment provider keys                  | Your payment provider dashboard                                                      |
| `EMAIL_PROVIDER`                       | `postmark` or `resend`                                                               |
| Email provider API key                 | Your email provider dashboard                                                        |
| `GEMINI_API_KEY`                       | [aistudio.google.com](https://aistudio.google.com)                                   |

#### Optional (Recommended)

| Variable                           | Purpose                  |
| :--------------------------------- | :----------------------- |
| `ELEVENLABS_API_KEY`               | Voice features (TTS/STT) |
| `UPSTASH_REDIS_REST_URL` + `TOKEN` | Edge rate limiting       |
| `SENTRY_DSN` + `SENTRY_AUTH_TOKEN` | Error monitoring         |
| `NEXT_PUBLIC_ANALYTICS_PROVIDER`   | Analytics tracking       |

### 3. Build Settings

| Setting          | Value           |
| :--------------- | :-------------- |
| Framework Preset | Next.js         |
| Build Command    | `npm run build` |
| Output Directory | `.next`         |
| Install Command  | `npm install`   |
| Node.js Version  | 20.x            |

### 4. Deploy

```bash
git push origin main
```

Vercel deploys automatically on every push. Preview deployments are created for pull requests.

### 5. Custom Domain

1. Vercel → Settings → Domains → Add
2. Add CNAME record: `cname.vercel-dns.com`
3. Update `NEXT_PUBLIC_APP_URL` env var to your domain

## Railway (Alternative)

### 1. Create Project

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repository

### 2. Configuration

Add the same environment variables listed above.

| Setting       | Value           |
| :------------ | :-------------- |
| Build Command | `npm run build` |
| Start Command | `npm start`     |
| Port          | `3000`          |

## Supabase Production Checklist

| Step              | Action                                                                            |
| :---------------- | :-------------------------------------------------------------------------------- |
| RLS policies      | Run `supabase/schema.sql` in Supabase SQL Editor                                  |
| Auth providers    | Enable OAuth providers (Google, GitHub, etc.) in Supabase → Auth → Providers      |
| Redirect URLs     | Add `https://yourdomain.com/auth/callback` to Supabase → Auth → URL Configuration |
| Email templates   | Customize Supabase email templates (confirmation, reset, invite) to match brand   |
| pgvector          | Enable in Database → Extensions if using RAG                                      |
| Connection pooler | Use pooled connection string (port 6543, transaction mode)                        |

## Post-Deploy Verification

Run through this checklist after every production deployment:

| Check                | Action                                               |
| :------------------- | :--------------------------------------------------- |
| Homepage loads       | Visit production URL                                 |
| Auth works           | Signup → verify email → login → dashboard            |
| Dashboard accessible | Navigate to `/dashboard`                             |
| Payments             | Test checkout flow (use provider test mode first)    |
| AI chat              | Send a test message via the chat widget              |
| Webhooks             | Configure webhook URLs in payment provider dashboard |
| Email                | Submit contact form → verify delivery                |
| Health check         | `GET /api/health` → returns `200`                    |

### Webhook URLs

```
Stripe:        https://yourdomain.com/api/webhooks/stripe
Polar:         https://yourdomain.com/api/webhooks/polar
Lemon Squeezy: https://yourdomain.com/api/webhooks/lemon-squeezy
Dodo:          https://yourdomain.com/api/webhooks/dodo
Creem:         https://yourdomain.com/api/webhooks/creem
```

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
