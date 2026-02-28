---
description: How to add a new feature to the application
---

# Add Feature Workflow

> 📖 **Reference Docs:** [TECHNICAL_ARCHITECTURE.md](../../docs/TECHNICAL_ARCHITECTURE.md) · [BACKEND_SETUP.md](../../docs/BACKEND_SETUP.md) · [FRONTEND_ARCHITECTURE.md](../../docs/FRONTEND_ARCHITECTURE.md)

## 1. Plan the Feature

- Identify affected directories:
  - `app/(protected)/` for new pages
  - `app/actions/` for server actions
  - `components/` for UI components
  - `lib/` for business logic
- Check `.agent/skills/agentnative-backend/SKILL.md` for backend patterns
- Check `.agent/skills/agentnative-frontend/SKILL.md` for design system
- Check `.agent/skills/agentnative-i18n/SKILL.md` for i18n namespace routing

## 2. Database Changes (if needed)

// turbo

1. Update schema:

```bash
# Edit the appropriate domain file under lib/db/schema/
```

// turbo 2. Push changes:

```bash
npm run db:push
```

3. Update Supabase RLS policies in `supabase/schema.sql`
4. **CRITICAL:** RLS must be enabled on every user-facing table. See `docs/SECURITY_AUDIT.md`.

## 3. Create Server Actions

Location: `app/actions/[feature-name].ts`

Template (4-step pattern: auth → validate → execute → revalidate):

> ⚠️ **Feature Gating:** If this feature can be toggled via `config.features.*` or `config.billing.*`, add an `is[Feature]Enabled()` helper to `lib/config/app.ts` and guard both server actions and API routes with an early return:
>
> ```typescript
> if (!isFeatureEnabled())
>   return { success: false, error: t("featureDisabled") };
> ```
>
> **Tier-Based Limits:** If the feature has per-plan quotas (from `PRICING_TIERS.limits`), enforce them using `getPricingTier()` and `getDefaultTierId()` from `@/lib/config/pricing`. See `createProject()` in `app/actions/projects.ts` for the reference pattern.
>
> **Caching:** For expensive read paths, wrap queries with `cachedQuery()` from `@/lib/cache` using `CACHE_TAGS` and `CACHE_TTL`. Call `revalidateTag()` in mutation actions to invalidate.

```typescript
"use server";

import { requireUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/lib/activity";
import type { ActionResult } from "@/lib/types/action-result";

const inputSchema = z.object({
  // Define input validation
});

export async function featureAction(
  input: z.infer<typeof inputSchema>,
): Promise<ActionResult> {
  // 1. Auth check — use centralized requireUser (throws if unauthed)
  const user = await requireUser();

  // 2. Zod validation
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().toString() };
  }

  // 3. Drizzle database operation
  // ... your logic here

  // 4. Activity log + Cache invalidation
  await logActivity({
    userId: user.id,
    action: "profile_update",
    description: "Feature action",
  });
  revalidatePath("/dashboard");

  return { success: true };
}
```

> ⚠️ **MANDATORY:** Never define `ActionResult` locally — import from `@/lib/types/action-result`. Never use inline `createClient()` auth — use `requireUser()` or `getUser()` from `@/lib/auth/server`. For admin actions, use `verifyAdmin()` from `@/lib/admin`.

## 4. Create UI Components

Location: `components/[domain]/[feature-name]/`

- Follow design system in `.agent/skills/agentnative-frontend/SKILL.md`
- Use glassmorphism patterns (`bg-white/5 backdrop-blur-2xl border border-white/10`)
- Use `m` from `motion/react` (NOT `framer-motion`)
- **All user-facing strings MUST use translation keys** — see `.agent/skills/agentnative-i18n/SKILL.md` for namespace routing
- Add JSDoc documentation to all exports

### 4b. Add Translation Keys (i18n)

All user-facing strings MUST be translated. See `.agent/skills/agentnative-i18n/SKILL.md` for the namespace routing table.

1. Identify the correct namespace/sub-module for your strings
2. Add keys to **all 3 locale files** (`en.ts`, `es.ts`, `fr.ts`) in the sub-module
3. Use `useTranslations("Namespace")` (client) or `getTranslations("Namespace")` (server)

## 5. Create Pages

Location: `app/(protected)/dashboard/[feature-name]/page.tsx`

- Import server actions
- Use Suspense boundaries for loading states
- Add `error.tsx` boundary for error handling
- Add `loading.tsx` for loading skeleton

## 6. Add Analytics Tracking

Import from `lib/analytics` and track key user actions:

```typescript
import { trackFeature, trackEvent } from "@/lib/analytics";

// Track feature usage
trackFeature({ feature_name: "your-feature", action: "created" });

// Track custom events
trackEvent("custom_action", { context: "your-feature" });
```

> 💡 **Pre-built events:** `trackSignup`, `trackCheckout`, `trackPurchase`, `trackCTA`, `trackFeature`, `trackError` — see `lib/analytics/index.ts` for full list.

## 7. Update Navigation

Edit `components/dashboard/sidebar.tsx` to add navigation item

## 8. Testing

// turbo
Run type check:

```bash
npx tsc --noEmit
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
- [ ] Database schema updated (if applicable)
- [ ] RLS policies added (if applicable)
- [ ] Server actions follow 4-step pattern (auth → validate → execute → revalidate)
- [ ] Impersonation-aware: `getEffectiveUserId()` for read paths, raw `user.id` for writes
- [ ] UI components follow Glassmorphism 2.0 design system
- [ ] Loading states use spinning `⏳` emoji (not spinner icons)
- [ ] Enter key support on dialogs/modals with `CornerDownLeft` indicator
- [ ] All user-facing strings use translation keys (i18n) in all 3 locales
- [ ] i18n validation scripts pass (`find-missing-locale-keys.ts`, `find-missing-translations.ts`)
- [ ] Pages have `error.tsx` and `loading.tsx` boundaries
- [ ] Analytics tracking added for key user actions
- [ ] Expensive reads cached with `cachedQuery()` from `@/lib/cache` (if applicable)
- [ ] Mutation actions call `revalidateTag()` to invalidate cached data (if applicable)
- [ ] Navigation updated
- [ ] TypeScript compiles (`npx tsc --noEmit`)
- [ ] Lint passes (`npm run lint`)
- [ ] JSDoc documentation added
