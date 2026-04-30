---
name: testing
description: Use when adding tests, debugging tests, running quality gates, validating a branch, or updating Vitest/Playwright coverage.
argument-hint: "[test-type]"
---

# Testing

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 885+ test definitions across 80+ unit test files.
- Current workflow baseline: 18 workflow playbooks.

## Agent Execution Contract

- **Input:** scoped test, quality-gate, branch-validation, or coverage task.
- **Loop:** inspect Graphify/code, read the relevant skill, patch the smallest surface, verify with the smallest useful command, then report evidence and risk.
- **Tools:** use `rg`, package scripts from `package.json`, and project-local binaries on Windows when npm shims fail.
- **Output:** changed files, commands run, pass/fail evidence, and unverified assumptions.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

Reference: `.agents/skills/backend/SKILL.md` for unit-testing rules.

## Commands

Type check:

```bash
npm run type-check
```

Lint:

```bash
npm run lint
npm run lint -- --fix
```

Unit tests:

```bash
npm test
npm test -- tests/unit/actions/billing.test.ts
npm test -- --watch
npm test -- --coverage
```

Focused remediation suite:

```bash
npm run test -- tests/unit/payments/db-sync-purchase.test.ts
npm run test -- tests/unit/actions/passkeys.test.ts
npm run test -- tests/unit/actions/billing.test.ts
npm run test -- tests/unit/api/user/avatar.test.ts
npm run test -- tests/unit/api/routes.test.ts
npm run test -- tests/unit/api/openapi-spec.test.ts
npm run test -- tests/unit/services/legal-generator.test.ts
npm run test -- tests/unit/services/qstash.test.ts
npm run test -- tests/unit/services/qstash-signature.test.ts
npm run test -- tests/unit/services/account-deletion.test.ts
npm run test -- tests/unit/security/audit-regressions.test.ts
npm run test -- tests/unit/api/billing/portal/route.test.ts
```

Playwright:

```bash
npx playwright test
npx playwright test --ui
npx playwright test tests/e2e/auth.spec.ts
```

Pre-commit gate:

```bash
npm run type-check
npm run lint
npm test
```

## Setup Wizard Package

Run from `packages/setup-wizard/` when setup-wizard source, tests, package scripts, or `dist/index.js` change:

```bash
.\node_modules\.bin\vitest.cmd run
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\tsup.cmd src/index.ts --format esm --clean
node dist/index.js --dry-run --yes --skip-install --skip-db
```

Expected evidence: tests pass, TypeScript exits 0, `dist/index.js` rebuilds, dry-run exits 0, secrets stay redacted, and no `.env.local` / `.env.local.example` files are written.

## Test Inventory

### Unit Tests (`tests/unit/`)

885+ test definitions across 80+ unit test files.

| Category    | Coverage                                                                                             |
| :---------- | :--------------------------------------------------------------------------------------------------- |
| Actions     | auth, billing, MFA, passkeys, project deletion                                                       |
| API Routes  | route contracts, OpenAPI, upload, billing portal                                                     |
| Auth        | CSRF, middleware, expiry, MFA/session behavior                                                       |
| Payments    | DB sync, checkout, product mapping, provider factory, 5 webhooks                                     |
| Security    | SSRF, crypto, headers, URL validation, audit regressions                                             |
| Services    | account deletion, billing usage, downloads, AI, email, qstash, ratelimit, analytics, provider health |
| Validations | project, super-admin, shared validation schemas                                                      |
| Utilities   | config, formatting, client IP, SEO, onboarding constants                                             |

### E2E Tests (`tests/e2e/`)

9 spec files plus 2 infrastructure files.

| Area           | Files                                                                                                                         |
| :------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| Public/auth    | `auth.spec.ts`, `checkout.spec.ts`, `example.spec.ts`                                                                         |
| Authenticated  | `super-admin.spec.ts`, `billing.spec.ts`, `org-invite.spec.ts`, `account-deletion.spec.ts`, `mfa.spec.ts`, `passkeys.spec.ts` |
| Infrastructure | `auth.setup.ts`, `fixtures.ts`                                                                                                |

Playwright projects:

- `chromium`: public pages and unauthenticated flows.
- `chromium-authenticated`: authenticated super-admin, billing, MFA, passkey, org, and account-deletion flows.

## Unit-Test Rules

- **Timeout Headroom:** Set testTimeout to `15000` (15s) in Vitest config to prevent intermittent OS-level timeouts during dynamic module resolution (`vi.resetModules()`).
- Mock boundaries, test real code.
- Define `vi.mock()` calls before importing the module under test.
- Use aliased paths matching `vitest.config.ts`.
- Prefer `vi.clearAllMocks()` over `vi.resetModules()`; use wrapper functions for mutable mocks.
- Use `vi.stubEnv()` for env values; never assign directly to `process.env.X`.
- Mock class constructors with `function` or `class`, not arrow functions.
- Mock full Drizzle chains used by the production code.
- Mock `getTranslations()` as an async function returning `(key) => key`.
- Mock `redirect` through a stable wrapper instead of throwing `NEXT_REDIRECT`.
- Mock `drizzle-orm/sql` as a callable tagged-template object when production uses `sql.raw`.
- Keep module paths and mock exports aligned with production imports.

## Quality Gates

- [ ] TypeScript passes.
- [ ] Lint passes.
- [ ] Unit tests pass: 885+ test definitions across 80+ unit test files.
- [ ] E2E tests pass when UI/auth/browser behavior changed.
- [ ] Setup wizard bundle and dry-run smoke pass when wizard behavior changes.
- [ ] No browser console errors for UI work.
- [ ] `--topbar-height` impersonation layout reflows without jitter when touched.
- [ ] `requiresAuth()` checks `TEST_USER_EMAIL`.
- [ ] No E2E specs hit external domains.
- [ ] Static scans document or eliminate `as any`, bare `.select()`, direct `config.features.*`, `experimental:` Next config keys, missing fixed-image auto sizing, and Recharts missing `minWidth` / `minHeight`.
- [ ] Performance regression tests cover parallel async reads, explicit projections, bounded list limits, and stable production config when those surfaces change.
- [ ] Billing idempotency tests cover duplicate provider subscription/payment IDs.
- [ ] Public voice/STT API tests verify invalid payload responses do not expose Zod details.
- [ ] QStash tests verify missing signatures, invalid signatures, valid signed payload parsing, and required task-type validation when the receiver route changes.
- [ ] OpenAPI tests verify platform role enums stay aligned with `profiles.role`.
- [ ] Legal generator tests verify explicit Drizzle projections and legal document versioning assumptions when schema/query code changes.
- [ ] Security audit regressions cover root CSRF provider coverage, authenticated support/invite CSRF, browser oRPC CSRF headers, upload MIME-derived extension, public health minimalism, and signed impersonation cookies when those surfaces change.
