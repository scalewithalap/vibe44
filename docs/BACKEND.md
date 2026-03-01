# Backend

> Server Actions, API routes, validation patterns, security checklist, and code commenting standards.

## Centralized Server Action Utilities

> ⚠️ **MANDATORY:** Never define `ActionResult` or auth helpers locally in action files. Always import from shared locations.

| Utility           | Import                      | Purpose                                                                                                                                                                                                                                       |
| :---------------- | :-------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ActionResult<T>` | `@/lib/types/action-result` | Canonical response type for all server actions                                                                                                                                                                                                |
| `requireUser()`   | `@/lib/auth/server`         | Auth check — throws if unauthenticated                                                                                                                                                                                                        |
| `getUser()`       | `@/lib/auth/server`         | Auth check — returns `null` if unauthenticated; cryptographically verifies JWT                                                                                                                                                                |
| `getSession()`    | `@/lib/auth/server`         | **`@deprecated`** — reads cookies without JWT verification; use `getUser()` instead; emits a dev-mode console warning                                                                                                                         |
| `verifyAdmin()`   | `@/lib/admin`               | Admin auth — returns `{ userId, email, role }` or `null`                                                                                                                                                                                      |
| `logActivity()`   | `@/lib/activity`            | Activity logging — never use inline `db.insert(activityLogs)`                                                                                                                                                                                 |
| `log`             | `@/lib/system/logger`       | Environment-aware logger — `log.debug()` is no-op in production; `log.warn()` / `log.error()` always emit. **Never use raw `console.log`/`console.error` in `lib/payments/` — use `captureError()` from `@sentry/nextjs` for error capture.** |

## Server Action Template

Every Server Action follows the same 4-step pattern:

```typescript
"use server";
import { requireUser } from "@/lib/auth/server";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getProjectSchemas, type CreateProjectInput } from "@/lib/validations";
import { logActivity } from "@/lib/activity";
import type { ActionResult } from "@/lib/types/action-result";

