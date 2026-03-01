---
description: How to debug and troubleshoot common issues
---

# Debugging Workflow

## 1. Identify the Error Type

### Build Errors (TypeScript)

// turbo

```bash
npx tsc --noEmit
```

### Runtime Errors

Check browser console and terminal for stack traces.

### Database Errors

Check Supabase Dashboard → Logs → Postgres

## 2. Common Issues & Solutions

### "Module not found"

1. Check import path is correct
2. Verify file exists at specified location
3. Check for case sensitivity issues

### "Type 'X' is not assignable to type 'Y'"

1. Check the type definitions in the `lib/db/schema/` domain files (e.g., `users.ts`, `billing.ts`)
2. Verify Zod schemas match TypeScript types
3. Use `as const` for literal types

### "RLS policy violation"

1. Check `supabase/schema.sql` for policies
2. Verify `auth.uid()` matches expected user
3. Test in Supabase SQL Editor with:

```sql
SELECT auth.uid();
SELECT * FROM table_name WHERE user_id = auth.uid();
```

### "Webhook signature verification failed"

1. Check webhook secret in `.env.local`
2. Verify payload is raw (not parsed)
3. Check signature header name matches provider
4. Ensure full HTTP headers are passed to `provider.handleWebhook()` — providers like Polar/Dodo need `webhook-id`, `webhook-timestamp`, `webhook-signature`
5. For Creem: verify `CREEM_WEBHOOK_SECRET` and check that `crypto.timingSafeEqual` HMAC verification is working
6. For Dodo: verify the SDK client is instantiated as a singleton (not per-webhook)

### "Duplicate purchases or invoices"

1. Check idempotency key format — must use **entity ID only** (e.g., `order.id`), **not** `${eventType}_${entity.id}`
2. Verify only the primary event triggers DB writes (e.g., `order.created` only, not both `order.created` and `order.paid`)
3. Check `webhook_logs` table for duplicate entries using `isWebhookEventProcessed()`
4. Verify `createInvoice()` includes `providerInvoiceId` to link back to provider
5. SQL cleanup: `DELETE FROM purchases WHERE id NOT IN (SELECT DISTINCT ON (provider_payment_id) id ...)`

### "Rate limit exceeded"

1. Check Upstash Redis configuration
2. Verify rate limit settings in `lib/rate-limit.ts`
3. Check for IP ban in circuit breaker

### "Impersonation shows super-admin's data"

1. Verify the data-fetching function calls `getEffectiveUserId(user.id)` from `@/lib/admin/impersonation`
2. Check that write operations still use the raw `user.id` (intentional — prevents accidental data modification)
3. For UI elements: ensure `isImpersonating` flag is passed and used to hide sensitive controls (Delete Account, auth provider)
4. For sidebar: verify `effectiveIsAdmin` is computed from the impersonated user's `role`, not the super-admin's

### "Authentication error" after email verification

1. Verify the `/verified` page (`app/(auth)/verified/page.tsx`) calls `supabase.auth.signOut()` on mount — this clears stale cookies from the code exchange
2. Check that `login-form.tsx` checks MFA status directly on the browser Supabase client (`mfa.getAuthenticatorAssuranceLevel()` + `mfa.listFactors()`) — never via server actions (stale cookies cause desync)
3. Confirm `login-form.tsx` uses `window.location.href = '/dashboard'` (hard navigation), not `router.push()` — stale cookie context on soft navigation causes MFA check failures
4. Check terminal logs: `POST /dashboard` followed by `GET /onboarding` indicates the login succeeded but the middleware redirected due to incomplete onboarding — this is expected behavior, not an error

### "Passkey not found" (400 Bad Request)

1. Compare the `credentialId` offered by the browser with the one stored in the `passkeys` table — they use Base64URL encoding
2. If the IDs don't match, the OS has a **ghost passkey** — a stale credential tied to `localhost` from a previous database wipe/reset
3. Check the server log for `[Passkey Auth] No match found. Stored credential IDs: [...]` — this confirms the mismatch
4. **Resolution:** Purge the stale passkey from OS settings (Windows: Settings → Accounts → Passkeys; macOS: Keychain Access) and re-register via the Settings → Security page
5. This is NOT a code bug — no changes to the authentication route are required

### "Failed to delete account" / CSRF 403 on first visit

1. Check that `proxy.ts` middleware recreates `NextResponse.next({ request })` **after** setting `request.cookies.set("__csrf_token", ...)` — the original response snapshots headers at creation time
2. Verify `(protected)/layout.tsx` reads the token via `getCSRFToken(user.id)` and passes it to `CSRFProvider`
3. Check `csrfFetch()` injects the `X-CSRF-Token` header — if the token prop is empty, the `CSRFProvider` reads `document.cookie` as a fallback (requires \***\*non-HttpOnly\*\*** cookie)
4. If the issue only occurs on the first visit after login (not after page refresh), verify the `__csrf_token` cookie is non-HttpOnly in both `proxy.ts` (Set-Cookie header) and `csrf.ts` (`httpOnly: false`)
5. Layout `redirect()` discards middleware `Set-Cookie` headers — the `CSRFProvider`'s `useEffect` fallback handles this by reading the cookie directly from the browser

### "Maximum update depth exceeded" in onboarding or client components

