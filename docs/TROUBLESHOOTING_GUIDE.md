# Troubleshooting

> Common issues and fixes across the AgentNative stack. Search (`Ctrl+F`) for your error message.

**Quick triage:** Run `npm run type-check` first. If it passes, the issue is environmental (missing env vars or service connectivity), not code-related.

## Quick Reference

| Issue                 | Fix                                                            |
| :-------------------- | :------------------------------------------------------------- |
| Port in use           | `npx kill-port 3000`                                           |
| TypeScript errors     | `npm run type-check`                                           |
| DB schema out of sync | `npm run db:push`                                              |
| Build fails           | Check env vars,`npm run build` locally                         |
| Auth not working      | Verify Supabase env vars                                       |
| Payments failing      | Check webhook secret for your provider                         |
| AI not responding     | Verify `GEMINI_API_KEY`                                        |
| Dark mode broken      | Use semantic tokens (`bg-background`, not `bg-white`)          |
| Motion bundle bloat   | Use `m` from `motion/react`, not `motion` from `framer-motion` |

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

## Authentication

| Problem                                   | Cause                                           | Fix                                                                                                                      |
| :---------------------------------------- | :---------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- | ---- | -------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---- | -------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| "Invalid login credentials"               | Wrong credentials or unverified email           | Check Supabase Auth dashboard                                                                                            |
| Magic link not arriving                   | Spam folder or SMTP config                      | Check Supabase → Authentication → Logs                                                                                   |
| Session not persisting                    | Incorrect `NEXT_PUBLIC_SUPABASE_URL`            | Verify env vars, test in incognito                                                                                       |
| OAuth redirect fails                      | Missing callback URL in provider                | Add `{APP_URL}/auth/callback` to provider settings                                                                       |
| Sidebar missing after login               | Soft navigation doesn't trigger layout refresh  | Use `window.location.href = "/dashboard"`                                                                                |
| "Authentication error" after email verify | Stale cookies from code exchange                | `/verified` page calls `signOut()` before redirect to `/login`; login uses `window.location.href` for hard navigation    |
| Signup shows success for duplicate email  | Supabase returns empty `identities` array       | Signup form inspects `data.user?.identities` and shows `emailAlreadyInUse` toast                                         |
| Redirect to `/onboarding` after verify    | Lingering session from code exchange            | `/verified` page clears session via client-side `signOut()` before redirecting to `/login`                               |
| `/auth/callback` crash on error           | Missing error query param parsing               | Route parses `error`, `error_code`, `error_description` from URL, redirects to `/login` with toast instead of crashing   |
| `getSession()` returns unverified user    | Reads cookies without JWT validation            | `getSession()` is `@deprecated` — use `getUser()` for cryptographically verified sessions                                |
| MFA bypassed via OAuth/magic link/passkey | Middleware only checked user existence          | `proxy.ts` queries `getAuthenticatorAssuranceLevel()` and redirects to `/login?mfa=pending` if AAL2 required but not met |
| Passkey login flashes redirect on MFA     | No AAL check before `router.push('/dashboard')` | `handlePasskeyLogin()` checks AAL after `verifyOtp()` and mounts `MfaChallenge` inline if `nextLevel === "aal2"`         |
| Feature-disabled page still accessible    | Missing route guard redirect                    | All feature modules (affiliates, tickets, docs, API) have server-side redirect guards checking `is[Feature]Enabled()`    |
| Sidebar hydration mismatch crash          | Radix UI `useId` generates dynamic IDs          | Tooltips and collapsible primitives in `sidebar-main-nav.tsx` / `sidebar-user-nav.tsx` use stable IDs to match SSR output |
| `Failed to call useTranslations`          | `NextIntlClientProvider` missing in render tree | Ensure `AppSidebar` and all client components using `useTranslations` are rendered inside a `NextIntlClientProvider`      |

### Password Reset: 401 / PKCE Errors

The reset link `code` must be exchanged server-side. Verify:

