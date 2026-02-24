---
description: How to remove all mock/demo data from the codebase for production use
---

# Remove Mock Data

AgentNative ships with mock data so the dashboard, billing, and analytics pages look populated during demos and development. Once you have real data in your database, follow these steps to remove it.

// turbo-all

## Quick Toggle (Recommended First Step)

1. Open `lib/constants/mock-data.ts`

2. Set the feature flag to `false`:

```typescript
export const USE_MOCK_DATA = false;
```

3. Run type-check to verify:

```bash
npm run type-check
```

This disables all mock data fallbacks. The dashboard will show empty states until you populate your database.

---

## Full Removal

To completely remove mock data from the codebase:

### Step 1: Delete the mock data file

```bash
rm lib/constants/mock-data.ts
```

### Step 2: Update consumer files (6 files)

#### 2a. `app/actions/dashboard.ts`

Remove these imports:

```typescript
// DELETE these imports
import {
  MOCK_METRICS,
  MOCK_SALES,
  MOCK_ACTIVITY,
  MOCK_REVENUE,
  USE_MOCK_DATA,
} from "@/lib/constants/mock-data";
```

Replace all `USE_MOCK_DATA` conditional fallbacks with empty arrays:

- `if (USE_MOCK_DATA) { return MOCK_METRICS; }` → `return [];`
- `USE_MOCK_DATA ? MOCK_SALES : []` → `[]`
- `USE_MOCK_DATA ? MOCK_ACTIVITY : result` → `result`
- `USE_MOCK_DATA ? MOCK_REVENUE : ...` → remove the mock branch

#### 2b. `components/dashboard/tables/recent-sales.tsx`

Remove imports:

```typescript
// DELETE these imports
import { MOCK_SALES, USE_MOCK_DATA } from "@/lib/constants/mock-data";
```

Replace: `salesProp ?? (USE_MOCK_DATA ? MOCK_SALES : [])` → `salesProp ?? []`

#### 2c. `components/dashboard/charts/analytics-cards.tsx`

Remove import:

```typescript
// DELETE this import
import { USE_MOCK_DATA } from "@/lib/constants/mock-data";
```

Replace: `!USE_MOCK_DATA && !hasData` → `!hasData`

#### 2d. `app/(protected)/dashboard/analytics/page.tsx`

Remove imports:

```typescript
// DELETE these imports
import {
  MOCK_TRAFFIC_SOURCES,
  MOCK_USER_GROWTH,
  USE_MOCK_DATA,
} from "@/lib/constants/mock-data";
```

Replace:

- `USE_MOCK_DATA ? MOCK_TRAFFIC_SOURCES : []` → `[]`
- `USE_MOCK_DATA ? MOCK_USER_GROWTH : []` → `[]`

#### 2e. `components/dashboard/billing/billing-content.tsx`

Remove imports:

```typescript
// DELETE these imports
import { mockBillingData, USE_MOCK_DATA } from "@/lib/constants/mock-data";
```

Remove the `else if (USE_MOCK_DATA)` branch that falls back to `mockBillingData`.

#### 2f. `components/auth/testimonial-carousel.tsx`

Replace the `QUOTES` import with your own testimonials:

```typescript
// DELETE this import
import { QUOTES } from "@/lib/constants/mock-data";

// ADD your own testimonials array
const QUOTES = [
  {
    author: "Your Customer Name",
    role: "Role at Company",
    avatar: "/clients/avatars/avatar-1.png",
    body: "Your testimonial text here.",
  },
  // Add more testimonials...
];
```

### Step 3: Remove mock data type exports (optional)

If no other file uses them, delete the type interfaces from your codebase:

- `DashboardMetricData`
- `DashboardChartDataPoint`
- `DashboardRevenueData`
- `DashboardSaleData`
- `Quote`

### Step 4: Verify

```bash
npm run type-check
```

Zero TypeScript errors = success.

---

## What Stays

The following are **not** mock data and should remain:

- `lib/config/` — pricing tiers, feature flags (your real config)
- `locales/` — translation files (your real i18n)
- `content/` — documentation content (your real docs)
- Avatar images in `public/clients/avatars/` — replace with your own or remove
