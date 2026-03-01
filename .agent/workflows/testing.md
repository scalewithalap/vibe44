---
description: How to run tests and ensure code quality
---

# Testing Workflow

## 1. Type Checking

// turbo

```bash
npx tsc --noEmit
```

This validates all TypeScript types without emitting files.

## 2. Linting

// turbo

```bash
npm run lint
```

Fixes auto-fixable issues:
// turbo

```bash
npm run lint -- --fix
```

## 3. Unit Tests (Vitest)

// turbo
Run all tests:

```bash
npm test
```

// turbo
Run specific test file:

```bash
npm test -- tests/unit/actions/billing.test.ts
```

// turbo
Run tests in watch mode:

```bash
npm test -- --watch
```

## 4. E2E Tests (Playwright)

// turbo
Run all E2E tests:

```bash
npx playwright test
```

// turbo
Run with UI mode:

```bash
npx playwright test --ui
```

// turbo
Run specific test:

```bash
npx playwright test tests/e2e/auth.spec.ts
```

## 5. Test Inventory

### Unit Tests (`tests/unit/`) — 43 files, 466 tests

| Category    | Files                                                                                                                                                                                                                           | Dir                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Actions     | `auth.test.ts`, `billing.test.ts`, `mfa.test.ts`, `passkeys.test.ts`                                                                                                                                                            | `actions/`                |
| API Routes  | `routes.test.ts`, `openapi-spec.test.ts`                                                                                                                                                                                        | `api/`                    |
| Auth        | `csrf-validation.test.ts`, `csrf.test.ts`, `middleware.test.ts`                                                                                                                                                                 | `auth/`                   |
| Payments    | `db-sync-purchase.test.ts`, `one-time-checkout.test.ts`, `product-name-mapping.test.ts`, `provider-factory.test.ts`, `stripe-webhook.test.ts`, `polar-webhook.test.ts`, `dodo-webhook.test.ts`, `lemon-squeezy-webhook.test.ts` | `payments/`               |
| Services    | `ai`, `api-keys`, `email`, `email-content`, `organization`, `qstash`, `seat-limits`, `ratelimit`, `rate-limit-check`, `action-error-handler`, `payment-provider-health`, `qstash-signature`, `uptime-formatted`, `analytics`    | `services/`               |
| Validations | `project-schemas.test.ts`, `validation-schemas.test.ts`, `validations.test.ts`, `admin-schemas.test.ts`                                                                                                                         | `validations/` & `utils/` |
| Utilities   | `utils.test.ts`, `config-pricing.test.ts`, `client-ip.test.ts`, `config-env.test.ts`, `format-compact-currency.test.ts`, `format-context-ai.test.ts`, `onboarding-constants.test.ts`, `seo-metadata.test.ts`                    | `utils/`                  |

### E2E Tests (`tests/e2e/`) — 6 files

| File                       | Coverage                                       |
| -------------------------- | ---------------------------------------------- |
| `admin.spec.ts`            | Admin access control (7 routes), API endpoints |
| `auth.spec.ts`             | Login, signup, magic link flows                |
| `billing.spec.ts`          | Subscription, credits, checkout redirect       |
| `checkout.spec.ts`         | Payment flow, success/cancel states            |
| `org-invite.spec.ts`       | Team invitations, member management            |
| `account-deletion.spec.ts` | Account removal, data cleanup                  |

## 6. Writing Unit Tests

### Principle: "Mock Boundaries, Test Real Code"

Import the actual function under test. Mock only its external dependencies at the module level.

### Unit Test Template

Location: `tests/unit/[category]/[feature].test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock external dependencies at module level
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "user_123", email: "test@example.com" } },
        error: null,
      }),
    },
  })),
}));

vi.mock("@/lib/db", () => ({
  db: {
    query: { tableName: { findFirst: vi.fn() } },
    insert: vi.fn(),
    update: vi.fn(),
    select: vi.fn(),
  },
}));

// Import the REAL function under test (after vi.mock declarations)
import { myFunction } from "@/app/actions/my-feature";

describe("myFunction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should perform the expected operation", async () => {
    const result = await myFunction({ input: "test" });
    expect(result).toEqual({ success: true });
  });
});
```

### E2E Test Template

Location: `tests/e2e/[feature].spec.ts`

```typescript
import { test, expect } from "@playwright/test";

test.describe("Feature Name", () => {
  test("should complete user flow", async ({ page }) => {
    await page.goto("/");
    await page.click("button[data-testid='submit']");
    await expect(page.locator("h1")).toContainText("Success");
  });
});
```

## 7. Critical Mocking Patterns

### Mock `redirect` (Next.js)

```typescript
// ✅ CORRECT — use a stable wrapper function, assert with mockRedirect
const mockRedirect = vi.fn();
vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => mockRedirect(...(args as [string])),
}));

// In test:
await createCheckout({ tierId: "pro", interval: "month" });
expect(mockRedirect).toHaveBeenCalledWith(
  "https://checkout.stripe.com/session_123",
);

// ❌ WRONG — do NOT throw NEXT_REDIRECT. The try-catch in actions will swallow it.
// ❌ WRONG — do NOT import `redirect` directly. Use the mockRedirect wrapper reference.
```

