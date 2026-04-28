---
name: remove-mock-data
description: Use only when explicitly asked to remove mock data, demo records, placeholders, or sample content before production.
disable-model-invocation: true
---

# Remove Mock Data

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

This codebase ships with mock data for demo/development, but the production
default is disabled. Keep `NEXT_PUBLIC_USE_MOCK_DATA=false` unless you are
explicitly building a demo.

// turbo-all

## Quick Toggle (Recommended First Step)

1. Open `.env.local` and the production deployment environment.
2. Set:

```bash
NEXT_PUBLIC_USE_MOCK_DATA=false
```

3. Verify:

```bash
npm run type-check
```

Dashboard shows empty states until database is populated. Do not edit
`lib/constants/mock-data.ts` just to disable mock data; the source of truth is
the environment variable.

---

## Full Removal

### Step 1: Delete mock data file

```bash
rm lib/constants/mock-data.ts
```

### Step 2: Update 6 consumer files

#### 2a. `app/actions/dashboard.ts`

Delete imports: `MOCK_METRICS`, `MOCK_SALES`, `MOCK_ACTIVITY`, `MOCK_REVENUE`, `USE_MOCK_DATA`

Replace `USE_MOCK_DATA` conditionals:

- `if (USE_MOCK_DATA) { return MOCK_METRICS; }` → `return [];`
- `USE_MOCK_DATA ? MOCK_SALES : []` → `[]`
- `USE_MOCK_DATA ? MOCK_ACTIVITY : result` → `result`
- `USE_MOCK_DATA ? MOCK_REVENUE : ...` → remove mock branch

#### 2b. `components/dashboard/tables/recent-sales.tsx`

Delete imports: `MOCK_SALES`, `USE_MOCK_DATA`

Replace: `salesProp ?? (USE_MOCK_DATA ? MOCK_SALES : [])` → `salesProp ?? []`

#### 2c. `components/dashboard/charts/analytics-cards.tsx`

Delete import: `USE_MOCK_DATA`

Replace: `!USE_MOCK_DATA && !hasData` → `!hasData`

#### 2d. `app/(protected)/dashboard/analytics/page.tsx`

Delete imports: `MOCK_TRAFFIC_SOURCES`, `MOCK_USER_GROWTH`, `USE_MOCK_DATA`

Replace:

- `USE_MOCK_DATA ? MOCK_TRAFFIC_SOURCES : []` → `[]`
- `USE_MOCK_DATA ? MOCK_USER_GROWTH : []` → `[]`

#### 2e. `components/dashboard/billing/billing-page.tsx`

Delete imports: `mockBillingData`, `USE_MOCK_DATA`

Remove the `else if (USE_MOCK_DATA)` branch.

#### 2f. `components/auth/common/testimonial-carousel.tsx`

Replace the `QUOTES` import with your own testimonials:

```typescript
const QUOTES = [
  {
    author: "Your Customer Name",
    role: "Role at Company",
    avatar: "/clients/avatars/avatar-1.png",
    body: "Your testimonial text here.",
  },
];
```

### Step 3: Remove mock data type exports (optional)

Delete if unused: `DashboardMetricData`, `DashboardChartDataPoint`, `DashboardRevenueData`, `DashboardSaleData`, `Quote`

### Step 4: Verify

```bash
npm run type-check
```

Zero TypeScript errors = success.

---

## What Stays

- `lib/config/` — pricing tiers, feature flags (real config)
- `locales/` — translation files (real i18n)
- `content/` — documentation content (real docs)
- Avatar images in `public/clients/avatars/` — replace with your own or remove
