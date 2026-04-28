---
name: deploy
description: Use when preparing, reviewing, or executing a production deployment on Vercel or Railway.
disable-model-invocation: true
---

# Deploy

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 850+ test definitions across 75+ unit test files.

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

> 📖 **Reference:** [docs/operations/DEPLOYMENT.md](../../docs/operations/DEPLOYMENT.md) · [docs/getting-started/GETTING_STARTED.md](../../docs/getting-started/GETTING_STARTED.md)

## Prerequisites

- All environment variables configured
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` configured for production
- `NEXT_PUBLIC_USE_MOCK_DATA=false` in production
- Database schema pushed to Supabase
- Latest billing idempotency migration applied (`provider_subscription_id` and `provider_payment_id` unique indexes)
- Payment provider webhooks configured
- Analytics configured (`NEXT_PUBLIC_DATAFAST_WEBSITE_ID`, `NEXT_PUBLIC_DATAFAST_DOMAIN`)
- If `packages/setup-wizard` changed, rebuild `packages/setup-wizard/dist/index.js` and run the dry-run smoke test before release.

## Vercel Deployment

// turbo

1. Push to GitHub:

```bash
git push origin main
```

2. Connect to Vercel:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import repository
   - Configure environment variables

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
2. Configure environment variables in Railway dashboard
3. Run migration:

```bash
railway run npm run db:push
```

## Post-Deployment Checklist

- [ ] Auth flow works (login, signup, magic link)
- [ ] Payment checkout (test mode first)
- [ ] Webhook events received and processed
- [ ] Webhook replay behavior verified: `success` skips, active `processing` under 5 minutes skips, failed/stale rows retry
- [ ] Duplicate provider subscription/payment IDs do not create duplicate billing rows
- [ ] Creem sandbox webhooks include durable `event.id` values
- [ ] Rate limiting active
- [ ] `/api/health` returns minimal public liveness metadata
- [ ] Authenticated `/system` health reports Redis and payment readiness healthy
- [ ] Checkout and billing portal returns stay on the production domain
- [ ] Email sending works (welcome, magic link)
- [ ] Analytics tracking pageviews
- [ ] AI chat responds correctly
- [ ] Voice features work (if ElevenLabs configured)
- [ ] Murf voice fetches reject private/metadata `audioFile` URLs if Murf is configured
- [ ] Security headers present (Network → Response Headers)
- [ ] CSP policy not blocking resources
- [ ] Setup wizard dry-run succeeds without writing env files if the wizard package changed