export async function createResource(
  input: CreateProjectInput,
): Promise<ActionResult<{ id: string }>> {
  // 1. Auth — use centralized requireUser (throws if unauthed)
  const user = await requireUser();

  // 2. Validate — i18n-aware Zod schemas
  const t = await getTranslations("Validations");
  const schemas = getProjectSchemas(t);
  const parsed = schemas.create.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.message };

  // 3. DB operation — Drizzle query
  const result = await db
    .insert(resources)
    .values({ userId: user.id, name: parsed.data.title })
    .returning();

  // 4. Activity log + Revalidate — bust Next.js cache
  await logActivity({
    userId: user.id,
    action: "profile_update",
    description: "Created resource",
  });
  revalidatePath("/dashboard");
  return { success: true, data: { id: result[0].id } };
}
```

## Server Actions Inventory (25 files)

| File                          | Purpose                                  |
| :---------------------------- | :--------------------------------------- |
| `affiliate.ts`                | Affiliate system (apply, track, payouts) |
| `api-keys.ts`                 | API key CRUD                             |
| `billing.ts`                  | Subscription / checkout management       |
| `contact.ts`                  | Contact form submission                  |
| `dashboard.ts`                | Dashboard data fetching                  |
| `impersonation.ts`            | Admin user impersonation                 |
| `mfa.ts`                      | MFA enrollment / verification            |
| `onboarding.ts`               | Post-signup onboarding                   |
| `passkeys.ts`                 | WebAuthn credential management           |
| `projects.ts`                 | Project CRUD                             |
| `support-tickets.ts`          | Support ticket system                    |
| `user.ts`                     | Profile operations                       |
| `waitlist.ts`                 | Waitlist signup                          |
| **`admin/`**                  |                                          |
| `admin/_shared.ts`            | Shared admin utilities & helpers         |
| `admin/affiliates.ts`         | Admin affiliate management               |
| `admin/organizations.ts`      | Admin organization management            |
| `admin/system.ts`             | System-level admin operations            |
| `admin/users.ts`              | Admin user management (roles, bans)      |
| `admin/webhooks.ts`           | Admin webhook management                 |
| **`organization/`**           |                                          |
| `organization/_shared.ts`     | Shared org utilities & helpers           |
| `organization/core.ts`        | Organization CRUD                        |
| `organization/invitations.ts` | Org invite management                    |
| `organization/members.ts`     | Org member management                    |

> ⚠️ **Impersonation Pattern:** All data-fetching Server Actions (e.g., `dashboard.ts`, `projects.ts`) must call `getEffectiveUserId(user.id)` from `@/lib/admin/impersonation` to resolve the correct user ID during impersonation. Write operations (mutations) intentionally use the raw `user.id` to prevent accidental modification of impersonated user data.

## API Routes Inventory (20 groups)

| Route                  | Purpose                                                |
| :--------------------- | :----------------------------------------------------- |
| `admin/`               | Admin endpoints (7 sub-routes)                         |
| `affiliate/track/`     | Affiliate click tracking                               |
| `analytics/`           | Dashboard data (activity, overview, revenue, sales)    |
| `auth/`                | OAuth callbacks, passkey ceremonies, password reset    |
| `billing/`             | Checkout, portal, cancel, subscription, guest-checkout |
| `dashboard/`           | Dashboard stats                                        |
| `developer/keys/`      | API key management                                     |
| `downloads/[token]/`   | Digital product file delivery                          |
| `health/`              | System health check (30s cached)                       |
| `invitations/[token]/` | Org invite acceptance                                  |
| `invoices/[id]/`       | Invoice PDF generation                                 |
| `legal/[type]/`        | Legal document generation                              |
| `projects/[id]/`       | Project CRUD                                           |
| `qstash/`              | Background job handlers                                |
| `rpc/[[...rest]]/`     | oRPC catch-all handler                                 |
| `support/`             | AI chat, conversations, history, voice TTS/STT         |
| `upload/`              | File upload (presigned URLs)                           |
| `user/`                | Profile, avatar, activity                              |
| `waitlist/`            | Waitlist signup                                        |
| `webhooks/`            | Payment webhooks (per provider)                        |

### API Route Security Rules

Rules enforced across all 61 routes (validated via security audit):

| Rule                         | Pattern                                                                                                            | Example                                                        |
| :--------------------------- | :----------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------- |
| No raw error leaks           | Return generic/translated errors, never `error.message`                                                            | `tAuth("resetFailed")`                                         |
| Validate query params        | Zod enum before passing to Drizzle `eq()`                                                                          | `z.enum(["open","closed"]).safeParse(status)`                  |
| Explicit field selection     | Never `.select()` without column list on user endpoints                                                            | `.select({ fullName: profiles.fullName })`                     |
| Centralized admin auth       | Use `verifyAdmin()` from `@/lib/admin` — returns `{ userId, email, role }`                                         | Never access `.id`, use `.userId`                              |
| Rate limit public endpoints  | `checkRateLimit()` on unauthenticated routes                                                                       | guest-checkout, waitlist, voice, affiliate                     |
| Paginate list queries        | All `getX()` admin/user queries use cursor or offset pagination                                                    | `getProjects(cursor, 20)`                                      |
| Cache expensive aggregations | Wrap reads in `cachedQuery()` from `lib/cache` with `CACHE_TAGS` and `CACHE_TTL`; invalidate via `revalidateTag()` | `getUser()`, `getOverviewMetrics()`, `getSubscriptionStatus()` |
| Centralized activity logging | Use `logActivity()` from `lib/activity` — never raw `db.insert(activityLogs)`                                      | `logActivity({ userId, action, description })`                 |
| Atomic user cleanup          | Delete orphaned auth users if downstream operations fail                                                           | guest-checkout cleanup on failure                              |
| Rate limit billing routes    | `checkRateLimit()` on authenticated billing endpoints                                                              | checkout, cancel, portal routes                                |
| Explicit profile columns     | Profile queries select only validated columns (not blanket `select()`)                                             | `/api/user/profile`, `layout.tsx`                              |

> 📖 See [SECURITY_AUDIT.md](./SECURITY_AUDIT.md) for the full audit report (33 findings across 5 audit phases, all resolved).

## Validation Architecture

All schemas with user-facing error messages use **i18n-aware factory functions**:

| Factory Function          | Schemas                                    | Used In               |
| :------------------------ | :----------------------------------------- | :-------------------- |
| `getUserSchemas(t)`       | `updateProfile`, `notificationPreferences` | `actions/user.ts`     |
| `getUserProfileSchema(t)` | profile form                               | `actions/user.ts`     |
| `getProjectSchemas(t)`    | `create`, `update`, `delete`               | `actions/projects.ts` |
| `getApiKeySchemas(t)`     | `create`, `revoke`, `update`               | `actions/api-keys.ts` |
| `getContactSchemas(t)`    | `submit`, `updateStatus`                   | `actions/contact.ts`  |
| `getTicketSchemas(t)`     | `create`, `update`, `reply`, `escalate`    | `actions/tickets.ts`  |
| `getWaitlistSchemas(t)`   | `join`                                     | `actions/waitlist.ts` |

**Server Action pattern:**

```typescript
const t = await getTranslations("Validations");
const schemas = getXxxSchemas(t);
```

**Client Component pattern:**

```typescript
const t = useTranslations("Validations");
const schemas = getXxxSchemas(t);
```

**Type inference (no runtime instantiation needed):**

```typescript
type SchemasReturn = ReturnType<typeof getProjectSchemas>;
export type CreateProjectInput = z.infer<SchemasReturn["create"]>;
```

**Static schemas** (no user-facing messages): `billingSchemas`, `onboardingSchemas`, `supportSchemas`, `adminSchemas`

## oRPC Type-Safe API

An additive API layer that coexists with Server Actions and API routes.

**3 Procedure Types:**

- `publicProcedure` — No auth required
- `protectedProcedure` — JWT verification + profile loaded
- `adminProcedure` — Super-admin check

**6 Routers:** `health`, `user`, `developer`, `billing`, `support`, `admin`

```typescript
// Client usage
import { client } from "@/lib/rpc/client";
const keys = await client.developer.listKeys();
```

## Trigger.dev Background Tasks

| Task                  | Type      | Schedule               | Purpose                              |
| :-------------------- | :-------- | :--------------------- | :----------------------------------- |
| cleanup-sessions      | Cron      | Daily midnight         | Delete old logs, revoke expired keys |
| cleanup-webauthn      | Cron      | Hourly (0 \* \* \* \*) | Purge expired WebAuthn challenges    |
| reset-usage           | Cron      | Daily 1 AM             | Reset billing credits                |
| email-digest          | Cron      | Weekly Sunday 9 AM     | Activity summary email               |
| trial-expiring        | On-demand | —                      | Trial expiration notification        |
| subscription-reminder | On-demand | —                      | Renewal/expiration reminder          |

## Security Checklist

Apply to **every** new feature:

1. ✅ Auth check at start of every Server Action
2. ✅ Zod validation on ALL inputs
3. ✅ Ownership verification before mutations (`userId === resource.userId`)
4. ✅ RLS policies on any new table
5. ✅ Rate limiting on public endpoints
6. ✅ Generic error messages to client (never expose stack traces)
7. ✅ `(select auth.uid())` in RLS (cached, 1 eval vs per-row)
8. ✅ Environment checks via `isDevMode()` / `getEnvironment()` — never raw `process.env.NODE_ENV`

## Error Handling

Server Actions use a standardized error wrapper from `lib/actions/error-handler.ts`:

```typescript
import { handleActionError } from "@/lib/actions/error-handler";

