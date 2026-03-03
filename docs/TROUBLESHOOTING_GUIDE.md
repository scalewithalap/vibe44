# Troubleshooting

> Searchable reference for common issues and their fixes across the AgentNative stack. Use `Ctrl+F` to find your error message.

**Quick triage:** Run `npm run type-check` first. If it passes, the issue is environmental (missing env vars, service connectivity), not code-related.

## Quick Reference

| Issue                   | Fix                                                            |
| :---------------------- | :------------------------------------------------------------- |
| Port in use             | `npx kill-port 3000 && npm run dev`                            |
| TypeScript errors       | `npm run type-check`                                           |
| DB schema out of sync   | `npm run db:push`                                              |
| Build fails             | Check env vars in `.env.local`, `npm run build` locally        |
| Auth not working        | Verify Supabase env vars are set                               |
| Payments failing        | Check webhook secret env var for your provider                 |
| AI not responding       | `GEMINI_API_KEY` missing or invalid                            |
| Dark mode broken        | Use semantic tokens (`bg-background`), not `bg-white`          |
| Motion bundle too large | Use `m` from `motion/react`, not `motion` from `framer-motion` |
| Translation key missing | Run `npx tsx scripts/find-missing-locale-keys.ts`              |

---

## Development Environment

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::3000
```

```bash
npx kill-port 3000 && npm run dev
```

### Node Version Mismatch

Requires Node.js 20+. Verify with `node -v`. Use `nvm use 20` if needed.

### Dependencies Not Installing

```bash
rm -rf node_modules package-lock.json
npm install
```

---

## Authentication

| Problem                                   | Fix                                                                                    |
| :---------------------------------------- | :------------------------------------------------------------------------------------- |
| "Invalid login credentials"               | Verify email is confirmed in Supabase Auth dashboard                                   |
| Magic link not arriving                   | Check spam folder, verify SMTP in Supabase → Auth → Logs                               |
| Session not persisting                    | Verify `NEXT_PUBLIC_SUPABASE_URL` in `.env.local`, test in incognito                   |
| OAuth redirect fails                      | Add `{APP_URL}/auth/callback` to provider developer console                            |
| Sidebar missing after login               | Login must use `window.location.href = "/dashboard"` (hard navigation)                 |
| "Authentication error" after email verify | `/verified` page calls `signOut()` to clear stale session before redirect              |
| Signup shows success for duplicate email  | Expected behavior. Check `data.user?.identities` — empty array means email exists      |
| `/auth/callback` crash                    | Route parses `error`, `error_code`, `error_description` from URL, redirects with toast |
| MFA bypassed via OAuth/magic link/passkey | `proxy.ts` must query `getAuthenticatorAssuranceLevel()` and redirect if AAL2 not met  |
| Passkey login flashes redirect on MFA     | `handlePasskeyLogin()` checks AAL after `verifyOtp()` and mounts `MfaChallenge` inline |
| Feature-disabled page still accessible    | Server-side redirect guards check `is[Feature]Enabled()` on protected routes           |
| Sidebar hydration mismatch crash          | Use stable IDs in sidebar Radix UI tooltips/collapsibles (not dynamic `useId()`)       |
| `useTranslations` crash                   | Ensure component is rendered inside `NextIntlClientProvider`                           |

### Password Reset: 401 / PKCE Errors

1. `/auth/callback` must call `exchangeCodeForSession(code)`
2. Forgot password `redirectTo`: `{APP_URL}/auth/callback?next=/reset-password`
3. `/reset-password` must NOT be in `AUTH_ROUTES` in `proxy.ts`
4. After reset, call `signOut()` to invalidate the session

---

## Database & Supabase

| Problem                        | Fix                                                                              |
| :----------------------------- | :------------------------------------------------------------------------------- |
| "relation does not exist"      | `npm run db:push`                                                                |
| RLS blocking queries           | Check policies in Supabase Dashboard, verify user role                           |
| Drizzle migration errors       | `npm run db:generate` then `npm run db:push`                                     |
| Drizzle standalone index crash | Define indexes inside `pgTable()` third argument, not standalone (Drizzle #5064) |
| Connection pool exhausted      | Use pooled connection string (port 6543, transaction mode)                       |
| Supabase 429 errors            | Implement client-side caching, reduce query frequency                            |

---

## Payments

| Problem                     | Fix                                                                       |
| :-------------------------- | :------------------------------------------------------------------------ |
| Webhook not processing      | Verify `{PROVIDER}_WEBHOOK_SECRET` env var                                |
| "Customer not found"        | Check `stripe_customer_id` in profiles table                              |
| Subscription not updating   | Enable required webhook events in provider dashboard                      |
| Test mode works, live fails | Switch to live API keys, update webhook endpoint URL                      |
| Creem webhook 401           | Verify `CREEM_WEBHOOK_SECRET` matches Creem dashboard                     |
| Dodo orphaned records       | `syncSubscriptionToDb` requires valid `userId` in webhook payload         |
| Sentry not capturing errors | Verify `@sentry/nextjs` installed, providers use `captureError()`         |
| Health check false-positive | Verify provider-specific env vars are set (e.g., `DODO_PAYMENTS_API_KEY`) |

### Local Webhook Testing

```bash
# Stripe CLI
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# All others: use ngrok
ngrok http 3000
```

---

## AI & Voice

| Problem                 | Fix                                                              |
| :---------------------- | :--------------------------------------------------------------- |
| "API key not valid"     | Verify `GEMINI_API_KEY`, ensure Gemini API is enabled            |
| Embeddings failing      | Use `apiVersion: "v1"` for `text-embedding-004`                  |
| Chat widget not loading | Check `config.features.aiChat` is `true`                         |
| RAG not finding docs    | Re-embed after model changes, verify pgvector extension enabled  |
| Mic access denied       | HTTPS required (or localhost), check browser permissions         |
| Audio playback silent   | Check `ELEVENLABS_API_KEY`, ensure user has interacted with page |

---

## Frontend & Styling

| Problem                      | Fix                                                               |
| :--------------------------- | :---------------------------------------------------------------- |
| Hydration mismatch           | Wrap dynamic values in `useEffect`, or `suppressHydrationWarning` |
| Dark mode broken             | Use `bg-background` / `text-foreground`, never hardcoded colors   |
| Card styling inconsistent    | Use `GlowCard` component, not inline glassmorphism                |
| Chart colors wrong           | Use `CHART_COLORS` from `@/lib/constants/chart-colors`            |
| Motion bundle too large      | `import { m } from "motion/react"` (never `framer-motion`)        |
| Empty `src` React warning    | Pass `undefined` to `<AvatarImage src>`, not `""`                 |
| React Compiler infinite loop | Add `useCallback` with explicit deps on function props            |

---

## Analytics

| Problem                            | Fix                                                                   |
| :--------------------------------- | :-------------------------------------------------------------------- |
| Analytics not loading              | Verify `NEXT_PUBLIC_ANALYTICS_PROVIDER` matches a valid provider name |
| PostHog events not tracking        | Verify host URL starts with `https:`                                  |
| GA4 measurement ID rejected        | Only `G-` prefixed IDs accepted (not legacy `UA-`)                    |
| Duplicate `trackPageView()` events | Plausible, Pirsch, DataFast auto-track — `trackPageView()` is a no-op |
| SSR hydration errors               | Verify `"use client"` on analytics components                         |
| PII in analytics                   | `trackSignup()` excludes email by design                              |

---

## Build & Deployment

| Problem                        | Fix                                                        |
| :----------------------------- | :--------------------------------------------------------- |
| Build failing                  | `npm run type-check`, verify env vars, check imports       |
| Env vars not loading (Vercel)  | Set in Project Settings → correct environment, redeploy    |
| Env vars not loading (Railway) | Check Variables tab, use `railway variables` CLI           |
| CSP errors in console          | Verify nonce-based CSP in `proxy.ts` with `strict-dynamic` |
| 500 errors in production       | Check runtime logs, verify `DATABASE_URL` and API keys     |

---

## Passkeys & MFA

| Problem                    | Fix                                                   |
| :------------------------- | :---------------------------------------------------- |
| Passkey registration fails | Chrome 67+ / Firefox 60+ / Safari 14+, HTTPS required |
| Challenge expired          | Complete registration within 60 seconds               |
| MFA "Invalid TOTP code"    | Sync authenticator app clock (30-second windows)      |
| AAL2 not reached           | Call `getAuthenticatorAssuranceLevel()` to verify     |

---

## i18n

| Problem                     | Fix                                                         |
| :-------------------------- | :---------------------------------------------------------- |
| Locale switcher not visible | Set `features.i18n: true` in `lib/config/app.ts`            |
| Translations not loading    | Check `locales/frontend/{locale}.ts` has the key            |
| Wrong namespace             | Verify `useTranslations('namespace')` matches top-level key |
| Cache stale                 | `rm -rf .next && npm run dev`                               |

---

## Background Jobs

| Problem                | Fix                                               |
| :--------------------- | :------------------------------------------------ |
| Tasks not executing    | Add `TRIGGER_SECRET_KEY` to `.env.local`          |
| Task not registered    | Export task from `trigger/` directory             |
| Dev mode not connected | Run `npx trigger.dev dev` alongside `npm run dev` |
| Tasks failing silently | Check Trigger.dev dashboard → Runs                |

---

## oRPC API

| Problem                    | Fix                                                           |
| :------------------------- | :------------------------------------------------------------ |
| `/api/rpc/*` returns 404   | Verify `app/api/rpc/[...path]/route.ts` exists                |
| Input validation fails     | Check Zod schema matches client payload                       |
| Generic 500 errors         | Use `ORPCError("NOT_FOUND")` with i18n messaging              |
| Wrong RPC base URL         | `lib/rpc/client.ts` derives from `config.app.url`             |
| Translation namespace miss | Use `Common.serverErrors` namespace (not bare `serverErrors`) |

---

## Unit Testing (Vitest)

| Problem                              | Fix                                                                   |
| :----------------------------------- | :-------------------------------------------------------------------- |
| `redirect` throws `NEXT_REDIRECT`    | Mock with `vi.fn()` wrapper, not direct import                        |
| Class constructor mock fails         | Use `function()` syntax instead of arrow functions                    |
| Module mock not resolving            | Use `@/lib/...` paths matching `vitest.config.ts` aliases             |
| Mock reference stale                 | Don't use `vi.resetModules()` — use wrapper functions instead         |
| `db.update()` chain errors           | Mock full chain: `db.update().set().where()` — each returns next mock |
| `getTranslations` signature mismatch | `vi.fn().mockImplementation(async () => (key: string) => key)`        |
| MFA `enrollMfa` test fails           | Mock `mfa.listFactors()` to return `{ totp: [] }`                     |

```bash
npm test                                    # All unit tests
npm test -- tests/unit/actions/billing.test.ts  # Single file
npm test -- --reporter=verbose              # Verbose output
```

---

## Super Admin

| Problem                       | Fix                                               |
| :---------------------------- | :------------------------------------------------ |
| Can't access `/super-admin/*` | Verify `role = 'super-admin'` in profiles table   |
| Redirects to `/dashboard`     | Ensure `SUPABASE_SECRET_KEY` is set               |
| Admin actions not logging     | Check RLS allows admin inserts to `activity_logs` |
| Role change not taking effect | User must log out and log back in                 |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
