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

## 3. Unit Tests

// turbo
Run all tests:

```bash
npm test
```

// turbo
Run specific test file:

```bash
npm test -- path/to/test.test.ts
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
npx playwright test tests/auth.spec.ts
```

## 5. Writing Tests

### Unit Test Template

Location: `__tests__/[feature].test.ts`

```typescript
import { describe, it, expect, vi } from "vitest";

describe("FeatureName", () => {
  it("should do something", () => {
    const result = functionToTest();
    expect(result).toBe(expectedValue);
  });

  it("should handle edge case", () => {
    expect(() => functionToTest(invalidInput)).toThrow();
  });
});
```

### E2E Test Template

Location: `tests/[feature].spec.ts`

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

## 6. Pre-Commit Checklist

// turbo

```bash
npx tsc --noEmit && npm run lint && npm test
```

## 7. Coverage Report

// turbo

```bash
npm test -- --coverage
```

## Test Categories

| Category          | Location         | Purpose                  |
| ----------------- | ---------------- | ------------------------ |
| Unit Tests        | `__tests__/`     | Function/component logic |
| Integration Tests | `__tests__/`     | Service interactions     |
| E2E Tests         | `tests/e2e/`     | Full user flows          |
| API Tests         | `__tests__/api/` | Route handler testing    |

### E2E Test Files (`tests/e2e/`)

| File                       | Coverage                                       |
| -------------------------- | ---------------------------------------------- |
| `admin.spec.ts`            | Admin access control (7 routes), API endpoints |
| `auth.spec.ts`             | Login, signup, magic link flows                |
| `billing.spec.ts`          | Subscription, credits, checkout redirect       |
| `checkout.spec.ts`         | Payment flow, success/cancel states            |
| `org-invite.spec.ts`       | Team invitations, member management            |
| `account-deletion.spec.ts` | Account removal, data cleanup                  |

## Mocking

### Mock Supabase

```typescript
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "test-user-id" } },
        error: null,
      }),
    },
  })),
}));
```

### Mock Payment Provider

```typescript
vi.mock("@/lib/payments", () => ({
  getPaymentProvider: vi.fn().mockResolvedValue({
    createCheckoutSession: vi.fn().mockResolvedValue({
      success: true,
      url: "https://checkout.example.com",
    }),
  }),
}));
```

## Quality Gates

Before merging:

- [ ] All TypeScript types pass
- [ ] All lint rules pass
- [ ] All unit tests pass
- [ ] Critical E2E flows pass
- [ ] No console errors in browser

### Mock Analytics

```typescript
vi.mock("@/lib/analytics", () => ({
  trackEvent: vi.fn(),
  trackSignup: vi.fn(),
  trackCheckout: vi.fn(),
  trackPurchase: vi.fn(),
  trackFeature: vi.fn(),
}));
```

> 📖 **Reference Docs:** [QA_STEPS.md](../../docs/QA_STEPS.md) · [FRONTEND_SETUP.md](../../docs/FRONTEND_SETUP.md) (Build & Verification)
