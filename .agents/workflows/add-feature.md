---
name: add-feature
description: Use when building a new user-facing feature that needs database schema, server actions, UI, i18n, analytics, documentation, or tests.
argument-hint: "[feature-name]"
---

# Add Feature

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

> 📖 **Reference:** [docs/architecture/BACKEND.md](../../docs/architecture/BACKEND.md) · [docs/architecture/FRONTEND.md](../../docs/architecture/FRONTEND.md) · `.agents/skills/backend/SKILL.md` · `.agents/skills/frontend/SKILL.md` · `.agents/skills/i18n/SKILL.md`

## 1. Plan the Feature

Identify affected directories:

- `app/(protected)/` for new pages
- `app/actions/` for server actions
- `components/` for UI components
- `lib/` for business logic

## 2. Database Changes (if needed)

// turbo

1. Update schema in the appropriate `lib/db/schema/` domain file

```bash
# Edit the appropriate domain file under lib/db/schema/
```

// turbo 2. Push changes:

```bash
npm run db:push
```

3. Add RLS policies in `supabase/schema.sql`
4. **CRITICAL:** RLS MUST be enabled on every user-facing table

> 📖 **Indexing rules:** [docs/architecture/DATABASE.md](../../docs/architecture/DATABASE.md)

## 3. Create Server Actions

Location: `app/actions/[feature-name].ts`

**4-step pattern:** auth -> validate -> execute -> revalidate

> ⚠️ **Feature Gating:** If toggleable, add or reuse an `is[Feature]Enabled()` helper from `lib/config/app.ts`. Only that helper may read the underlying config flag; server actions, API routes, and UI code call the helper:
>
> ```typescript
> if (!isFeatureEnabled())
>   return { success: false, error: t("featureDisabled") };
> ```
>
> **Tier-Based Limits:** Enforce per-plan quotas via `getPricingTier()` from `@/lib/config/pricing`.
>
> **Caching:** Wrap expensive reads with `cachedQuery()` from `@/lib/cache`. Call `revalidateTag(TAG, "max")` in mutations.

```typescript
"use server";

import { requireUser } from "@/lib/auth/server";
import { CACHE_TAGS } from "@/lib/cache";
import { db } from "@/lib/db";
import { resources } from "@/lib/db/schema";
import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { logActivity } from "@/lib/activity";
import type { ActionResult } from "@/lib/types/action-result";

const inputSchema = z.object({
  name: z.string().min(1).max(120),
});

export async function featureAction(
  input: z.infer<typeof inputSchema>,
): Promise<ActionResult<{ id: string }>> {
  // 1. Auth
  const user = await requireUser();

  // 2. Zod validation
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  // 3. Drizzle operation with explicit returning fields
  const [record] = await db
    .insert(resources)
    .values({
      userId: user.id,
      name: parsed.data.name,
    })
    .returning({ id: resources.id });

  // 4. Activity log + Cache invalidation
  await logActivity({
    userId: user.id,
    action: "profile_update",
    description: "Feature action",
  });
  revalidatePath("/dashboard");
  revalidateTag(CACHE_TAGS.dashboard, "max");

  return { success: true, data: { id: record.id } };
}
```

> ⚠️ **MANDATORY:** NEVER define `ActionResult` locally — import from `@/lib/types/action-result`. NEVER use inline `createClient()` auth — use `requireUser()` or `getUser()` from `@/lib/auth/server`. For admin actions, use `verifyAdmin()` from `@/lib/admin`.

## 4. Create UI Components

Location: `components/[domain]/[feature-name]/`

- Follow Glassmorphism 2.0 design system (`bg-white/40 dark:bg-white/5 backdrop-blur-2xl border border-white/10`)
- Use `m` from `motion/react` (NOT `framer-motion`)
- ALL user-facing strings MUST use translation keys

> 📖 **Design rules:** `.agents/skills/frontend/SKILL.md`

### 4b. Add Translation Keys (i18n)

1. Identify namespace via [Namespace Routing Table](../../.agents/skills/i18n/SKILL.md)
2. Add keys to ALL 3 locale files (`en.ts`, `es.ts`, `fr.ts`)
3. Use `useTranslations("Namespace")` (client) or `getTranslations("Namespace")` (server)

## 5. Create Pages

Location: `app/(protected)/dashboard/[feature-name]/page.tsx`

- Import server actions
- Use Suspense boundaries for loading states
- Add `error.tsx` boundary for error handling
- Add `loading.tsx` for loading skeleton

## 6. Add Analytics Tracking

```typescript
import { trackFeature, trackEvent } from "@/lib/analytics";

trackFeature({ feature_name: "your-feature", action: "created" });
trackEvent("custom_action", { context: "your-feature" });
```

> 💡 **Pre-built events:** `trackSignup`, `trackCheckout`, `trackPurchase`, `trackCTA`, `trackFeature`, `trackError` — see `lib/analytics/index.ts`

## 7. Update Navigation

Edit `components/dashboard/layout/app-sidebar.tsx` to add navigation item.

## 8. Testing

// turbo
Run type check:

```bash
npm run type-check
```

// turbo
Run linter:

```bash
npm run lint
```

## 9. Documentation

- Add JSDoc to all new exports
- Update relevant docs in `docs/` if needed
- Update `CHANGELOG.md` with new feature

## Checklist

- [ ] Feature planned with affected directories identified
- [ ] Feature gate helper added to `lib/config/app.ts` (if toggleable)
- [ ] Feature gate enforced in server actions AND API routes (not just UI)
- [ ] Tier-based limits enforced if applicable (`getPricingTier().limits.*`)
- [ ] Resource Gating: UI elements (e.g. "Create" button) disabled and redirect to `/pricing` when limits hit
- [ ] Deletion Safety: Irreversible actions (e.g. Delete Resource) use `AlertDialog` confirmation
- [ ] Database schema updated (if applicable)
- [ ] RLS policies added (if applicable)
- [ ] Server actions follow 4-step pattern (auth -> validate -> execute -> revalidate)
- [ ] Public API responses do not expose raw Zod `flatten()` details or provider exceptions
- [ ] Impersonation-aware: `getEffectiveUserId()` for read paths, raw `user.id` for writes, and `--topbar-height` CSS variable for layout reflow
- [ ] UI components follow Glassmorphism 2.0 design system
- [ ] Loading states use spinning `⏳` emoji (not spinner icons)
- [ ] Enter key support on dialogs/modals with `CornerDownLeft` indicator
- [ ] ALL user-facing strings use translation keys (i18n) in all 3 locales
- [ ] i18n validation scripts pass (`find-missing-locale-keys.ts`, `find-missing-translations.ts`)
- [ ] Pages have `error.tsx` and `loading.tsx` boundaries
- [ ] Analytics tracking added for key user actions
- [ ] Expensive reads cached with `cachedQuery()` from `@/lib/cache` (if applicable)
- [ ] Mutation actions call `revalidateTag(TAG, "max")` to invalidate cached data (if applicable)
- [ ] Deletion Logic: If the feature adds user-owned data, register its cleanup in `lib/services/account-deletion.ts`
- [ ] Navigation updated
- [ ] TypeScript compiles (`npm run type-check`)
- [ ] Lint passes (`npm run lint`)
- [ ] JSDoc documentation added
