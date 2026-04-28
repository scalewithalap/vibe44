---
name: debugging
description: Use when investigating build failures, runtime errors, test failures, production incidents, provider failures, or unexpected behavior.
argument-hint: "[issue-description]"
---

# Debugging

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

> 📖 **Reference:** [docs/getting-started/TROUBLESHOOTING_GUIDE.md](../../docs/getting-started/TROUBLESHOOTING_GUIDE.md)

## Decision Tree

```
Error Type?
├── Build Error → Step 1
├── Runtime Error → Step 2
├── Database Error → Step 3
├── Auth Error → Step 4
├── Payment Error → Step 5
└── i18n Error → Step 6
```

## 1. Build Errors

// turbo

```bash
npm run type-check
```

| Error Pattern                    | Fix                                                       |
| :------------------------------- | :-------------------------------------------------------- |
| `Cannot find module`             | Check import paths, run `npm install`                     |
| `Type 'X' is not assignable`     | Fix type mismatch (check schema types)                    |
| `Property 'X' does not exist`    | Check column name in `lib/db/schema/` domain file         |
| `'X' is declared but never used` | Remove unused imports or prefix with `_`                  |
| `Module '"motion/react"' has no` | Use `m` not `motion` — `import { m } from "motion/react"` |

## 2. Runtime Errors

### Environment Logger

Use `lib/system/logger.ts` — auto-detects environment:

| Environment   | Behavior                         |
| :------------ | :------------------------------- |
| Development   | Full debug output to console     |
| Production    | Structured JSON + Sentry capture |
| Test (Vitest) | Suppressed (silent)              |

```typescript
import { log } from "@/lib/system/logger";
log.debug("Debug info", { context: "module" });
log.warn("Warning", { context: "module" });
log.error("Error occurred", { error, context: "module" });
```

> ❌ NEVER use raw `console.log` / `console.warn` / `console.error` in production code.

### Common Runtime Issues

| Issue                    | Check                                                           |
| :----------------------- | :-------------------------------------------------------------- |
| Hydration mismatch       | `useId()` from Radix UI; check SSR/CSR content equality         |
| FOUC (flash of unstyled) | Theme detection in `<html>` via `next-themes`                   |
| Motion errors            | LazyMotion provider wrapping; `m.div` not `motion.div`          |
| CSRF token errors        | `csrfFetch()` for mutating endpoints; check `CsrfProvider`      |
| Analytics not tracking   | Feature flag `isAnalyticsEnabled()`; check NextScript injection |

## 3. Database Errors

| Error Pattern                  | Fix                                                    |
| :----------------------------- | :----------------------------------------------------- |
| `relation "X" does not exist`  | Table not created — run `npm run db:push`              |
| `permission denied for table`  | RLS blocking — check policies in `supabase/schema.sql` |
| `duplicate key value violates` | Unique constraint hit — check insert logic             |
| `column "X" does not exist`    | Schema drift — update migration, push again            |

// turbo
Check database connectivity:

```bash
npx drizzle-kit studio
```

## 4. Auth Errors

| Issue                      | Check                                                           |
| :------------------------- | :-------------------------------------------------------------- |
| `requireUser()` throws     | User not authenticated — check middleware, Supabase session     |
| MFA loop                   | AAL check in middleware; `mfa.getAuthenticatorAssuranceLevel()` |
| Passkey registration fails | WebAuthn API route returns proper challenge                     |
| OAuth redirect fails       | `NEXT_PUBLIC_SITE_URL` matches domain; callback URL in provider |
| Magic link not arriving    | Check email provider config; Supabase SMTP settings             |

> 📖 **Deep Dive:** [docs/architecture/AUTHENTICATION.md](../../docs/architecture/AUTHENTICATION.md) · [docs/getting-started/TROUBLESHOOTING_GUIDE.md](../../docs/getting-started/TROUBLESHOOTING_GUIDE.md)

## 5. Payment Errors

| Issue                        | Check                                                                                     |
| :--------------------------- | :---------------------------------------------------------------------------------------- |
| Webhook not received         | URL configured in provider dashboard; check provider logs                                 |
| Signature verification fails | Webhook secret matches `.env`; raw body (not parsed JSON)                                 |
| Subscription not syncing     | `syncSubscriptionToDb` userId guard; check idempotency keys                               |
| Webhook replay skipped       | Expected when `webhook_logs.status = 'success'` or active `processing` is under 5 minutes |
| Webhook retry not running    | Confirm row is `failed` or stale `processing`; `attempts` should increment on claim       |
| Duplicate billing rows       | Confirm provider-resource unique indexes exist for subscription/payment IDs               |
| Creem retries duplicate      | Confirm payload contains durable `event.id`; missing IDs must be rejected                 |
| Checkout redirect fails      | Price IDs match provider; return URLs correct                                             |

> 📖 **Deep Dive:** [docs/architecture/PAYMENTS.md](../../docs/architecture/PAYMENTS.md)

## 6. i18n Errors

| Issue                          | Check                                                      |
| :----------------------------- | :--------------------------------------------------------- |
| Missing translation key        | Key exists in ALL 3 locale files; correct namespace used   |
| `MISSING_MESSAGE`              | Namespace mismatch — check routing table in i18n SKILL.md  |
| Build fails on getTranslations | API route missing `export const dynamic = "force-dynamic"` |

// turbo
Run validation scripts:

```bash
npx tsx scripts/find-missing-locale-keys.ts
npx tsx scripts/find-missing-translations.ts
```

## Quick Diagnostic Commands

// turbo

```bash
# Type check
npm run type-check

# Lint check
npm run lint

# Run all tests
npm test

# Check database
npx drizzle-kit studio

# i18n validation
npx tsx scripts/find-missing-translations.ts
```
