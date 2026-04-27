---
name: testing
description: Use when adding tests, debugging tests, running quality gates, validating a branch, or updating Vitest/Playwright coverage.
argument-hint: "[test-type]"
---

# Testing

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 74 files / 825+ test definitions.

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

> 📖 **Reference:** `.agents/skills/backend/SKILL.md` (unit testing rules)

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

Focused remediation suite:

```bash
npm run test -- tests/unit/payments/db-sync-purchase.test.ts
npm run test -- tests/unit/actions/passkeys.test.ts
npm run test -- tests/unit/actions/billing.test.ts
npm run test -- tests/unit/api/user/avatar.test.ts
npm run test -- tests/unit/api/routes.test.ts
npm run test -- tests/unit/services/account-deletion.test.ts
npm run test -- tests/unit/security/audit-regressions.test.ts
npm run test -- tests/unit/api/billing/portal/route.test.ts
```

// turbo
Watch mode:

```bash
npm test -- --watch
```

### Setup Wizard Package

Run these from `packages/setup-wizard/` when setup-wizard source, tests, package scripts, or `dist/index.js` change:

```bash
.\node_modules\.bin\vitest.cmd run
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\tsup.cmd src/index.ts --format esm --clean
node dist/index.js --dry-run --yes --skip-install --skip-db
```

Expected evidence: 12 setup-wizard test files pass, TypeScript exits 0, `dist/index.js` rebuilds, dry-run exits 0, sensitive env values remain redacted, and no `.env.local` / `.env.local.example` files are written.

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

### Unit Tests (`tests/unit/`) — 74 files / 825+ test definitions

| Category    | Tests                                                                                                                                                                                                                                                                                                                              | Dir            |
| :---------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------- |
| Actions     | `auth`, `billing`, `mfa`, `passkeys`, `delete-project`                                                                                                                                                                                                                                                                             | `actions/`     |
| API Routes  | `routes`, `openapi-spec`                                                                                                                                                                                                                                                                                                           | `api/`         |
| Auth        | `csrf-validation`, `csrf`, `middleware`, `middleware-csrf-expiry`                                                                                                                                                                                                                                                                  | `auth/`        |
| Payments    | `db-sync-purchase`, `one-time-checkout`, `product-name-mapping`, `provider-factory`, webhooks (5)                                                                                                                                                                                                                                  | `payments/`    |
| Security    | `ssrf`, `crypto`, `security-headers`, `url-validator`, `audit-regressions`                                                                                                                                                                                                                                                         | `security/`    |
| Services    | `account-deletion`, `billing-usage`, `blog`, `downloads`, `legal-generator`, `ai`, `ai-embedding-fallback`, `api-keys`, `email`, `email-content`, `organization`, `qstash`, `qstash-signature`, `seat-limits`, `ratelimit`, `rate-limit-check`, `analytics`, `action-error-handler`, `payment-provider-health`, `uptime-formatted` | `services/`    |
| Validations | `project-schemas`, `validation-schemas`, `validations`, `admin-schemas`                                                                                                                                                                                                                                                            | `validations/` |
| Utilities   | `config-pricing`, `format-currency`, `utils`, `client-ip`, `config-env`, `format-compact-currency`, `format-context-ai`, `onboarding-constants`, `seo-metadata`                                                                                                                                                                    | `utils/`       |

### E2E Tests (`tests/e2e/`) — 9 spec files + 2 infrastructure files

| File                       | Coverage                                    | Project                |
| :------------------------- | :------------------------------------------ | :--------------------- |
| `admin.spec.ts`            | Admin access (7 routes), API                | chromium-authenticated |
| `auth.spec.ts`             | Login, signup, magic link                   | chromium               |
| `billing.spec.ts`          | Subscription, credits, checkout             | chromium-authenticated |
| `checkout.spec.ts`         | Payment flow, success/cancel                | chromium               |
| `org-invite.spec.ts`       | Invitations, member management              | chromium-authenticated |
| `account-deletion.spec.ts` | Account removal, data cleanup               | chromium-authenticated |
| `mfa.spec.ts`              | TOTP enrollment, QR code, 6-digit OTP input | chromium-authenticated |
| `passkeys.spec.ts`         | WebAuthn registration, security tab UI      | chromium-authenticated |
| `example.spec.ts`          | Template for new E2E tests                  | chromium               |

#### Infrastructure Files

| File            | Purpose                                                              |
| :-------------- | :------------------------------------------------------------------- |
| `auth.setup.ts` | Pre-authenticates test user, saves session to `storageState`         |
| `fixtures.ts`   | Custom `authenticatedPage` fixture with auto-login + hydration waits |

#### Playwright Project Architecture

Tests run across two Playwright projects scoped by authentication needs:

| Project                  | Auth State | Scope                                                                      |
| :----------------------- | :--------- | :------------------------------------------------------------------------- |
| `chromium`               | None       | Public pages: login, signup, checkout, example                             |
| `chromium-authenticated` | Pre-saved  | Authenticated flows: admin, billing, MFA, passkeys, orgs, account deletion |

- `auth.setup.ts` runs first as a dependency for `chromium-authenticated`
- Authenticated tests use `fixtures.ts` which extends `@playwright/test` with an `authenticatedPage` fixture
- The fixture navigates to `/dashboard/settings`, waits for `networkidle`, then waits for the Profile tab to render (hydration guard)
- `mfa.spec.ts`, `passkeys.spec.ts`, and `org-invite.spec.ts` are excluded from the `chromium` project via `testIgnore`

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
- [ ] All unit tests pass (74 files / 825+ test definitions)
- [ ] All E2E tests pass (9 spec files across 2 Playwright projects)
- [ ] No console errors in browser
- [ ] Impersonation layout synchronization: Verify `--topbar-height` updates correctly and layout reflows without jitter during banner transitions
- [ ] Env vars use `vi.stubEnv()` — NEVER `process.env.X = ...`
- [ ] `requiresAuth()` checks `TEST_USER_EMAIL`
- [ ] No E2E specs hit external domains
- [ ] Static scans document or eliminate `as any`, bare `.select()`, direct `config.features.*`, and Recharts missing `minWidth` / `minHeight`
- [ ] Billing idempotency tests cover duplicate provider subscription/payment IDs
- [ ] Public voice/STT API tests verify invalid payload responses do not expose Zod details
