# Customization

> Branding, theming, internationalization, analytics, and feature flags.

## Branding (White-Label)

All branding is centralized in `lib/config.ts`. Change these values to rebrand the entire app:

```typescript
// lib/config.ts
export const config = {
  app: {
    name: "Your SaaS Name",
    description: "Your tagline",
    url: process.env.NEXT_PUBLIC_APP_URL,
    version: "1.0.0",
    supportEmail: "support@yourdomain.com",
  },
  // ...
};
```

### Branding Checklist

| Item               | File                           | What to Change                                    |
| :----------------- | :----------------------------- | :------------------------------------------------ |
| App name & tagline | `lib/config.ts`                | `config.app.name`, `config.app.description`       |
| Logo               | `public/`                      | Replace `logo.svg`, `favicon.ico`, `og-image.png` |
| Fonts              | `app/layout.tsx`               | Swap Google Fonts imports                         |
| Colors             | `app/globals.css`              | Change OKLCH color tokens                         |
| Email sender       | `.env.local`                   | `EMAIL_FROM`, `EMAIL_FROM_NAME`                   |
| Social links       | `components/global/footer.tsx` | Update footer links                               |
| Legal pages        | `/super-admin/legal`           | Generate via admin panel                          |
| OG image           | `public/og-image.png`          | Replace for social sharing                        |

> **Rule:** Never hardcode app names. Always use `config.app.name`. The config is referenced across 50+ files including emails, SEO metadata, and UI components.

## Theming (Colors & Dark Mode)

Colors use **OKLCH** tokens defined in `app/globals.css`:

```css
:root {
  --background: oklch(0.985 0.005 260);
  --foreground: oklch(0.2 0.02 260);
  --primary: oklch(46.5% 0.24 302);
  /* ... */
}

.dark {
  --background: oklch(0.18 0.04 260);
  --foreground: oklch(0.98 0.01 260);
  --primary: oklch(56% 0.29 301);
  /* ... */
}
```

**To change the color scheme:**

1. Edit the OKLCH values in `app/globals.css`.
2. Keep both `:root` (light) and `.dark` (dark) in sync.
3. Always use semantic tokens (`bg-primary`, `text-foreground`), never raw colors.

Dark mode is handled by `next-themes` via `ThemeProvider` in `app/layout.tsx`.

## Feature Flags

Toggle features in `lib/config.ts`:

```typescript
export const config = {
  features: {
    organizations: true, // Multi-tenancy / team features
    projects: true, // Project management system
    i18n: true, // Internationalization
    waitlist: false, // Pre-launch waitlist mode
    affiliate: true, // Affiliate program
    guestCheckout: true, // Purchase without account
  },
};
```

Feature flags gate both **UI rendering** and **server-side logic**:

- UI: `{config.features.organizations && <OrgSwitcher />}`
- UI: `{config.features.projects && <ProjectsLink />}`
- Server: `if (!isProjectsEnabled()) return { error: t("featureDisabled") };`
- Server: `if (!isOrganizationsEnabled()) return { error: t("disabled") };`

Helper functions in `lib/config/app.ts`: `isProjectsEnabled()`, `isOrganizationsEnabled()`, `isCreditsEnabled()`, `isSeatsEnabled()`, `isSubscriptionsEnabled()`, `isLifetimePurchasesEnabled()`, `isDigitalProductsEnabled()`, `isTrialEnabled()`, `isBlogEnabled()`, `isAiChatEnabled()`, `isWaitlistEnabled()`, `isI18nEnabled()`, `isAnalyticsEnabled()`, `isStorageEnabled()`, `isEmailEnabled()`.

**Independence:** Organizations and Projects are fully decoupled. Disabling one has zero effect on the other. All server actions, API routes, sidebar links, and page components are independently guarded.

**Dependency:** Seat-based billing (`billing.seats.enabled`) **requires** organizations. `isSeatsEnabled()` auto-returns `false` when organizations are disabled, because seats are per-organization.

## Internationalization (i18n)

> **Full documentation:** [`.agent/skills/agentnative-i18n/SKILL.md`](../.agent/skills/agentnative-i18n/SKILL.md) — the authoritative reference for all i18n work.

**Library:** `next-intl` | **Locales:** en, es, fr | **Gate:** `config.features.i18n` | **Strategy:** Cookie-based (no URL prefix)

**Quick Reference:**

- Client: `useTranslations("Namespace")` → Server: `getTranslations("Namespace")`
- 14 domain sub-modules with 40+ namespaces in `locales/frontend/`
- Email templates: `locales/emails/{locale}.ts` via `getEmailContent(locale)`
- Adding a language: follow [`.agent/workflows/add-locale.md`](../.agent/workflows/add-locale.md)

> **Critical:** Zero hardcoded strings. All user-facing text MUST use translation keys. 100% key parity across all locale files is mandatory. See the i18n SKILL.md for the full namespace routing table and how-to guides.

### i18n Validation Scripts

Two automated TypeScript scripts detect locale discrepancies before they reach production:

