# Customization

> Branding, theming, feature flags, i18n, analytics, SEO, and pricing — all configurable from centralized files with zero architectural changes.

## Branding (White-Label)

All brand identity is centralized in `lib/config.ts`. Change these values once and it propagates to 50+ files:

```typescript
export const config = {
  app: {
    name: "Your SaaS Name",
    shortName: "YSN",
    description: "Your tagline",
    url: process.env.NEXT_PUBLIC_APP_URL,
    author: { name: "Your Company", url: "https://yourcompany.com" },
    legal: { companyName: "Your Company LLC", email: "legal@yourdomain.com" },
    links: { twitter: "...", github: "..." },
  },
};
```

This single config propagates to: header, footer, email templates, SEO metadata, legal pages, AI chat system prompt, and OpenAPI docs.

### Branding Checklist

| Item               | File                           | What to Change                                    |
| :----------------- | :----------------------------- | :------------------------------------------------ |
| App name + tagline | `lib/config.ts`                | `config.app.name`, `config.app.description`       |
| Logo               | `public/`                      | Replace `logo.svg`, `favicon.ico`, `og-image.png` |
| Fonts              | `app/layout.tsx`               | Import new Google Fonts via `next/font/google`    |
| Colors             | `app/globals.css`              | Edit OKLCH tokens (both `:root` and `.dark`)      |
| Email sender       | `.env.local`                   | `EMAIL_FROM`, `EMAIL_FROM_NAME`                   |
| Social links       | `components/global/footer.tsx` | Update footer link URLs                           |
| Legal pages        | `/super-admin/legal`           | Generate via AI Legal Generator in admin panel    |
| OG image           | `public/og-image.png`          | Replace for social sharing preview                |

> **Rule:** Never hardcode app names. Always use `config.app.name`.

## Theming (Colors & Dark Mode)

Colors use **OKLCH** tokens defined in `app/globals.css`:

```css
:root {
  --background: oklch(0.985 0.005 260);
  --foreground: oklch(0.2 0.02 260);
  --primary: oklch(46.5% 0.24 302);
}

.dark {
  --background: oklch(0.18 0.04 260);
  --foreground: oklch(0.98 0.01 260);
  --primary: oklch(56% 0.29 301);
}
```

**To change the color scheme:**

1. Edit OKLCH values in `app/globals.css`
2. Keep `:root` (light) and `.dark` (dark) in sync
3. Use semantic tokens only (`bg-primary`, `text-foreground`) — never raw colors

Dark mode is handled by `next-themes` via `ThemeProvider` in `app/layout.tsx`.

## Feature Flags

Toggle features in `lib/config.ts`:

```typescript
features: {
  organizations: true,    // Multi-tenancy / team features
  projects: true,         // Project management
  i18n: true,             // Internationalization
  waitlist: false,         // Pre-launch waitlist mode
  affiliate: true,         // Affiliate program
  guestCheckout: true,     // Purchase without account
  aiChat: true,            // AI chat widget
  blog: true,              // Blog system
}
```

Feature flags gate both **UI rendering** and **server-side logic**:

```typescript
// UI
{config.features.organizations && <OrgSwitcher />}

// Server
if (!isOrganizationsEnabled()) return { success: false, error: t("disabled") };
```

### Helper Functions

`isProjectsEnabled()`, `isOrganizationsEnabled()`, `isCreditsEnabled()`, `isSeatsEnabled()`, `isSubscriptionsEnabled()`, `isLifetimePurchasesEnabled()`, `isDigitalProductsEnabled()`, `isTrialEnabled()`, `isBlogEnabled()`, `isAiChatEnabled()`, `isWaitlistEnabled()`, `isI18nEnabled()`, `isAnalyticsEnabled()`, `isStorageEnabled()`, `isEmailEnabled()`

### Independence & Dependencies

- **Organizations and Projects** are fully decoupled. Disabling one has zero effect on the other.
- **Seat-based billing** requires organizations. `isSeatsEnabled()` auto-returns `false` when organizations are disabled.

## Internationalization (i18n)

