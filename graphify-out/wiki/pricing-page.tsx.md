# pricing/page.tsx

> 16 nodes · cohesion 0.20

## Key Concepts

- **isCreditsEnabled()** (11 connections) — `lib/config/app.ts`
- **handleEmailDigest()** (11 connections) — `lib/jobs/handlers/email-digest.ts`
- **billing-usage.test.ts** (10 connections) — `tests/unit/services/billing-usage.test.ts`
- **isUsageBasedBillingEnabled()** (9 connections) — `lib/billing/usage.ts`
- **getTierCredits()** (7 connections) — `lib/config/pricing.ts`
- **config-pricing.test.ts** (7 connections) — `tests/unit/utils/config-pricing.test.ts`
- **checkUsageLimit()** (5 connections) — `lib/billing/usage.ts`
- **deductCredits()** (5 connections) — `lib/billing/usage.ts`
- **getCreditsForTier()** (5 connections) — `lib/billing/usage.ts`
- **getUsageStats()** (5 connections) — `lib/billing/usage.ts`
- **resetUsage()** (3 connections) — `lib/billing/usage.ts`
- **trigger/handlers/email-digest.ts** (3 connections) — `lib/trigger/handlers/email-digest.ts`
- **getSupabaseClient()** (2 connections) — `lib/billing/usage.ts`
- **escapeHtml()** (2 connections) — `lib/jobs/handlers/email-digest.ts`
- **emailDigestTask** (2 connections) — `lib/trigger/handlers/email-digest.ts`
- **{
  mockSelect,
  mockFrom,
  mockWhere,
  mockLimit,
  mockUpdate,
  mockSet,
  mockRpc,
}** (1 connections) — `tests/unit/services/billing-usage.test.ts`

## Relationships

- [getEffectiveUserId](getEffectiveUserId.md) (11 shared connections)
- [lib/config.ts](lib-config.ts.md) (9 shared connections)
- [verifyAdmin](verifyAdmin.md) (8 shared connections)
- [app.ts](app.ts.md) (5 shared connections)
- [captureError](captureError.md) (2 shared connections)
- [trigger/index.ts](trigger-index.ts.md) (1 shared connections)
- [logger.ts](logger.ts.md) (1 shared connections)
- [compilerOptions](compilerOptions.md) (1 shared connections)
- [developer.ts](developer.ts.md) (1 shared connections)
- [devDependencies](devDependencies.md) (1 shared connections)

## Source Files

- `lib/billing/usage.ts`
- `lib/config/app.ts`
- `lib/config/pricing.ts`
- `lib/jobs/handlers/email-digest.ts`
- `lib/trigger/handlers/email-digest.ts`
- `tests/unit/services/billing-usage.test.ts`
- `tests/unit/utils/config-pricing.test.ts`

## Audit Trail

- EXTRACTED: 64 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*