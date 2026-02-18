# Backend

> Server Actions, API routes, validation patterns, security checklist, and code commenting standards.

## Server Action Template

Every Server Action follows the same 4-step pattern:

```typescript
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getProjectSchemas, type CreateProjectInput } from "@/lib/validations";

export async function createResource(input: CreateProjectInput) {
  // 1. Auth — always derive user from server session
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // 2. Validate — i18n-aware Zod schemas
  const t = await getTranslations("Validations");
  const schemas = getProjectSchemas(t);
  const parsed = schemas.create.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.message);

  // 3. DB operation — Drizzle query
  const result = await db
    .insert(resources)
    .values({ userId: user.id, name: parsed.data.title })
    .returning();

  // 4. Revalidate — bust Next.js cache
  revalidatePath("/dashboard");
  return { success: true, data: result[0] };
}
```

## Server Actions Inventory (15 files)

| File                 | Purpose                                         |
| :------------------- | :---------------------------------------------- |
| `admin.ts`           | Admin operations (user management, blog, legal) |
| `affiliate.ts`       | Affiliate system (apply, track, payouts)        |
| `api-keys.ts`        | API key CRUD                                    |
| `billing.ts`         | Subscription / checkout management              |
| `contact.ts`         | Contact form submission                         |
| `dashboard.ts`       | Dashboard data fetching                         |
| `impersonation.ts`   | Admin user impersonation                        |
| `mfa.ts`             | MFA enrollment / verification                   |
| `onboarding.ts`      | Post-signup onboarding                          |
| `organization.ts`    | Org / team management                           |
| `passkeys.ts`        | WebAuthn credential management                  |
| `projects.ts`        | Project CRUD                                    |
| `support-tickets.ts` | Support ticket system                           |
| `user.ts`            | Profile operations                              |
| `waitlist.ts`        | Waitlist signup                                 |

## API Routes Inventory (19 groups)

| Route                  | Purpose                                                |
| :--------------------- | :----------------------------------------------------- |
| `admin/`               | Admin endpoints (7 sub-routes)                         |
| `affiliate/track/`     | Affiliate click tracking                               |
| `analytics/`           | Dashboard data (activity, overview, revenue, sales)    |
| `auth/`                | OAuth callbacks, passkey ceremonies, password reset    |
| `billing/`             | Checkout, portal, cancel, subscription, guest-checkout |
| `dashboard/`           | Dashboard stats                                        |
| `developer/keys/`      | API key management                                     |
| `health/`              | System health check                                    |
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

| Task                  | Type      | Schedule           | Purpose                              |
| :-------------------- | :-------- | :----------------- | :----------------------------------- |
| cleanup-sessions      | Cron      | Daily midnight     | Delete old logs, revoke expired keys |
| reset-usage           | Cron      | Daily 1 AM         | Reset billing credits                |
| email-digest          | Cron      | Weekly Sunday 9 AM | Activity summary email               |
| trial-expiring        | On-demand | —                  | Trial expiration notification        |
| subscription-reminder | On-demand | —                  | Renewal/expiration reminder          |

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

**Test Inventory (30 files, 291 tests):**

| Category    | Files                                                                                                                                                                                                                           | Count |
| :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---- |
| Actions     | `auth.test.ts`, `billing.test.ts`, `mfa.test.ts`, `passkeys.test.ts`                                                                                                                                                            | 4     |
| API Routes  | `routes.test.ts`                                                                                                                                                                                                                | 1     |
| Auth        | `csrf-validation.test.ts`, `csrf.test.ts`, `middleware.test.ts`                                                                                                                                                                 | 3     |
| Payments    | `db-sync-purchase.test.ts`, `one-time-checkout.test.ts`, `product-name-mapping.test.ts`, `provider-factory.test.ts`, `stripe-webhook.test.ts`, `polar-webhook.test.ts`, `dodo-webhook.test.ts`, `lemon-squeezy-webhook.test.ts` | 8     |
| Services    | `ai`, `api-keys`, `email`, `email-content`, `organization`, `qstash`, `seat-limits`, `ratelimit`, `rate-limit-check`                                                                                                            | 9     |
| Validations | `project-schemas.test.ts`, `validation-schemas.test.ts`, `validations.test.ts`                                                                                                                                                  | 3     |
| Hooks       | —                                                                                                                                                                                                                               | 0     |
| Utilities   | `utils.test.ts`, `config-pricing.test.ts`                                                                                                                                                                                       | 2     |

**Critical Mocking Patterns:**

| Pattern              | Implementation                                                                       | Why                                                                    |
| :------------------- | :----------------------------------------------------------------------------------- | :--------------------------------------------------------------------- |
| `redirect` (Next.js) | `vi.mock("next/navigation", () => ({ redirect: vi.fn() }))`                          | `redirect` must NOT throw in tests — assert via `toHaveBeenCalledWith` |
| Class Constructors   | `const GoogleGenAI = function(this: unknown) { ... }`                                | Arrow functions cannot be used with `new` — use `function()` syntax    |
| Module Paths         | `vi.mock("@/lib/email/providers/postmark", ...)`                                     | Must use aliased paths matching `vitest.config.ts` `resolve.alias`     |
| DB Query Chains      | `mockDbUpdate.mockReturnValue({ set: vi.fn().mockReturnValue({ where: vi.fn() }) })` | Drizzle chains require the full `update().set().where()` mock          |
| `getTranslations`    | `vi.fn().mockImplementation(async () => (key: string) => key)`                       | Returns async function that resolves to a sync accessor                |
| Mock State           | `vi.resetModules()` in `beforeEach`                                                  | Required for tests using dynamic `import()` to get fresh mocks         |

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
```

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
