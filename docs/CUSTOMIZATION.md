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
    i18n: true, // Internationalization
    waitlist: false, // Pre-launch waitlist mode
    affiliate: true, // Affiliate program
    guestCheckout: true, // Purchase without account
  },
};
```

Feature flags gate both **UI rendering** and **server-side logic**:

- UI: `{config.features.organizations && <OrgSwitcher />}`
- Server: `if (!config.features.i18n) return defaultLocale;`

## Internationalization (i18n)

**Library:** `next-intl` | **Locales:** en, es, fr | **Gate:** `config.features.i18n`

### Locale Structure

```
locales/frontend/
├── en.ts / es.ts / fr.ts    ← Root aggregators (spread all sub-modules)
├── admin/                    ← SuperAdmin, Impersonation
├── auth/                     ← Auth (login, signup, MFA, reset)
├── common/                   ← Common (shared UI strings)
├── dashboard/                ← Organization, Dashboard, Checkout, Billing
├── form/                     ← Validations (Zod error messages)
├── legal/                    ← Legal (terms, privacy, refund)
├── marketing/                ← Hero, LandingPage, Features, Pricing, FAQ
├── navigation/               ← Nav, Footer, Sidebar, Pagination
├── pages/                    ← NotFound, Error, ApiDocs, SystemStatus
├── auth/header/              ← Auth page titles, descriptions (AuthHeader namespace)
└── support/                  ← Support (tickets, chat)
```

### Adding a String

1. Add the key to the correct sub-module in all 3 language files (`en.ts`, `es.ts`, `fr.ts`).
2. Maintain **100% key parity** — every key must exist in all locales.

**Client Component:**

```typescript
const t = useTranslations("Dashboard");
<h1>{t("title")}</h1>;
```

**Server Component:**

```typescript
const t = await getTranslations("Dashboard");
```

### Adding a Language

Follow the [add-locale workflow](../.agent/workflows/add-locale.md):

1. Create `{lang}.ts` in each sub-module directory.
2. Create root aggregator `locales/frontend/{lang}.ts`.
3. Add to `i18n/routing.ts` locales array.
4. Add to `middleware.ts` locale config.

> **Critical:** Zero hardcoded strings. All user-facing text MUST use translation keys. Email templates use `getEmailContent(locale)`.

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

Modify plans in `lib/config.ts`:

```typescript
export const PRICING_TIERS = {
  free: { name: "Free", price: { monthly: 0 }, features: [...] },
  starter: { name: "Starter", price: { monthly: 29, yearly: 290 }, features: [...] },
  pro: { name: "Pro", price: { monthly: 49, yearly: 490 }, features: [...] },
};
```

> **Tier IDs are `"free" | "starter" | "pro"`.** Never invent new tier IDs without updating the `subscription_tier` enum in `lib/db/schema.ts`.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
