---
description: How to run tests and ensure code quality
---

# Testing

> 📖 **Reference:** `.agent/skills/agentnative-backend/SKILL.md` (unit testing rules)

## 1. Type Checking

// turbo

```bash
npx tsc --noEmit
```

## 2. Linting

// turbo

```bash
npm run lint
```

// turbo
Auto-fix:

```bash
npm run lint -- --fix
```

## 3. Unit Tests (Vitest)

// turbo

```bash
npm test
```

// turbo
Specific file:

```bash
npm test -- tests/unit/actions/billing.test.ts
```

// turbo
Watch mode:

```bash
npm test -- --watch
```

## 4. E2E Tests (Playwright)

// turbo

```bash
npx playwright test
```

// turbo
UI mode:

```bash
npx playwright test --ui
```

// turbo
Specific test:

```bash
npx playwright test tests/e2e/auth.spec.ts
```

## 5. Test Inventory

### Unit Tests (`tests/unit/`) — 43 files, 466 tests

| Category    | Tests                                                                                             | Dir            |
| :---------- | :------------------------------------------------------------------------------------------------ | :------------- |
| Actions     | `auth`, `billing`, `mfa`, `passkeys`                                                              | `actions/`     |
| API Routes  | `routes`, `openapi-spec`                                                                          | `api/`         |
| Auth        | `csrf-validation`, `csrf`, `middleware`                                                           | `auth/`        |
| Payments    | `db-sync-purchase`, `one-time-checkout`, `product-name-mapping`, `provider-factory`, webhooks (4) | `payments/`    |
| Services    | `ai`, `api-keys`, `email`, `organization`, `qstash`, `seat-limits`, `ratelimit`, `analytics`, +6  | `services/`    |
| Validations | `project-schemas`, `validation-schemas`, `validations`, `admin-schemas`                           | `validations/` |
| Utilities   | `utils`, `config-pricing`, `client-ip`, `config-env`, `format-compact-currency`, +4               | `utils/`       |

### E2E Tests (`tests/e2e/`) — 6 files

| File                       | Coverage                        |
| :------------------------- | :------------------------------ |
| `admin.spec.ts`            | Admin access (7 routes), API    |
| `auth.spec.ts`             | Login, signup, magic link       |
| `billing.spec.ts`          | Subscription, credits, checkout |
| `checkout.spec.ts`         | Payment flow, success/cancel    |
| `org-invite.spec.ts`       | Invitations, member management  |
| `account-deletion.spec.ts` | Account removal, data cleanup   |

## 6. Writing Unit Tests

**Principle:** Mock boundaries, test real code.

### Template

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

// Import REAL function AFTER vi.mock declarations
import { myFunction } from "@/app/actions/my-feature";

describe("myFunction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("performs expected operation", async () => {
    const result = await myFunction({ input: "test" });
    expect(result).toEqual({ success: true });
  });
});
```

## 7. Critical Mocking Patterns

### `redirect` (Next.js)

```typescript
// ✅ Stable wrapper — assert with mockRedirect
const mockRedirect = vi.fn();
vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => mockRedirect(...(args as [string])),
}));

// ❌ Do NOT throw NEXT_REDIRECT. Do NOT import redirect directly.
```

### Class Constructors

```typescript
// ✅ function() syntax (callable with `new`)
vi.mock("@google/genai", () => {
  const GoogleGenAI = function (this: unknown) {
    return { models: { generateContent: vi.fn() } };
  };
  return { GoogleGenAI };
});

// ❌ Arrow functions cannot be used as constructors
```

### Drizzle ORM Chains

```typescript
function setupUpdateMock() {
  const mockWhere = vi.fn().mockResolvedValue([]);
  const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
  mockDbUpdate.mockReturnValue({ set: mockSet });
  return { mockSet, mockWhere };
}
```

### `getTranslations` (next-intl)

```typescript
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockImplementation(async () => {
    return (key: string) => key;
  }),
}));
```

### Module Paths

```typescript
// ✅ Aliased paths matching vitest.config.ts
vi.mock("@/lib/email/providers/postmark", () => ({ ... }));

// ❌ Relative paths won't resolve in vi.mock
vi.mock("./providers/postmark", () => ({ ... }));
```

### `drizzle-orm` `sql` Tagged Template

```typescript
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
```

### Auth (`requireUser`/`getUser`)

```typescript
const mockGetUser = vi.fn();
const mockRequireUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  getUser: (...args: unknown[]) => mockGetUser(...args),
  requireUser: (...args: unknown[]) => mockRequireUser(...args),
  createClient: vi.fn().mockResolvedValue({
    auth: { getUser: () => mockGetUser() },
  }),
}));
```

### `vi.resetModules()` — AVOID

```typescript
// ❌ Breaks mock references
beforeEach(() => {
  vi.resetModules();
});

// ✅ Use wrapper functions + clearAllMocks
beforeEach(() => {
  vi.clearAllMocks();
});
```

### MFA `listFactors`

```typescript
const mockMfaListFactors = vi.fn().mockResolvedValue({
  data: { totp: [] },
  error: null,
});
// Add to auth mock: mfa: { listFactors: mockMfaListFactors }
```

## 8. Pre-Commit

// turbo

```bash
npx tsc --noEmit && npm run lint && npm test
```

## 9. Coverage

// turbo

```bash
npm test -- --coverage
```

## 10. Quality Gates

- [ ] All TypeScript types pass
- [ ] All lint rules pass
- [ ] All unit tests pass (43 files, 466 tests)
- [ ] Critical E2E flows pass
- [ ] No console errors in browser
- [ ] Env vars use `vi.stubEnv()` — NEVER `process.env.X = ...`
- [ ] `requiresAuth()` checks `TEST_USER_EMAIL`
- [ ] No E2E specs hit external domains