1. `/auth/callback` route calls `exchangeCodeForSession(code)`
2. Forgot password redirects to `{APP_URL}/auth/callback?next=/reset-password`
3. `/reset-password` is NOT in `AUTH_ROUTES` (allows authenticated access post-callback)
4. Post-reset calls `signOut()` to invalidate the session

## Database & Supabase

| Problem                        | Fix                                                                        |
| :----------------------------- | :------------------------------------------------------------------------- |
| "relation does not exist"      | `npm run db:push`                                                          |
| RLS blocking queries           | Check policies in Supabase Dashboard, verify user role                     |
| Drizzle migration errors       | `npm run db:generate` then `npm run db:push`                               |
| Drizzle standalone index crash | Define indexes inside `pgTable()` callback, not standalone (Drizzle #5064) |
| Connection pool exhausted      | Use pooled connection string in `DATABASE_URL`                             |
| Supabase 429 errors            | Implement client-side caching, use Realtime for live data                  |

> **Drizzle Index Gotcha:** Standalone index definitions (e.g., `export const idx = index(...).on(table.col)`) cause `JSON.parse("undefined")` during production builds with Turbopack. Always define indexes inside the `pgTable()` callback's third argument.

## Payments

| Problem                     | Fix                                                                                                                                     |
| :-------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| Webhook not processing      | Verify `{PROVIDER}_WEBHOOK_SECRET`, check provider dashboard logs                                                                       |
| "Customer not found"        | Check `stripe_customer_id` in profiles table                                                                                            |
| Subscription not updating   | Enable required webhook events in provider dashboard                                                                                    |
| Test mode works, live fails | Switch to live API keys, update webhook endpoint URL                                                                                    |
| Creem webhook 401           | Verify `CREEM_WEBHOOK_SECRET` matches the secret in Creem dashboard; check `crypto.timingSafeEqual` HMAC                                |
| Dodo orphaned records       | The `syncSubscriptionToDb` logic requires a valid `userId`; check webhook payload contains user reference                               |
| Sentry not capturing errors | Verify `@sentry/nextjs` is installed; all providers use `captureError()` not `console.error`                                            |
| Health check false-positive | If using Dodo or Creem, ensure `DODO_PAYMENTS_API_KEY` / `CREEM_API_KEY` env vars are set; `checkPaymentProvider()` maps these natively |

**Local webhook testing (Stripe):**

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## AI & Voice

| Problem                    | Fix                                                                                                                |
| :------------------------- | :----------------------------------------------------------------------------------------------------------------- |
| "API key not valid"        | Verify `GEMINI_API_KEY`, ensure Gemini API is enabled                                                              |
| Embeddings failing         | Use `apiVersion: "v1"` for `text-embedding-004`                                                                    |
| Chat widget not loading    | Check `config.features.aiChat` is `true`                                                                           |
| Projects page redirects    | Check `config.features.projects` is `true` in `lib/config/app.ts`                                                  |
| Org pages not working      | Check `config.features.organizations` is `true`                                                                    |
| Seat billing not working   | `isSeatsEnabled()` requires `features.organizations` to be `true`                                                  |
| AI client not initializing | `getGeminiClient()` singleton in `lib/ai/client.ts` requires `GEMINI_API_KEY`; calls `isGeminiEnabled()` to verify |
| RAG not finding docs       | Re-embed after model changes, check pgvector extension                                                             |
| Mic access denied          | HTTPS required (or localhost), check browser permissions                                                           |
| Audio playback silent      | Check `ELEVENLABS_API_KEY`, ensure user has interacted with page                                                   |
| Duplicate messages         | Add content-based deduplication in chat widget state                                                               |

## Analytics

| Problem                            | Fix                                                                                                            |
| :--------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| Analytics not loading              | Verify `NEXT_PUBLIC_ANALYTICS_PROVIDER` matches a valid provider name (e.g., `posthog`, `mixpanel`, `ga4`)     |
| PostHog events not tracking        | PostHog uses NPM SDK (`posthog-js`); verify host URL starts with `https:`                                      |
| Mixpanel not initializing          | Mixpanel uses NPM SDK (`mixpanel-browser`); token must pass regex validation                                   |
| GA4 measurement ID rejected        | Only `G-` prefixed IDs are accepted; legacy `UA-` property IDs are rejected                                    |
| Duplicate `trackPageView()` events | Plausible, Pirsch, and DataFast auto-track page views — `trackPageView()` is a no-op for these providers       |
| SSR hydration errors               | `SSR_NOOP_ADAPTER` prevents client analytics from instantiating on the server; verify `"use client"` directive |
| PII in analytics events            | `trackSignup()` excludes email; `getRecentApiLogs()` excludes IP/UA/error from frontend                        |
| Umami `identify()` fails           | Ensure single merged object `{ id: userId, ...traits }` (V2 API signature)                                     |
| Unhandled promise rejection        | Vemetric tracking calls include `.catch()` handlers; check other async providers                               |

## Frontend & Styling

| Problem                      | Fix                                                                         |
| :--------------------------- | :-------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Hydration mismatch           | Wrap client-only values in `useEffect`, or use `suppressHydrationWarning`   |
| Styles not applying          | Import from `@/components/ui/`, restart dev server                          |
| Dark mode broken             | Use `bg-background` / `text-foreground`, not hardcoded colors               |
| Card styling inconsistent    | Use `GlowCard` component, not inline glassmorphism styles                   |
| Chart colors wrong           | Use `CHART_COLORS` from `@/lib/constants/chart-colors`                      |
| Fonts not loading            | Check layout.tsx font definitions, verify Tailwind config                   |
| Motion bloat                 | `import { m } from "motion/react"` (not `framer-motion`)                    |
| Empty `src` React warning    | Pass `undefined` to `<AvatarImage src>`, not `""`, when no URL is available |
| React Compiler infinite loop | `useCallback`/`useMemo` missing on functions passed as props                | Wrap functions with `useCallback` and explicit dependency arrays; ensure `useEffect` dependencies reference stable refs |
| Onboarding skips steps       | `handleKeyDown` fires completion on wrong step                              | Step progression logic must be sequential: Step 4 → Step 5 → Complete; never set `completed: true` from Step 4          |

## Build & Deployment

| Problem                        | Fix                                                                      |
| :----------------------------- | :----------------------------------------------------------------------- |
| Build failing                  | `npm run type-check`, verify env vars, check imports                     |
| Env vars not loading (Vercel)  | Set in Project Settings for correct environment, redeploy                |
| Env vars not loading (Railway) | Check Variables tab, use `railway variables` CLI                         |
| CSP errors in console          | Verify nonce-based CSP in `proxy.ts`; check `'strict-dynamic'` directive |
| Deployment timeouts            | Increase build timeout, remove unused packages                           |
| 500 errors in production       | Check runtime logs, verify `DATABASE_URL` and API keys                   |

## Passkeys & MFA

| Problem                    | Fix                                                                     |
| :------------------------- | :---------------------------------------------------------------------- |
| Passkey registration fails | Chrome/Edge/Firefox/Safari 14+, HTTPS required,`rpID` must match domain |
| Challenge expired          | Complete registration within 60 seconds                                 |
| MFA "Invalid TOTP code"    | Sync authenticator app clock (30-second windows)                        |
| AAL2 not reached           | Call `getAuthenticatorAssuranceLevel()` to verify                       |

## i18n

| Problem                     | Fix                                                         |
| :-------------------------- | :---------------------------------------------------------- |
| Locale switcher not visible | Set `features.i18n: true` in `lib/config/app.ts`            |
| Translations not loading    | Check `locales/frontend/{locale}.ts` has the key            |
| Wrong namespace             | Verify `useTranslations('namespace')` matches top-level key |
| Cache stale                 | `rm -rf .next && npm run dev`                               |

## Background Jobs (Trigger.dev)

| Problem                | Fix                                               |
| :--------------------- | :------------------------------------------------ |
| Tasks not executing    | Add `TRIGGER_SECRET_KEY` to `.env.local`          |
| Task not registered    | Export task from `trigger/` directory             |
| Dev mode not connected | Run `npx trigger.dev dev` alongside `npm run dev` |
| Tasks failing silently | Check Trigger.dev dashboard → Runs for errors     |

## oRPC API

| Problem                    | Fix                                                                                         |
| :------------------------- | :------------------------------------------------------------------------------------------ |
| `/api/rpc/*` returns 404   | Verify `app/api/rpc/[...path]/route.ts` exists                                              |
| Type errors                | Regenerate types: `npm run db:push`                                                         |
| Input validation fails     | Check Zod schema matches client payload                                                     |
| Generic 500 on all errors  | `ORPCError("NOT_FOUND")` with i18n messaging replaces `throw new Error()` for correct codes |
| Wrong RPC base URL         | `lib/rpc/client.ts` derives origin from `config.app.url` (not hardcoded `localhost:3000`)   |
| i18n overhead on disabled  | `lib/rpc/routers/billing.ts` defers `getTranslations()` until after `isCreditsEnabled()`    |
| Translation namespace miss | RPC server uses `Common.serverErrors` namespace (not bare `serverErrors`)                   |

## Unit Testing (Vitest)

| Problem                                        | Fix                                                                                                                                         |
| :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `redirect` throws `NEXT_REDIRECT` in test      | Use stable wrapper: `const mockRedirect = vi.fn()` + `vi.mock("next/navigation", () => ({ redirect: (...args) => mockRedirect(...args) }))` |
| Class constructor mock fails with `new`        | Use `function()` syntax instead of arrow function: `const MyClass = function(this: unknown) { ... }`                                        |
| Module mock not resolving                      | Use aliased paths (`@/lib/...`) matching `vitest.config.ts` `resolve.alias`, not relative paths                                             |
| Mock reference stale after `vi.resetModules()` | **Don't use `vi.resetModules()`** — it invalidates top-level mock references. Use wrapper functions instead                                 |
| `db.update()` / `db.query` chain errors        | Mock the full Drizzle chain:`db.update().set().where()` — each method must return the next mock object                                      |
| `getTranslations` signature mismatch           | Mock as `vi.fn().mockImplementation(async () => (key: string) => key)` — async wrapper, sync accessor                                       |
| `drizzle-orm` `sql` not mocked                 | Add `sql: Object.assign((strings, ...values) => ({ type: "sql", strings, values }), { raw: vi.fn() })`                                      |
| Auth mocks missing `requireUser`/`getUser`     | Export all three (`requireUser`, `getUser`, `createClient`) from `@/lib/auth/server` mock                                                   |
| MFA `enrollMfa` test fails on `listFactors`    | Mock `mfa.listFactors()` to return `data: { totp: [] }` in enrollment test describes — prevents `undefined` destructure crash               |
| `isValidIp()` rejects valid IPv6               | `isValidIpv6()` uses structural validation (not regex); accepts `::1` and `2001:db8::1`                                                     |
| `formatCompactCurrency(-500)` returns `$-500`  | `Math.abs()` mapping ensures negative sign precedes dollar sign (`-$500`)                                                                   |

**Quick diagnostic:**

```bash
# Run all unit tests
npm test

# Run a single file
npm test -- tests/unit/actions/billing.test.ts

# Run with verbose output
npm test -- --reporter=verbose
```

## Super Admin

| Problem                       | Fix                                                                      |
| :---------------------------- | :----------------------------------------------------------------------- |
| Can't access `/super-admin/*` | Verify `role = 'super-admin'` in profiles table                          |
| Redirects to `/dashboard`     | Ensure `SUPABASE_SECRET_KEY` is set — middleware needs it for RLS bypass |
| Tickets not visible in admin  | Check query uses `role === "super-admin"` (not `"admin"`)                |
| Admin actions not logging     | Check RLS allows admin inserts to `activity_logs`                        |
| Role change not taking effect | User must log out and log back in                                        |

See also: [GETTING_STARTED.md](./GETTING_STARTED.md) · [AUTHENTICATION.md](./AUTHENTICATION.md) · [DEPLOYMENT.md](./DEPLOYMENT.md)

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
