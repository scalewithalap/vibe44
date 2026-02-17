# Deployment

> Deploy AgentNative to Vercel (frontend) and Railway (alternative). Covers environment variables, build settings, and post-deploy verification.

## Recommended: Vercel

### 1. Connect Repository

1. Push your code to GitHub/GitLab/Bitbucket.
2. Go to [vercel.com](https://vercel.com) → Import Project → Select your repo.
3. Framework preset: **Next.js** (auto-detected).

### 2. Environment Variables

Add ALL variables from `.env.example` to Vercel → Settings → Environment Variables.

**Required for production:**

| Variable                               | Where to Get                                                 |
| :------------------------------------- | :----------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`                  | Your production domain (e.g.,`https://app.yourdomain.com`)   |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase Dashboard → Settings → API                          |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase Dashboard → Settings → API                          |
| `SUPABASE_SECRET_KEY`                  | Supabase Dashboard → Settings → API                          |
| `DATABASE_URL`                         | Supabase Dashboard → Settings → Database → Connection string |
| `PAYMENT_PROVIDER`                     | `stripe`, `polar`, `lemon-squeezy`, `dodo`, or `creem`       |
| Payment provider keys                  | Your payment provider dashboard                              |
| `EMAIL_PROVIDER`                       | `postmark` or `resend`                                       |
| Email provider API key                 | Your email provider dashboard                                |
| `GEMINI_API_KEY`                       | aistudio.google.com                                          |

**Optional but recommended:**

| Variable                           | Purpose                  |
| :--------------------------------- | :----------------------- |
| `ELEVENLABS_API_KEY`               | Voice features (TTS/STT) |
| `UPSTASH_REDIS_REST_URL` + `TOKEN` | Rate limiting            |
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

1. Vercel → Settings → Domains → Add.
2. Add CNAME record: `cname.vercel-dns.com`.
3. Update `NEXT_PUBLIC_APP_URL` env var to your domain.

## Alternative: Railway

### 1. Create Project

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub.
2. Select your repository.

### 2. Environment Variables

Add the same environment variables as listed above for Vercel.

### 3. Build Settings

Railway auto-detects Next.js. If needed, configure:

| Setting       | Value           |
| :------------ | :-------------- |
| Build Command | `npm run build` |
| Start Command | `npm start`     |
| Port          | `3000`          |

## Post-Deploy Checklist

After deploying, verify:

1. **Homepage loads** — Visit your production URL.
2. **Auth works** — Sign up → verify email → login.
3. **Dashboard accessible** — Navigate to `/dashboard`.
4. **Payments** — Test checkout flow (use provider test mode first).
5. **AI chat** — Send a test message via the chat widget.
6. **Webhooks** — Configure webhook URLs in your payment provider:
   - Stripe: `https://yourdomain.com/api/webhooks/stripe`
   - Polar: `https://yourdomain.com/api/webhooks/polar`
   - etc.
7. **Email** — Submit contact form → verify email delivery.
8. **Health check** — `GET /api/health` should return `200`.

## Supabase Production Checklist

1. **RLS policies applied** — Run `supabase/schema.sql` in Supabase SQL Editor.
2. **Auth providers enabled** — Enable OAuth providers (Google, GitHub, etc.) in Supabase Dashboard → Auth → Providers.
3. **Redirect URLs** — Add `https://yourdomain.com/api/auth/callback` to Supabase → Auth → URL Configuration.
4. **Email templates** — Customize Supabase email templates (confirmation, reset, invite) to match your brand.
5. **pgvector extension** — Enable in Supabase Dashboard → Database → Extensions if using RAG.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