export async function someAction(input: Input) {
  try {
    // ... auth, validate, mutate
    return { success: true, data: result };
  } catch (error) {
    return handleActionError(error); // Returns { success: false, error: "..." }
  }
}
```

This ensures consistent `{ success: boolean, error?: string }` responses across all Server Actions.

## Code Commenting Standards

Every `.ts`/`.tsx` file follows a **4-layer hierarchy**:

| Layer                     | Format                | When                    |
| :------------------------ | :-------------------- | :---------------------- |
| L1 — File Header          | `/** ... */` block    | Every file              |
| L2 — Section Separator    | `// ===...===` banner | Group related exports   |
| L3 — Declaration Doc      | `/** ... */` TSDoc    | Every exported function |
| L4 — Inline Clarification | `// ...` single-line  | Non-obvious logic       |

**Key principles:**

- **WHY over WHAT** — never restate code, explain constraints
- **TSDoc tags** — `@param`, `@returns`, `@example`, `@see`, `@throws`
- **No noise** — never `// increment counter` or `// return result`

## Unit Test Architecture

Test runner: **Vitest** with path aliases via `vitest.config.ts`. Tests live in `tests/unit/` and import real application code — external dependencies are mocked at module boundaries.

**Test Inventory (43 files, 466 tests):**

| Category    | Files                                                                                                                                                                                                                                 | Count |
| :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---- |
| Actions     | `auth.test.ts`, `billing.test.ts`, `mfa.test.ts`, `passkeys.test.ts`                                                                                                                                                                  | 4     |
| API Routes  | `routes.test.ts`, `openapi-spec.test.ts`                                                                                                                                                                                              | 2     |
| Auth        | `csrf-validation.test.ts`, `csrf.test.ts`, `middleware.test.ts`                                                                                                                                                                       | 3     |
| Payments    | `db-sync-purchase.test.ts`, `one-time-checkout.test.ts`, `product-name-mapping.test.ts`, `provider-factory.test.ts`, `stripe-webhook.test.ts`, `polar-webhook.test.ts`, `dodo-webhook.test.ts`, `lemon-squeezy-webhook.test.ts`       | 8     |
| Services    | `ai`, `api-keys`, `email`, `email-content`, `organization`, `qstash`, `seat-limits`, `ratelimit`, `rate-limit-check`, `action-error-handler`, `payment-provider-health`, `qstash-signature`, `uptime-formatted`, `analytics`          | 14    |
| Validations | `project-schemas.test.ts`, `validation-schemas.test.ts`, `validations.test.ts`                                                                                                                                                        | 3     |
| Hooks       | —                                                                                                                                                                                                                                     | 0     |
| Utilities   | `utils.test.ts`, `config-pricing.test.ts`, `client-ip.test.ts`, `config-env.test.ts`, `format-compact-currency.test.ts`, `format-context-ai.test.ts`, `onboarding-constants.test.ts`, `seo-metadata.test.ts`, `admin-schemas.test.ts` | 9     |