### Mock Class Constructors

```typescript
// ✅ CORRECT — use function() syntax (can be called with `new`)
vi.mock("@google/genai", () => {
  const GoogleGenAI = function (this: unknown) {
    return { models: { generateContent: vi.fn() } };
  };
  return { GoogleGenAI };
});

// ❌ WRONG — arrow functions cannot be used as constructors
vi.mock("@google/genai", () => ({
  GoogleGenAI: () => ({ ... }), // TypeError: cannot be invoked with new
}));
```

### Mock Drizzle ORM Chains

```typescript
// Mock the full chain: db.update().set().where()
function setupUpdateMock() {
  const mockWhere = vi.fn().mockResolvedValue([]);
  const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
  mockDbUpdate.mockReturnValue({ set: mockSet });
  return { mockSet, mockWhere };
}
```

### Mock `getTranslations` (next-intl)

```typescript
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockImplementation(async () => {
    return (key: string) => key; // async fn → sync accessor
  }),
}));
```

### Mock Module Paths

```typescript
// ✅ CORRECT — use aliased paths matching vitest.config.ts
vi.mock("@/lib/email/providers/postmark", () => ({ ... }));

// ❌ WRONG — relative paths won't resolve in vi.mock
vi.mock("./providers/postmark", () => ({ ... }));
```

### Mock `drizzle-orm` `sql` Tagged Template

```typescript
// ✅ CORRECT — mock sql as tagged template function for atomic updates
vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => ({ type: "eq", args })),
  and: vi.fn((...args: unknown[]) => ({ type: "and", args })),
  sql: Object.assign(
    (strings: TemplateStringsArray, ...values: unknown[]) => ({
      type: "sql",
      strings: Array.from(strings),
      values,
    }),
    { raw: vi.fn() },
  ),
}));

// Assert SQL expressions by checking type:
expect(updateArgs.usageCount).toEqual(expect.objectContaining({ type: "sql" }));
```

### Mock Auth (`requireUser`/`getUser`)

```typescript
// ✅ CORRECT — export all functions that the source imports
const mockGetUser = vi.fn();
const mockRequireUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  getUser: (...args: unknown[]) => mockGetUser(...args),
  requireUser: (...args: unknown[]) => mockRequireUser(...args),
  createClient: vi.fn().mockResolvedValue({
    auth: { getUser: () => mockGetUser() },
  }),
}));

// ❌ WRONG — only exporting createClient when source imports requireUser/getUser directly
```

### Avoid `vi.resetModules()`

```typescript
// ❌ WRONG — vi.resetModules() invalidates top-level mock references
beforeEach(() => {
  vi.resetModules(); // This breaks mock references!
});

// ✅ CORRECT — use wrapper functions for stable mock access
const mockFn = vi.fn();
vi.mock("module", () => ({
  fn: (...args: unknown[]) => mockFn(...args), // stable reference
}));

beforeEach(() => {
  vi.clearAllMocks(); // Only clear call counts, not references
});
```

### Mock MFA `listFactors`

```typescript
// ✅ CORRECT — mock listFactors in MFA enrollment describes
const mockMfaListFactors = vi.fn().mockResolvedValue({
  data: { totp: [] },
  error: null,
});
// Add to auth mock: mfa: { listFactors: mockMfaListFactors }
// Prevents destructure crash on `undefined` when enrollMfa calls listFactors
```

## 8. Pre-Commit Checklist

// turbo

```bash
npx tsc --noEmit && npm run lint && npm test
```

## 9. Coverage Report

// turbo

```bash
npm test -- --coverage
```

## 10. Quality Gates

Before merging:

- [ ] All TypeScript types pass
- [ ] All lint rules pass
- [ ] All unit tests pass (43 files, 466 tests)
- [ ] Critical E2E flows pass
- [ ] No console errors in browser
- [ ] All env vars in tests use `vi.stubEnv()` — never `process.env.X = ...` or `delete process.env.X`
- [ ] E2E `requiresAuth()` checks `TEST_USER_EMAIL` (not `E2E_USER_EMAIL`)
- [ ] No E2E spec files hit external domains — all tests target the local dev server

## 11. Adding Tests for New Features

When implementing a new Server Action, API route, or service module:

1. Create `tests/unit/[category]/[feature].test.ts`
2. Mock external deps at module level (`vi.mock`)
3. Import the real function after mocks
4. Test happy path, auth failure, validation error, and edge cases
5. Run `npm test` to verify all tests pass

> 📖 **Reference Docs:** [BACKEND.md](../../docs/BACKEND.md) · [QA_STEPS.md](../../docs/QA_STEPS.md) · [TROUBLESHOOTING_GUIDE.md](../../docs/TROUBLESHOOTING_GUIDE.md)