1. Check for functions passed as props that recreate on every render — the React Compiler optimizes dependency arrays aggressively
2. Wrap dynamic functions in `useCallback` with explicit dependency arrays
3. Verify `useEffect` dependencies reference stable refs, not recreated closures
4. Check checkbox groups use `onCheckedChange` (not `onChange`) with `e.stopPropagation()` to prevent bubbling-induced state loops
5. Defensively memoize context values (e.g., `CSRFContext` state) to prevent cascading re-renders

### React warning: "Empty string passed to src attribute"

1. Pass `undefined` (not `""`) to `<AvatarImage src>` when no URL/preview is available
2. This prevents a redundant network request and properly triggers the `AvatarFallback` component

### MFA bypass on page refresh

1. Check that `proxy.ts` inspects `mfa.getAuthenticatorAssuranceLevel()` on auth routes
2. If the user requires `AAL2` but only has `AAL1`, the middleware blocks the redirect to `/dashboard`
3. Verify `login-form.tsx` has a `useEffect` that auto-detects pending `AAL1` sessions and renders the MFA challenge

### Signup shows success for duplicate email

1. Supabase returns a user object with empty `identities` array for duplicate signups (security best practice — prevents email enumeration)
2. Check `signup-form.tsx` inspects `data.user?.identities` length after `signUp()`
3. If empty, the form should show `emailAlreadyInUse` toast and abort the redirect

## 3. Debugging Tools

### Server-Side Logging

Use the environment-aware logger from `lib/system/logger.ts` — **never raw `console.log`** in server code:

```typescript
import { log } from "@/lib/system/logger";

// log.debug() is a no-op in production — zero I/O overhead
log.debug("[FunctionName] Debug:", { variable });

// log.warn() and log.error() always emit
log.warn("[FunctionName] Warning:", details);
```

> ⚠️ **Rule:** All payment providers and `db-sync.ts` use `log.debug()` / `log.warn()` exclusively. Raw `console.log` is prohibited in `lib/payments/`. All error capture uses `captureError()` from `@sentry/nextjs` — never raw `console.error`.

### Client-Side Debugging

```typescript
// In React component — use console.log only during development
useEffect(() => {
  if (process.env.NODE_ENV === "development") {
    console.log("[ComponentName] State:", state);
  }
}, [state]);
```

### Database Queries

```typescript
import { log } from "@/lib/system/logger";

// Log Drizzle queries (auto-suppressed in production)
const result = await db.select().from(table);
log.debug("[Query] Result:", result);
```

## 4. Check Logs

### Development

- Terminal running `npm run dev`
- Browser DevTools Console

### Production (Vercel)

- Vercel Dashboard → Deployments → Functions → Logs

### Production (Railway)

- Railway Dashboard → Project → Logs

### Supabase

- Dashboard → Logs → API / Postgres / Auth

## 5. Environment Variable Issues

// turbo
Check env vars are loaded:

```bash
npx dotenv-cli -e .env.local -- node -e "console.log(process.env.VARIABLE_NAME)"
```

> **⚠️ Important:** Never check `process.env.NODE_ENV` directly in application code. Use `isDevMode()` or `getEnvironment()` from `@/lib/config`.

## 6. Reset Development State

### Clear Next.js Cache

// turbo

```bash
rm -rf .next
npm run dev
```

### Reset Node Modules

// turbo

```bash
rm -rf node_modules
npm install
```

### Reset Database (Development Only)

// turbo

```bash
npm run db:push --force
```

## Analytics Debugging

If DataFast events aren't appearing in the dashboard:

1. Check `NEXT_PUBLIC_DATAFAST_WEBSITE_ID` is set correctly in `.env.local`
2. Check browser console — in development, events are logged to console
3. Verify `window.datafast` is available (check if script loaded)
4. DataFast ignores `localhost` by default — use your production domain for testing

```typescript
// In development, analytics events log to console:
// [Analytics] Event: signup { email: "...", method: "google" }
```

### Provider-Specific Debugging

| Provider         | Issue                       | Check                                                                                   |
| :--------------- | :-------------------------- | :-------------------------------------------------------------------------------------- |
| PostHog          | Events not tracking         | Uses NPM SDK (`posthog-js`); host URL must start with `https:`                          |
| Mixpanel         | Not initializing            | Uses NPM SDK (`mixpanel-browser`); token validated with regex                           |
| GA4              | Measurement ID rejected     | Only `G-` prefix accepted; legacy `UA-` IDs are rejected                                |
| Plausible/Pirsch | Duplicate page views        | `trackPageView()` is a no-op — these providers auto-track via their scripts             |
| Umami            | `identify()` fails          | V2 API requires single merged object `{ id: userId, ...traits }`                        |
| Vemetric         | Unhandled promise rejection | Async tracking calls include `.catch()` handlers                                        |
| SSR              | Analytics running on server | `SSR_NOOP_ADAPTER` prevents instantiation; verify `"use client"` directive              |
| All              | PII in events               | `trackSignup()` excludes email; `getRecentApiLogs()` excludes IP/UA/error from frontend |

## Escalation Path

1. Check this workflow
2. Check `docs/TROUBLESHOOTING_GUIDE.md` for categorized solutions
3. Search codebase for similar patterns
4. Check `.agent/skills/` for architectural guidance
5. Check `docs/` for setup instructions
6. Review Supabase/Vercel/Provider documentation