**Critical Mocking Patterns:**

| Pattern              | Implementation                                                                                               | Why                                                                 |
| :------------------- | :----------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------ |
| `redirect` (Next.js) | Stable wrapper: `const mockRedirect = vi.fn(); vi.mock(...)` with `redirect: (...args) => mockRedirect(...)` | Assert via `expect(mockRedirect).toHaveBeenCalledWith(url)`         |
| Class Constructors   | `const GoogleGenAI = function(this: unknown) { ... }`                                                        | Arrow functions cannot be used with `new` — use `function()` syntax |
| Module Paths         | `vi.mock("@/lib/email/providers/postmark", ...)`                                                             | Must use aliased paths matching `vitest.config.ts` `resolve.alias`  |
| DB Query Chains      | `mockDbUpdate.mockReturnValue({ set: vi.fn().mockReturnValue({ where: vi.fn() }) })`                         | Drizzle chains require the full `update().set().where()` mock       |
| `drizzle-orm` `sql`  | `sql: Object.assign((strings, ...values) => ({ type: "sql", strings, values }), { raw: vi.fn() })`           | Required for atomic SQL expressions (e.g., `COALESCE` counters)     |
| `getTranslations`    | `vi.fn().mockImplementation(async () => (key: string) => key)`                                               | Returns async function that resolves to a sync accessor             |
| Auth Mocking         | Export `requireUser`, `getUser`, `createClient` from `@/lib/auth/server` mock                                | Must match actual module exports — actions import these directly    |
| `vi.resetModules()`  | **AVOID** — invalidates top-level mock references                                                            | Use wrapper functions for stable mock access instead                |
| `vi.stubEnv()`       | Use `vi.stubEnv("KEY", "value")` instead of `process.env.KEY = "value"`                                      | Prevents env leakage across test files — auto-cleaned by Vitest     |
| MFA `listFactors`    | Mock `mfa.listFactors()` returning `data: { totp: [] }` in MFA enrollment describes                          | Prevents destructure crash on `mockMfaListFactors` stub             |

**Principle:** _"Mock boundaries, test real code."_ Never mock the function under test — mock its external dependencies (`db`, `supabase`, `payments`, etc.) and verify the real logic.

## Development Commands

```bash
npm run dev          # Start dev server
npm run db:push      # Push schema to DB
npm run db:generate  # Generate migration
npm run db:studio    # Visual DB editor
npm run type-check   # TypeScript strict check
npm run test         # Unit tests (Vitest)
npm run test:e2e     # E2E tests (Playwright)

# i18n validation
npx tsx scripts/find-missing-locale-keys.ts   # Detect used-but-undefined keys
npx tsx scripts/find-missing-translations.ts  # Verify cross-locale key parity
```

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
