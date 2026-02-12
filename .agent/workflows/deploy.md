---
description: How to deploy the application to production (Vercel/Railway)
---

# Deployment Workflow

> 📖 **Reference Docs:** [VERCEL_DEPLOYMENT.md](../../docs/deployment/VERCEL_DEPLOYMENT.md) · [RAILWAY_DEPLOYMENT.md](../../docs/deployment/RAILWAY_DEPLOYMENT.md)

## Prerequisites

- All environment variables configured (see `docs/BACKEND_SETUP.md`)
- Database schema pushed to Supabase
- Payment provider webhooks configured
- DataFast analytics configured (`NEXT_PUBLIC_DATAFAST_WEBSITE_ID`, `NEXT_PUBLIC_DATAFAST_DOMAIN`)

## Vercel Deployment

// turbo

1. Push to GitHub:

```bash
git push origin main
```

2. Connect to Vercel:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import repository
   - Configure environment variables (see `VERCEL_DEPLOYMENT.md` for full list)

// turbo 3. Run database migration:

```bash
vercel env pull .env.local
npm run db:push
```

4. Configure webhooks in payment provider dashboard:
   - Stripe: `https://yourdomain.com/api/webhooks/stripe`
   - Polar: `https://yourdomain.com/api/webhooks/polar`
   - LemonSqueezy: `https://yourdomain.com/api/webhooks/lemon-squeezy`

5. Update `NEXT_PUBLIC_APP_URL` to production domain

## Railway Deployment

1. Connect repository to Railway
2. Configure environment variables in Railway dashboard (see `RAILWAY_DEPLOYMENT.md`)
3. Run migration via Railway CLI:

```bash
railway run npm run db:push
```

## Post-Deployment Checklist

- [ ] Verify authentication flow works (login, signup, magic link)
- [ ] Test payment checkout (use test mode first)
- [ ] Confirm webhook events are received and processed
- [ ] Check rate limiting is active (test with rapid requests)
- [ ] Verify email sending works (welcome email, magic link)
- [ ] Confirm DataFast analytics is tracking pageviews
- [ ] Verify AI chat responds correctly
- [ ] Test voice features (if ElevenLabs configured)
- [ ] Check security headers in browser DevTools (Network → Response Headers)
- [ ] Verify CSP policy isn't blocking resources