| Property     | Value                                   |
| :----------- | :-------------------------------------- |
| Library      | `next-intl`                             |
| Locales      | `en`, `es`, `fr`                        |
| Feature gate | `config.features.i18n`                  |
| Strategy     | Cookie-based (no URL prefix)            |
| Sub-modules  | 14 domain groupings with 40+ namespaces |

**Full reference:** See `.agent/skills/agentnative-i18n/SKILL.md` for the complete namespace routing table.

### Quick Reference

```typescript
// Client components
import { useTranslations } from "next-intl";
const t = useTranslations("dashboard");
<h1>{t("overview")}</h1>

// Server components
import { getTranslations } from "next-intl/server";
const t = await getTranslations("dashboard");
```

### Validation Scripts

| Script               | Command                                        | Detects                             |
| :------------------- | :--------------------------------------------- | :---------------------------------- |
| Missing locale keys  | `npx tsx scripts/find-missing-locale-keys.ts`  | Used-but-undefined translation keys |
| Missing translations | `npx tsx scripts/find-missing-translations.ts` | Cross-locale key parity gaps        |

> Run both scripts after modifying translation keys to verify 100% parity across all locales.

## Analytics (Universal Adapter)

Switch analytics providers via one env var:

```bash
NEXT_PUBLIC_ANALYTICS_PROVIDER=datafast
```

### Supported Providers

| Provider               | Env Var(s)                              | Integration   |
| :--------------------- | :-------------------------------------- | :------------ |
| DataFast               | `NEXT_PUBLIC_DATAFAST_WEBSITE_ID`       | CDN script    |
| Google Analytics (GA4) | `NEXT_PUBLIC_GA_MEASUREMENT_ID`         | CDN script    |
| Mixpanel               | `NEXT_PUBLIC_MIXPANEL_TOKEN`            | NPM SDK       |
| PostHog                | `NEXT_PUBLIC_POSTHOG_KEY` + `HOST`      | NPM SDK       |
| Plausible              | `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`          | CDN script    |
| Pirsch                 | `NEXT_PUBLIC_PIRSCH_CODE`               | CDN script    |
| Umami                  | `NEXT_PUBLIC_UMAMI_WEBSITE_ID` + `HOST` | CDN script    |
| Vercel Analytics       | — (auto-detected)                       | NPM component |
| Vemetric               | `NEXT_PUBLIC_VEMETRIC_TOKEN`            | NPM component |

The `<AnalyticsProvider />` in `app/layout.tsx` handles automatic injection based on the configured provider.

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
  noIndex: true, // Protected pages excluded from search
});
```

## Pricing Tiers

All plans are defined in `lib/config/pricing.ts` — the single source of truth:

| Tier    | Default Price | Key Limits                                         |
| :------ | :------------ | :------------------------------------------------- |
| Free    | $0/mo         | 3 projects, 50 AI credits/mo, 100MB storage        |
| Starter | $29/mo        | Unlimited projects, advanced AI, org support       |
| Pro     | $49/mo        | Everything + voice, priority support, unlimited AI |

### Customizing Plans

| Operation     | Steps                                                                                             |
| :------------ | :------------------------------------------------------------------------------------------------ |
| Add a tier    | Add key to `PRICING_TIERS` with `id` matching the key, prices in cents, limits, provider env vars |
| Change prices | Update cents values, create new price entries in provider dashboard, update env vars              |
| Rename tier   | Change `name` field only. Do NOT change the key — it's stored in `profiles.subscription_tier`     |
| Remove tier   | Set `isAvailable: false` to grandfather existing subscribers                                      |
| Change limits | Edit `limits`, `credits`, `rateLimit` — enforced server-side automatically                        |

**Rules:**

- Exactly one tier must have `isDefault: true`
- The `id` field must match the object key (e.g., key `pro` → `id: "pro"`)
- Prices are in cents ($29/mo = `2900`)
- Provider IDs come from env vars (`STRIPE_STARTER_MONTHLY_PRICE_ID`, etc.)

> See [PAYMENTS.md](./PAYMENTS.md) for the full payment adapter reference and webhook handling.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
