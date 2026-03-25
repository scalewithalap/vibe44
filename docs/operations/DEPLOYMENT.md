# 🚀 Deployment

> Deploy to Vercel (recommended) or Railway. Covers repo connection, env vars, build settings, domains, and post-deploy verification.

## ☁️ Vercel (Recommended)

### 1. Connect

1. Push to GitHub / GitLab / Bitbucket
2. [vercel.com](https://vercel.com) → Import → Select repo
3. Framework: **Next.js** (auto-detected)

### 2. Environment Variables

Add **all** from `.env.example` to Vercel → Settings → Environment Variables.

#### Required

| Variable                                 | Source                                                            |
| :--------------------------------------- | :---------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`                  | Your production domain                                            |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase → Settings → API                                       |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Settings → API                                       |
| `SUPABASE_SECRET_KEY`                  | Supabase → Settings → API                                       |
| `DATABASE_URL`                         | Supabase → Database → Pooler (port 6543)                        |
| `NEXTAUTH_SECRET`                      | `openssl rand -base64 32` (Required for Production)               |
| `CSRF_SECRET`                          | `openssl rand -base64 32` (Required for Production)               |
| `PAYMENT_PROVIDER`                     | `stripe` / `polar` / `lemon-squeezy` / `dodo` / `creem` |
| Payment provider keys                    | Provider dashboard                                                |
| `EMAIL_PROVIDER`                       | `postmark` / `resend`                                         |
| Email API key                            | Provider dashboard                                                |
| `GEMINI_API_KEY`                       | [aistudio.google.com](https://aistudio.google.com)                   |

#### Optional (Recommended)

| Variable                               | Purpose            |
| :------------------------------------- | :----------------- |
| `ELEVENLABS_API_KEY`                 | Voice (TTS/STT)    |
| `UPSTASH_REDIS_REST_URL` + `TOKEN` | Edge rate limiting |
| `SENTRY_DSN` + `SENTRY_AUTH_TOKEN` | Error monitoring   |
| `NEXT_PUBLIC_ANALYTICS_PROVIDER`     | Analytics          |

### 3. Build Settings

| Setting   | Value             |
| :-------- | :---------------- |
| Framework | Next.js           |
| Build     | `npm run build` |
| Output    | `.next`         |
| Install   | `npm install`   |
| Node      | 20.x              |

### 4. Deploy

```bash
git push origin main
```

Auto-deploys on push. PR previews automatic.

### 5. Custom Domain

1. Vercel → Settings → Domains → Add
2. CNAME: `cname.vercel-dns.com`
3. Update `NEXT_PUBLIC_APP_URL`

---

## 🚂 Railway (Alternative)

### 1. Create

[railway.app](https://railway.app) → New Project → Deploy from GitHub.

### 2. Config

Same env vars as above.

| Setting | Value             |
| :------ | :---------------- |
| Build   | `npm run build` |
| Start   | `npm start`     |
| Port    | `3000`          |

---

## ✅ Supabase Production Checklist

| Step            | Action                                              |
| :-------------- | :-------------------------------------------------- |
| RLS             | Run `supabase/schema.sql` in SQL Editor           |
| Auth providers  | Enable OAuth in Auth → Providers                   |
| Redirect URLs   | Add `https://yourdomain.com/auth/callback`        |
| Email templates | Customize confirmation, reset, invite               |
| pgvector        | Enable in Database → Extensions (for RAG)          |
| Pooler          | Use pooled connection (port 6543, transaction mode) |

---

## ✅ Post-Deploy Verification

| Check     | Action                                 |
| :-------- | :------------------------------------- |
| Homepage  | Visit production URL                   |
| Auth      | Signup → verify → login → dashboard |
| Dashboard | Navigate `/dashboard`                |
| Payments  | Test checkout (provider test mode)     |
| AI chat   | Send test message                      |
| Webhooks  | Configure URLs in provider dashboard   |
| Email     | Contact form → verify delivery        |
| Health    | `GET /api/health` → `200`         |

### Webhook URLs

```
Stripe:        https://yourdomain.com/api/webhooks/stripe
Polar:         https://yourdomain.com/api/webhooks/polar
Lemon Squeezy: https://yourdomain.com/api/webhooks/lemon-squeezy
Dodo:          https://yourdomain.com/api/webhooks/dodo
Creem:         https://yourdomain.com/api/webhooks/creem
```

---

***Built with* ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