| Script                   | Command                                        | Output                                    |
| :----------------------- | :--------------------------------------------- | :---------------------------------------- |
| **Missing Locale Keys**  | `npx tsx scripts/find-missing-locale-keys.ts`  | `scripts/reports/missing-locale-keys.md`  |
| **Missing Translations** | `npx tsx scripts/find-missing-translations.ts` | `scripts/reports/missing-translations.md` |

- `find-missing-locale-keys.ts` scans the codebase for `useTranslations()`, `getTranslations()`, and `t()` references and cross-checks them against `en.ts` definitions
- `find-missing-translations.ts` deep-compares key structures across all 14 sub-modules between `en.ts`, `es.ts`, and `fr.ts` — detects both missing and orphaned keys

> **Best Practice:** Run both scripts after adding or modifying translation keys to verify 100% structural parity across all locales.

## Analytics (Universal Adapter)

Switch analytics providers via one env var:

```bash
NEXT_PUBLIC_ANALYTICS_PROVIDER=datafast
```

### Supported Providers

| Provider               | Env Var                                 | Type          |
| :--------------------- | :-------------------------------------- | :------------ |
| DataFast               | `NEXT_PUBLIC_DATAFAST_WEBSITE_ID`       | CDN script    |
| Google Analytics (GA4) | `NEXT_PUBLIC_GA_MEASUREMENT_ID`         | CDN script    |
| Mixpanel               | `NEXT_PUBLIC_MIXPANEL_TOKEN`            | CDN script    |
| PostHog                | `NEXT_PUBLIC_POSTHOG_KEY` + `HOST`      | CDN script    |
| Plausible              | `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`          | CDN script    |
| Pirsch                 | `NEXT_PUBLIC_PIRSCH_CODE`               | CDN script    |
| Umami                  | `NEXT_PUBLIC_UMAMI_WEBSITE_ID` + `HOST` | CDN script    |
| Vercel Analytics       | — (auto-detected)                       | npm component |
| Vemetric               | `NEXT_PUBLIC_VEMETRIC_TOKEN`            | npm component |

### Configure

1. Set `NEXT_PUBLIC_ANALYTICS_PROVIDER` to your provider name.
2. Add the provider-specific env vars.
3. The `<AnalyticsProvider />` in `app/layout.tsx` handles injection automatically.

## SEO

| Function                       | Use Case             |
| :----------------------------- | :------------------- |
| `generatePageMetadata()`       | Standard pages       |
| `generateArticleMetadata()`    | Blog posts           |
| `generateOrganizationSchema()` | Landing page JSON-LD |
| `generateProductSchema()`      | Pricing page JSON-LD |

```typescript
import { generatePageMetadata } from "@/lib/seo";
export const metadata = generatePageMetadata({
  title: "Dashboard",
  description: "Your performance overview.",
  path: "/dashboard",
  noIndex: true, // Protected pages
});
```

## Pricing Tiers

All subscription plans are defined in `lib/config/pricing.ts` — the **single source of truth**. All billing, rate limiting, validation, and pricing UI logic reads from `PRICING_TIERS` — no other config file needs to change.

| Tier    | Default Price | Features                                           |
| :------ | :------------ | :------------------------------------------------- |
| Free    | $0/mo         | Basic access, limited projects, limited AI credits |
| Starter | $29/mo        | Unlimited projects, advanced AI, organizations     |
| Pro     | $49/mo        | Everything + voice, priority support, unlimited AI |

### Customizing Plans

| Operation         | Steps                                                                                                                                                                                                                |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Add a tier**    | 1. Add a new key to `PRICING_TIERS` (e.g., `agency: { ... }`) with `id` matching the key. 2. Set prices in cents. 3. Add provider-specific IDs via env vars. 4. Set `features`, `limits`, `credits`, `rateLimit`.    |
| **Change prices** | 1. Update `monthlyPriceInCents` / `yearlyPriceInCents` / `lifetimePriceInCents`. 2. Create new price entries in your payment provider dashboard (providers don't allow editing existing prices). 3. Update env vars. |
| **Rename a tier** | Change the `name` field only (display name). Do NOT change the key name — it's stored in `profiles.subscription_tier`. If you must change the key, run a DB migration + update `mapProductNameToTier()`.             |
| **Remove a tier** | Set `isAvailable: false` to grandfather existing subscribers, or delete the key and migrate users to another tier. Ensure exactly one tier has `isDefault: true`.                                                    |
| **Change limits** | Edit `limits` (projects, teamMembers, apiRequestsPerDay, storageMB — use `-1` for unlimited), `credits` (AI usage), and `rateLimit` (requests per window). Enforced server-side automatically.                       |

**Important rules:**

- Exactly **one** tier must have `isDefault: true` (the fallback tier for users without a subscription).
- The `id` field must match the object key (e.g., key `pro` → `id: "pro"`).
- Prices are in **cents** (e.g., $29/mo = `2900`).
- Provider IDs are read from env vars (e.g., `STRIPE_STARTER_MONTHLY_PRICE_ID`). Add new env vars to `.env.local` and `.env.example`.
- Tier IDs are **dynamic strings** — you can add any tier name without schema changes. `mapProductNameToTier()` in `lib/payments/utils.ts` maps webhook product names to tier IDs.

> 📖 See [PAYMENTS.md](./PAYMENTS.md) for the full payment adapter reference, billing models, and webhook handling.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
