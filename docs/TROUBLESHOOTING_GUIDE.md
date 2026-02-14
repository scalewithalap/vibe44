# Troubleshooting Guide

> **Purpose**: Consolidated debugging guide for common issues across the AgentNative stack.
> **Search Tip**: Use `Ctrl+F` to search for error messages — each section title includes the exact error string.

> 💡 **Debugging Philosophy:** Most AgentNative issues fall into 3 categories:
>
> 1. **Environment Variables** (~60% of issues) → Missing or incorrect `.env.local` values
> 2. **Service Connections** (~25% of issues) → Supabase, payment provider, or Redis not reachable
> 3. **Code Patterns** (~15% of issues) → Wrong import paths, hydration mismatches, or stale cache
>
> **Start with Section 1** for environment issues. If the dev server starts but features fail, jump to the relevant section (Auth, Payments, AI, etc.).

> [!TIP]
> **Quick Triage:** Run `npm run type-check` first. If it passes with zero errors, the issue is likely environmental (missing env vars or service connectivity), not code-related.

---

## Table of Contents

1. [Development Environment](#1-development-environment)
2. [Authentication Issues](#2-authentication-issues)
3. [Database &amp; Supabase](#3-database--supabase)
4. [Payment System](#4-payment-system)
5. [AI &amp; Chat Widget](#5-ai--chat-widget)
6. [Frontend &amp; Styling](#6-frontend--styling)
7. [Build &amp; Deployment](#7-build--deployment)
8. [Performance Issues](#8-performance-issues)
9. [Passkeys &amp; MFA](#9-passkeys--mfa)
10. [Internationalization (i18n)](#10-internationalization-i18n)
11. [Background Jobs (Trigger.dev)](#11-background-jobs-triggerdev)
12. [oRPC API Layer](#12-orpc-api-layer)

---

## 1. Development Environment

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**

```bash
npx kill-port 3000
npm run dev
```

---

### Node Version Mismatch

**Symptom:** Unexpected syntax errors or module resolution failures.

**Solution:**

```bash
node -v  # Should be 20+
nvm use 20  # If using nvm
```

---

### Dependencies Not Installing

**Solution:**

```bash
rm -rf node_modules package-lock.json
npm install
```

---

### TypeScript Errors

```bash
npm run type-check
```

**Common Fixes:**

- Never use `any` — use `unknown` with type guards
- Regenerate types after schema changes: `npm run db:push`
- Check for missing imports

---

## 2. Authentication Issues

### "Invalid login credentials"

**Causes:**

1. Wrong email/password combination
2. User doesn't exist
3. Email not verified (if required)

**Solution:**

- Check Supabase Auth dashboard for user status
- Verify email verification settings in Supabase

---

### Magic Link Not Arriving

**Causes:**

1. Email in spam folder
2. Supabase email rate limits
3. Incorrect SMTP configuration

**Solution:**

```bash
# Check Supabase logs
# Dashboard → Authentication → Logs
```

---

### Session Not Persisting

**Causes:**

1. Cookies blocked by browser
2. Incorrect `NEXT_PUBLIC_SUPABASE_URL`
3. Third-party cookie settings

**Solution:**

- Verify environment variables
- Check browser cookie settings
- Test in incognito mode

---

### OAuth Redirect Issues

**Causes:**

1. Missing redirect URL in provider settings
2. Incorrect callback URL

**Solution:**
Add to OAuth provider settings:

```
http://localhost:3000/auth/callback
https://your-domain.com/auth/callback
```

---

### Password Reset Issues

#### "401 Invalid/Expired Link" or PKCE Errors

**Symptom:** User clicks password reset email link and sees 401 Unauthorized or PKCE code verification errors.

**Cause:** The reset link contains a `code` parameter that must be exchanged server-side. Client-side exchange fails due to PKCE flow restrictions.

**Solution:**

1. **Ensure `/auth/callback` route exists** and exchanges the code:

```typescript
// app/auth/callback/route.ts
const { error } = await supabase.auth.exchangeCodeForSession(code);
```

2. **Verify Forgot Password uses the callback redirect**:

```typescript
// In forgot-password action
await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${baseUrl}/auth/callback?next=/reset-password`,
});
```

3. **Check middleware** – `/reset-password` must NOT be in `AUTH_ROUTES` (to allow authenticated users to access the form after callback).

---

#### User Redirected to Dashboard Before Resetting Password

**Cause:** `/reset-password` is listed in `AUTH_ROUTES`, so middleware redirects authenticated users to dashboard.

**Solution:**

```typescript
// proxy.ts
const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];
// Note: /reset-password is intentionally EXCLUDED
```

---

#### Password Changed But User Still Logged In

**Cause:** Session not invalidated after password update.

**Solution:**

After successful password update, call `signOut()`:

```typescript
// In reset-password-form.tsx
await supabase.auth.signOut();
router.push("/login");
```

## 3. Database & Supabase

### "relation does not exist"

**Cause:** Schema not pushed to database.

**Solution:**

```bash
npm run db:push
```

---

### RLS Policy Blocking Queries

**Symptom:** Queries return empty results or 403 errors.

**Solution:**

1. Check Supabase Dashboard → Table Editor → RLS policies
2. Verify user has required role
3. Test with `service_role` key (development only)

---

### Drizzle Migration Errors

**Solution:**

```bash
npm run db:generate  # Generate migration
npm run db:push      # Apply schema
```

---

### Connection Pool Exhausted

```
Error: too many connections for role
```

**Solution:**

- Use connection pooler (Supabase provides this)
- Set `DATABASE_URL` to pooled connection string
- Check for unclosed connections in code

---

### Supabase Rate Limits

**Symptom:** 429 Too Many Requests

**Solution:**

- Implement client-side caching
- Use Supabase Realtime for live data
- Contact Supabase for limit increase

---

## 4. Payment System

### Stripe Webhook Failures

**Symptom:** Webhook events not processing.

**Diagnosis:**

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

**Common Fixes:**

1. Verify `STRIPE_WEBHOOK_SECRET` matches
2. Check webhook endpoint URL in Stripe Dashboard
3. Review webhook logs in Stripe Dashboard

---

### "Customer not found"

**Cause:** Stripe customer ID not synced to database.

**Solution:**

1. Check `stripe_customer_id` in profiles table
2. Manually sync from Stripe Dashboard
3. Review webhook processing for customer creation

---

### Subscription Not Updating

**Cause:** Webhook not processing subscription events.

**Solution:**

1. Enable these webhook events in Stripe:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
2. Check webhook logs for errors

---

### Test Mode vs Live Mode

**Symptom:** Payments work in test but fail in production.

**Solution:**

- Ensure production uses `STRIPE_SECRET_KEY` (live key)
- Update webhook endpoints for production URL
- Verify webhook signature with production secret

---

## 5. AI & Chat Widget

### Gemini API Errors

```
Error: API key not valid
```

**Solution:**

- Verify `GEMINI_API_KEY` in environment
- Check API key permissions in Google Cloud Console
- Ensure Gemini API is enabled

---

### Embeddings Failing

**Cause:** Wrong model version or API configuration.

**Solution:**

```typescript
// Correct embedding model configuration
const embeddingModel = genAI.getGenerativeModel(
  { model: "text-embedding-004" },
  { apiVersion: "v1" }, // Required for embedding models
);
```

---

### Chat Widget Not Loading

**Causes:**

1. Missing `MotionProvider` wrapper
2. JavaScript errors in console
3. Feature flag disabled

**Solution:**

1. Check `config.features.aiChat` is `true`
2. Verify `MotionProvider` wraps the app in layout
3. Check browser console for errors

---

### RAG Not Finding Documents

**Causes:**

1. Documents not embedded
2. Wrong embedding model
3. Similarity threshold too high

**Solution:**

1. Re-embed documents after model changes
2. Verify pgvector extension is enabled
3. Lower similarity threshold in query

---

### AI Responses Slow

**Solution:**

- Use streaming responses (default)
- Check network latency to Gemini API
- Consider caching frequent queries

---

### Duplicate Messages in Chat

**Symptom:** User messages or AI responses appear twice in chat widget.

**Causes:**

1. Message saved twice in API route
2. Missing deduplication in chat widget state

**Solution:**

```tsx
// Add content-based deduplication in chat widget
setMessages((prev) => {
  const lastMessage = prev[prev.length - 1];
  if (
    lastMessage?.role === "assistant" &&
    lastMessage.content === incomingMessage.content
  ) {
    return prev; // Skip duplicate
  }
  return [...prev, incomingMessage];
});
```

---

### Tickets Not Appearing in Admin Panel

**Symptom:** Support tickets created successfully but not visible in `/super-admin/tickets`.

**Causes:**

1. Wrong admin role check (`"admin"` instead of `"super-admin"`)
2. Incorrect conditional query logic

**Solution:**

1. Verify user has `role = 'super-admin'` in profiles table
2. Check `getTickets()` function uses correct role:

```typescript
// ✅ CORRECT
const isAdmin = profile?.role === "super-admin";

// ❌ WRONG
const isAdmin = profile?.role === "admin";
```

3. Ensure query builds correctly without where clause for admins:

```typescript
const tickets = isAdmin
  ? await baseQuery.orderBy(desc(supportTickets.createdAt)).limit(100)
  : await baseQuery
      .where(eq(supportTickets.userId, user.id))
      .orderBy(desc(supportTickets.createdAt))
      .limit(100);
```

---

### Admin Panel Not Updating in Real-Time

**Symptom:** New chat messages don't appear in admin panel until page refresh.

**Cause:** Missing Supabase Realtime broadcasts after database writes.

**Solution:**

Ensure broadcasts happen after every `addMessage()` call:

```typescript
import { broadcastToChannel } from "@/lib/realtime/broadcast";

// After saving message to DB
await broadcastToChannel(`support-${conversationId}`, "new_message", {
  id: savedMessage.id,
  role: savedMessage.role,
  content: savedMessage.content,
  createdAt: savedMessage.createdAt,
});
```

### Voice Chat Issues

#### Microphone Access Denied

**Symptom:** User clicks mic, toast says "Microphone access denied".
**Solution:**

1. Check browser permissions for the site.
2. Ensure site is served over **HTTPS** (required for `getUserMedia`).
3. On macOS, check System Settings > Privacy & Security > Microphone.

#### Audio Playback Silent

**Symptom:** AI text appears, but no audio plays.
**Solution:**

1. Check `ELEVENLABS_API_KEY` in `.env`.
2. Verify **Web Audio API** support (modern browsers only).
3. Check console for `NotSupportedError` or `AudioContext` errors.
4. Ensure user has interacted with the document (browser autoplay policy).

---

## 6. Frontend & Styling

### Hydration Mismatch

```
Error: Hydration failed because the initial UI does not match...
```

**Causes:**

1. Non-deterministic rendering (dates, `Math.random()`)
2. Browser extensions modifying DOM
3. Different server/client state

**Solutions:**

```tsx
// Use useEffect for client-only values
const [mounted, setMounted] = useState(false);
useEffect(() => setMounted(true), []);
if (!mounted) return null;

// Or suppress warning on specific elements
<div suppressHydrationWarning>{new Date().toLocaleString()}</div>;
```

---

### Styles Not Applying

**Causes:**

1. Wrong import path
2. Tailwind class not included
3. CSS specificity issues

**Solutions:**

- Import from `@/components/ui/` (not raw libraries)
- Check `globals.css` for missing imports
- Restart dev server after config changes

---

### Dark Mode Not Working

**Cause:** Hardcoded colors instead of theme variables.

**Solution:**

```tsx
// ❌ Wrong
<div className="bg-white text-black" />

// ✅ Correct
<div className="bg-background text-foreground" />
```

---

### Inconsistent Card Styling

**Cause:** Duplicated glassmorphism styles instead of using `GlowCard`.

**Solution:**

```tsx
// ❌ Wrong - duplicated inline styles
<Card style={{ boxShadow: "0 8px 32px #8b5cf640", ... }}>

// ✅ Correct - use GlowCard component
import { GlowCard } from "@/components/ui/glow-card";
<GlowCard color="violet">{/* content */}</GlowCard>
```

---

### Chart Colors Inconsistent

**Cause:** Hardcoded hex colors in chart components.

**Solution:**

```tsx
// ❌ Wrong - hardcoded colors
<Area stroke="#8b5cf6" fill="#8b5cf6" />;

// ✅ Correct - use CHART_COLORS
import { CHART_COLORS } from "@/lib/chart-colors";
<Area stroke={CHART_COLORS.primary} fill={CHART_COLORS.primary} />;
```

### Fonts Not Loading

**Causes:**

1. Network issues with Google Fonts
2. Incorrect variable usage
3. Font not defined in layout

**Solution:**

- Check `app/layout.tsx` for font definitions
- Verify font variables in Tailwind config
- Use fallback system fonts

---

### Motion Animation Issues

**Cause:** Importing from wrong package.

**Solution:**

```tsx
// ❌ Wrong - adds ~100KB
import { motion } from "framer-motion";

// ✅ Correct - uses LazyMotion (~15KB)
import { m } from "motion/react";
```

---

### Sidebar Not Visible After Login

**Cause:** Soft navigation doesn't trigger layout refresh.

**Solution:**

```tsx
// Use hard navigation after auth state changes
window.location.href = "/dashboard";

// NOT this (soft navigation)
router.push("/dashboard");
```

---

## 7. Build & Deployment

### Build Failing

```bash
npm run build
```

**Common Fixes:**

1. Run `npm run type-check` to find TypeScript errors
2. Check for missing environment variables
3. Verify all imports resolve correctly

---

### Environment Variables Not Loading

**Vercel:**

- Check Environment Variables in Project Settings
- Ensure variables are set for correct environment (Production/Preview)
- Redeploy after adding variables

**Railway:**

- Check Variables tab in service settings
- Use `railway variables` CLI to verify

---

### Deployment Timeouts

**Cause:** Build taking too long.

**Solutions:**

- Increase build timeout in platform settings
- Optimize dependencies (remove unused packages)
- Use build cache

---

### 500 Errors in Production

**Diagnosis:**

1. Check runtime logs in Vercel/Railway
2. Review function logs
3. Verify all environment variables are set

**Common Causes:**

- Missing `DATABASE_URL`
- Invalid API keys
- RLS policies blocking service role

---

## 8. Performance Issues

### Slow Initial Load

**Solutions:**

1. Check bundle size: `npm run build` and review output
2. Ensure dynamic imports for heavy libraries
3. Verify LazyMotion is used (not full motion library)

---

### Charts Not Rendering

**Cause:** Recharts not dynamically imported.

**Solution:**

```tsx
// Use dynamic import
const DynamicChart = dynamic(
  () => import("./overview-chart").then((mod) => mod.OverviewChart),
  { ssr: true, loading: () => <Skeleton /> },
);
```

---

### Memory Leaks

**Symptoms:** Browser tab crashes, high memory usage.

**Common Causes:**

1. Uncleaned subscriptions
2. Event listeners not removed
3. Large state accumulation

**Solution:**

```tsx
useEffect(() => {
  const subscription = subscribe();
  return () => subscription.unsubscribe(); // Cleanup
}, []);
```

---

### Bundle Size Too Large

**Diagnosis:**

```bash
npm run build
# Check .next/analyze if configured
```

**Solutions:**

1. Audit heavy dependencies: `npx depcheck`
2. Use named imports: `import { Button } from "lucide-react"`
3. Dynamic import large libraries
4. Remove unused components

---

## Quick Reference

| Issue                 | Quick Fix                                   |
| :-------------------- | :------------------------------------------ |
| Port in use           | `npx kill-port 3000`                        |
| TypeScript errors     | `npm run type-check`                        |
| DB schema out of sync | `npm run db:push`                           |
| Missing types         | `npm run db:generate`                       |
| Build fails           | Check env vars, run `npm run build` locally |
| Auth not working      | Verify Supabase env vars                    |
| Payments failing      | Check Stripe webhook secret                 |
| AI not responding     | Verify `GEMINI_API_KEY`                     |
| Dark mode broken      | Use semantic color tokens                   |
| Motion bloat          | Use `m` from `motion/react`                 |

---

## Super Admin / Role Management

### User Can't Access Admin Panel

**Symptoms:** User sees 403 or redirect when accessing `/super-admin/*` routes.

**Solution:**

1. **Verify role in database:**

```sql
SELECT id, email, role FROM profiles WHERE email = 'target@example.com';
```

2. **If `role` is not `"super-admin"`, grant Super Admin:**

```sql
UPDATE profiles SET role = 'super-admin' WHERE email = 'target@example.com';
```

3. **Instruct user to log out and log back in** – session tokens cache the role.

### Admin Actions Not Logging

Ensure `activity_logs` INSERT is not failing. Check RLS policies allow admin inserts.

---

## 9. Passkeys & MFA

### Passkey Registration Fails

```
Error: The operation either timed out or was not allowed
```

| Root Cause                       | Fix                                                                        |
| :------------------------------- | :------------------------------------------------------------------------- |
| Browser doesn't support WebAuthn | Use Chrome, Edge, Firefox, or Safari 14+                                   |
| `rpID` mismatch                  | Ensure `NEXT_PUBLIC_APP_URL` matches the domain passkeys are registered on |
| HTTPS required                   | WebAuthn requires HTTPS (or `localhost` for development)                   |
| Challenge expired                | Registration must complete within 60 seconds                               |

### MFA Verification Fails

```
Error: Invalid TOTP code
```

| Root Cause              | Fix                                                        |
| :---------------------- | :--------------------------------------------------------- |
| Time drift              | Authenticator app clock must be synced (30-second windows) |
| Wrong factor ID         | Verify `factorId` matches the enrolled TOTP factor         |
| AAL2 not reached        | Call `getAuthenticatorAssuranceLevel()` to verify          |
| Factor already verified | Each code is single-use; wait for next refresh             |

---

## 10. Internationalization (i18n)

### Locale Switcher Not Visible

| Root Cause                   | Fix                                          |
| :--------------------------- | :------------------------------------------- |
| Feature flag disabled        | Set `features.i18n: true` in `lib/config.ts` |
| Header not re-rendering      | Hard refresh (`Ctrl+Shift+R`) after toggling |
| Missing `NEXT_LOCALE` cookie | Check browser cookies for `NEXT_LOCALE`      |

### Translations Not Loading

| Root Cause                   | Fix                                                                  |
| :--------------------------- | :------------------------------------------------------------------- |
| Missing translation key      | Check `locales/frontend/{locale}.ts` has the key; falls back to `en` |
| Wrong namespace in component | Verify `useTranslations('namespace')` matches JSON top-level key     |
| Next.js cache stale          | Run `rm -rf .next && npm run dev`                                    |
| Email translations not found | Verify `locales/emails/{locale}.ts` exists                           |

---

## 11. Background Jobs (Trigger.dev)

### Tasks Not Executing

| Root Cause                   | Fix                                                    |
| :--------------------------- | :----------------------------------------------------- |
| Missing `TRIGGER_SECRET_KEY` | Add it to `.env.local` from Trigger.dev dashboard      |
| Task not registered          | Ensure task file is exported from `trigger/` directory |
| Cron syntax error            | Validate with[crontab.guru](https://crontab.guru/)     |
| Dev mode not connected       | Run `npx trigger.dev dev` alongside `npm run dev`      |

### Tasks Failing Silently

| Root Cause       | Fix                                                         |
| :--------------- | :---------------------------------------------------------- |
| No error logging | Check Trigger.dev dashboard → Runs for error details        |
| Missing env vars | Trigger.dev tasks need env vars configured in the dashboard |
| Timeout exceeded | Increase `maxDuration` in task config                       |

---

## 12. oRPC API Layer

### `/api/rpc/*` Returns 404

| Root Cause                | Fix                                                    |
| :------------------------ | :----------------------------------------------------- |
| Route handler not created | Verify `app/api/rpc/[...path]/route.ts` exists         |
| Incorrect procedure path  | Check procedure is registered in the router            |
| Missing middleware        | Ensure `authMiddleware` is applied to protected routes |

### oRPC Type Errors

| Root Cause             | Fix                                              |
| :--------------------- | :----------------------------------------------- |
| Schema out of sync     | Regenerate types:`npm run db:push`               |
| Input validation fails | Check Zod schema matches the client-sent payload |
| Client import wrong    | Use `import { client } from '@/lib/rpc/client'`  |

---

## Getting Help

If you can't resolve an issue:

1. **Check existing docs**: See relevant section in `docs/`
2. **Search GitHub Issues**: (if applicable)
3. **Contact Support**: [hi@scalewithalap.com](mailto:hi@scalewithalap.com)

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
