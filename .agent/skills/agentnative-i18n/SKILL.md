---
name: agentnative-i18n
description: Complete internationalization (i18n) architecture for AgentNative. Covers next-intl integration, 14 domain sub-modules with 40+ namespaces, locale resolution, namespace routing table, string categorization rules, and AI agent guidelines for adding/modifying translation keys across en/es/fr.
---

# AgentNative Internationalization (i18n) Architecture

> **Source of Truth** for all translation work. Every user-facing string in the codebase MUST pass through this system. Read this file before creating any component, page, server action, or API route.

## Critical Rules (Read First)

> [!CAUTION]
> **Top 5 i18n Mistakes That Cause Runtime Errors:**
>
> 1. **Hardcoding strings** — `"Submit"`, `"Loading..."`, `"Error"` are FORBIDDEN. Use `t("submit")`, `t("loading")`, `t("error")`.
> 2. **Adding a key to only one locale** — All keys MUST exist in `en.ts`, `es.ts`, AND `fr.ts`. Missing = broken build.
> 3. **Wrong namespace** — Using `useTranslations("Error")` when the key is under `Common.Error`. Check the [Namespace Routing Table](#namespace-routing-table).
> 4. **Missing `force-dynamic` on API routes** — Any API route calling `getTranslations()` MUST export `export const dynamic = "force-dynamic"`.
> 5. **Using `t()` outside React / server context** — `useTranslations()` is client-only. `getTranslations()` is server-only. Never mix.

---

## Core Stack

| Layer         | Technology         | Purpose                                    |
| :------------ | :----------------- | :----------------------------------------- |
| Library       | `next-intl`        | React hooks, server utils, message loading |
| Locale format | TypeScript (`.ts`) | Type-safe catalogs with `as const`         |
| Strategy      | Cookie-based       | `NEXT_LOCALE` cookie, no URL prefix        |
| Locales       | `en`, `es`, `fr`   | English, Spanish, French                   |
| Default       | `en`               | Fallback when cookie is missing            |
| Feature flag  | `config.i18n`      | Toggle in `lib/config.ts`                  |

---

## Directory Structure

```
locales/
├── frontend/                           ← All UI translations
│   ├── en.ts / es.ts / fr.ts           ← Root aggregators (spread all sub-modules)
│   │
│   ├── admin/                           ← SuperAdmin panel, Impersonation, Admin navigation
│   │   └── en.ts / es.ts / fr.ts       Namespaces: SuperAdmin, Admin
│   │
│   ├── auth/                            ← Login, signup, MFA, password reset, OAuth
│   │   ├── en.ts / es.ts / fr.ts       Namespaces: Auth
│   │   └── header/                      ← Auth page titles & descriptions
│   │       └── en.ts / es.ts / fr.ts   Namespaces: AuthHeader
│   │
│   ├── billing/                         ← Subscription, checkout, portal errors
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Billing
│   │
│   ├── common/                          ← Shared UI strings, server errors
│   │   └── en.ts / es.ts / fr.ts       Namespaces: serverErrors, serverActions, Common, Error, Pagination
│   │
│   ├── dashboard/                       ← Dashboard, Organization, Settings, Analytics
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Organization, Dashboard, Checkout, Settings, ApiKeys, Affiliate, Components, RecentSales
│   │
│   ├── form/                            ← Zod validation error messages
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Validations
│   │
│   ├── legal/                           ← Terms, Privacy, Cookies, Refund
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Legal
│   │
│   ├── marketing/                       ← Landing page, Hero, Features, Pricing, FAQ
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Hero, LandingPage, Features, Pricing, Roi, Comparison, FAQ, Contact, Legal (marketing-specific)
│   │
│   ├── navigation/                      ← Nav, Footer, Sidebar, Command palette
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Nav, Footer, Sidebar, Pagination, CommandPalette
│   │
│   ├── onboarding/                      ← User onboarding flow
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Onboarding
│   │
│   ├── pages/                           ← NotFound, Error, ApiDocs, System Status, Invite, Blog, Docs
│   │   └── en.ts / es.ts / fr.ts       Namespaces: NotFound, Docs, ApiDocs, SystemStatus, Invite, Contact, Waitlist, Blog, Error
│   │
│   ├── projects/                        ← Project CRUD
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Projects
│   │
│   └── support/                         ← Support tickets, AI chat
│       └── en.ts / es.ts / fr.ts       Namespaces: Support
│
├── emails/                              ← Email template content (separate from frontend)
│   └── en.ts / es.ts / fr.ts           Used by lib/email/ factory
│
lib/i18n/
├── request.ts                           ← Server-side locale resolution (cookie → default)
└── routing.ts                           ← Locale list, default, no URL prefix strategy
```

---

## Root Aggregator Pattern

Each locale has a root entry file (`locales/frontend/en.ts`) that imports and spreads all sub-modules:

```typescript
import admin from "./admin/en";
import auth from "./auth/en";
import billing from "./billing/en";
import common from "./common/en";
import dashboard from "./dashboard/en";
import form from "./form/en";
import legal from "./legal/en";
import marketing from "./marketing/en";
import navigation from "./navigation/en";
import pages from "./pages/en";
import projects from "./projects/en";
import authHead from "./auth/header/en";
import support from "./support/en";
import onboarding from "./onboarding/en";

const messages = {
  ...common,
  ...navigation,
  ...auth,
  ...billing,
  ...pages,
  ...projects,
  ...marketing,
  ...dashboard,
  ...admin,
  ...legal,
  ...form,
  ...authHead,
  ...support,
  ...onboarding,
} as const;

export default messages;
```

> [!IMPORTANT]
> **Spread order matters.** Later spreads override earlier ones if namespace keys collide. The current order is intentional — do not reorder without verifying no collisions exist.

---

## Namespace Routing Table

This is the **definitive map** of which namespace belongs to which sub-module file. Use this to determine WHERE to add new keys.

| Namespace        | Sub-Module File         | Used By                                                                                                                                                                                                                                                                                                                                                |
| :--------------- | :---------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Common`         | `common/{lang}.ts`      | Shared UI labels (`save`, `cancel`, `loading`, `subscription`)                                                                                                                                                                                                                                                                                         |
| `Error`          | `common/{lang}.ts`      | `app/error.tsx`, `app/(protected)/error.tsx`                                                                                                                                                                                                                                                                                                           |
| `Pagination`     | `common/{lang}.ts`      | `components/ui/pagination.tsx`                                                                                                                                                                                                                                                                                                                         |
| `serverErrors`   | `common/{lang}.ts`      | Generic server error messages                                                                                                                                                                                                                                                                                                                          |
| `serverActions`  | `common/{lang}.ts`      | Shared server action strings                                                                                                                                                                                                                                                                                                                           |
| `Nav`            | `navigation/{lang}.ts`  | Top navigation, mobile nav                                                                                                                                                                                                                                                                                                                             |
| `Footer`         | `navigation/{lang}.ts`  | Site footer                                                                                                                                                                                                                                                                                                                                            |
| `Sidebar`        | `navigation/{lang}.ts`  | Dashboard sidebar                                                                                                                                                                                                                                                                                                                                      |
| `CommandPalette` | `navigation/{lang}.ts`  | Command palette (⌘K)                                                                                                                                                                                                                                                                                                                                   |
| `Auth`           | `auth/{lang}.ts`        | Login, signup, forgot password, MFA enrollment/challenge (`mfaChallengeTitle`, `mfaChallengeDesc`, `verifyTotp`, `mfaCodePlaceholder`), OAuth, email verification (`verifiedTitle`, `verifiedDesc`, `verifiedRedirecting`), password reset (`resetPasswordTitle`, `resetPasswordSuccess`), signup validation (`passwordsNoMatch`, `emailAlreadyInUse`) |
| `AuthHeader`     | `auth/header/{lang}.ts` | Auth page titles & descriptions                                                                                                                                                                                                                                                                                                                        |
| `Billing`        | `billing/{lang}.ts`     | Checkout, cancel, portal, seat management                                                                                                                                                                                                                                                                                                              |
| `Dashboard`      | `dashboard/{lang}.ts`   | Overview, Analytics, metrics, day names                                                                                                                                                                                                                                                                                                                |
| `Organization`   | `dashboard/{lang}.ts`   | Org management, members, invites, settings                                                                                                                                                                                                                                                                                                             |
| `Checkout`       | `dashboard/{lang}.ts`   | Checkout success page                                                                                                                                                                                                                                                                                                                                  |
| `Settings`       | `dashboard/{lang}.ts`   | User settings, security, preferences                                                                                                                                                                                                                                                                                                                   |
| `ApiKeys`        | `dashboard/{lang}.ts`   | Developer API key management                                                                                                                                                                                                                                                                                                                           |
| `Affiliate`      | `dashboard/{lang}.ts`   | Affiliate program                                                                                                                                                                                                                                                                                                                                      |
| `Components`     | `dashboard/{lang}.ts`   | Shared dashboard component strings                                                                                                                                                                                                                                                                                                                     |
| `RecentSales`    | `dashboard/{lang}.ts`   | Sales table headers                                                                                                                                                                                                                                                                                                                                    |
| `Hero`           | `marketing/{lang}.ts`   | Landing page hero section                                                                                                                                                                                                                                                                                                                              |
| `LandingPage`    | `marketing/{lang}.ts`   | Landing page general strings                                                                                                                                                                                                                                                                                                                           |
| `Features`       | `marketing/{lang}.ts`   | Features section                                                                                                                                                                                                                                                                                                                                       |
| `Pricing`        | `marketing/{lang}.ts`   | Pricing section                                                                                                                                                                                                                                                                                                                                        |
| `Roi`            | `marketing/{lang}.ts`   | ROI calculator                                                                                                                                                                                                                                                                                                                                         |
| `Comparison`     | `marketing/{lang}.ts`   | Competitor comparison                                                                                                                                                                                                                                                                                                                                  |
| `FAQ`            | `marketing/{lang}.ts`   | FAQ section                                                                                                                                                                                                                                                                                                                                            |
| `Contact`        | `marketing/{lang}.ts`   | Contact page form                                                                                                                                                                                                                                                                                                                                      |
| `Legal`          | `legal/{lang}.ts`       | Terms, Privacy, Cookies, Refund documents                                                                                                                                                                                                                                                                                                              |
| `Validations`    | `form/{lang}.ts`        | Zod schema error messages                                                                                                                                                                                                                                                                                                                              |
| `Projects`       | `projects/{lang}.ts`    | Project CRUD                                                                                                                                                                                                                                                                                                                                           |
| `SuperAdmin`     | `admin/{lang}.ts`       | Super-admin panel (users, posts, tickets, etc.), admin sidebar navigation keys (`apiAnalytics`, `waitlist`, `organizations`, `webhooks`, `conversations`, `knowledgeBase`, `legal`, `posts`, `contacts`)                                                                                                                                               |
| `Admin`          | `admin/{lang}.ts`       | Admin server action strings                                                                                                                                                                                                                                                                                                                            |
| `Support`        | `support/{lang}.ts`     | Support tickets, AI chat widget                                                                                                                                                                                                                                                                                                                        |
| `Onboarding`     | `onboarding/{lang}.ts`  | User onboarding wizard                                                                                                                                                                                                                                                                                                                                 |
| `NotFound`       | `pages/{lang}.ts`       | 404 page                                                                                                                                                                                                                                                                                                                                               |
| `Docs`           | `pages/{lang}.ts`       | Documentation pages                                                                                                                                                                                                                                                                                                                                    |
| `ApiDocs`        | `pages/{lang}.ts`       | API documentation                                                                                                                                                                                                                                                                                                                                      |
| `SystemStatus`   | `pages/{lang}.ts`       | System health page                                                                                                                                                                                                                                                                                                                                     |
| `Invite`         | `pages/{lang}.ts`       | Org invitation page                                                                                                                                                                                                                                                                                                                                    |
| `Waitlist`       | `pages/{lang}.ts`       | Waitlist page                                                                                                                                                                                                                                                                                                                                          |
| `Blog`           | `pages/{lang}.ts`       | Blog listing & detail pages                                                                                                                                                                                                                                                                                                                            |

---

## Usage Patterns

### Client Components

```typescript
"use client";
import { useTranslations } from "next-intl";

export function MyComponent() {
  const t = useTranslations("Dashboard"); // ← namespace from table above
  return <h1>{t("Overview.title")}</h1>;  // ← dot-path into nested keys
}
```

### Server Components & Server Actions

```typescript
import { getTranslations } from "next-intl/server";

export async function myServerAction() {
  const t = await getTranslations("Billing.serverActions");
  throw new Error(t("unauthorized"));
}
```

### Zod Validation Factories (i18n-aware)

```typescript
// Server Action
const t = await getTranslations("Validations");
const schemas = getProjectSchemas(t);
const parsed = schemas.create.safeParse(input);

// Client Component
const t = useTranslations("Validations");
const schemas = getProjectSchemas(t);
```

### API Routes (CRITICAL)

```typescript
// app/api/billing/checkout/route.ts
export const dynamic = "force-dynamic"; // ← REQUIRED for getTranslations()

export async function POST(req: Request) {
  const t = await getTranslations("Billing.serverActions");
  // ...
}
```

---

## Sub-Module File Template

Every sub-module file follows this pattern:

```typescript
/**
 * =============================================================================
 * FRONTEND LOCALE — [Domain Name] ({lang})
 * =============================================================================
 *
 * [Language] translations for [domain]-related features.
 *
 * @module locales/frontend/[domain]/{lang}
 * =============================================================================
 */

const messages = {
  NamespaceA: {
    key1: "Translated string",
    key2: "Another string with {variable} interpolation",
    nested: {
      key3: "Nested key",
    },
  },
  NamespaceB: {
    // ...
  },
} as const;

export default messages;
```

> [!IMPORTANT]
>
> - Always use `as const` for type safety
> - Always `export default messages` (not named export)
> - Use `{variable}` syntax for ICU interpolation (not `${variable}`)
> - Keep keys in **camelCase**
> - Keep namespace names in **PascalCase**

---

## How To: Add a New String

### Step 1: Identify the Namespace

Use the [Namespace Routing Table](#namespace-routing-table) to find which sub-module file owns the namespace.

**Decision tree:**

- Is it a shared UI label (`Save`, `Cancel`, `Delete`, `Loading`)? → `Common` in `common/`
- Is it a validation error message? → `Validations` in `form/`
- Is it a server action error? → Check if domain-specific (e.g., `Billing.serverActions`) or generic (`serverErrors` in `common/`)
- Is it a dashboard feature? → `Dashboard` or `Organization` in `dashboard/`
- Is it a marketing page? → `Hero`, `Pricing`, `Features`, etc. in `marketing/`
- Is it a navigation element? → `Nav`, `Footer`, `Sidebar` in `navigation/`
- Is it an auth flow? → `Auth` in `auth/`

### Step 2: Add the Key to ALL 3 Locale Files

```typescript
// common/en.ts
Common: {
  myNewKey: "English text",
}

// common/es.ts
Common: {
  myNewKey: "Texto en español",
}

// common/fr.ts
Common: {
  myNewKey: "Texte en français",
}
```

### Step 3: Use the Key in Code

```typescript
const t = useTranslations("Common");
return <span>{t("myNewKey")}</span>;
```

---

## How To: Add a New Namespace

If no existing namespace fits your feature:

1. **Choose the sub-module** — pick the closest domain folder (e.g., `dashboard/` for a new dashboard widget)
2. **Add the namespace** to `en.ts`, `es.ts`, `fr.ts` in that folder:
   ```typescript
   const messages = {
     ExistingNamespace: {
       /* ... */
     },
     MyNewNamespace: {
       title: "My New Feature",
       description: "This is a new feature.",
     },
   } as const;
   ```
3. **No changes needed** to the root aggregator — it already spreads the entire sub-module

---

## How To: Add a New Locale

Follow `.agent/workflows/add-locale.md`. Summary:

1. Add ISO 639-1 code to `config.i18n.locales` in `lib/config.ts`
2. Add display name to `config.i18n.localeNames`
3. Create `{lang}.ts` in **each** of the 14 sub-module directories + `auth/header/`
4. Create the root aggregator `locales/frontend/{lang}.ts`
5. Create `locales/emails/{lang}.ts`
6. Run `npm run build` to verify

---

## How To: Create a New Sub-Module

Only needed when an entirely new domain doesn't fit any existing folder:

1. Create `locales/frontend/{new-domain}/en.ts`, `es.ts`, `fr.ts`
2. Update root aggregators (`locales/frontend/en.ts`, `es.ts`, `fr.ts`):
   ```typescript
   import newDomain from "./{new-domain}/en";
   const messages = { ...existing, ...newDomain } as const;
   ```
3. Update this SKILL.md with the new sub-module and its namespaces

---

## Locale Resolution Pipeline

```
Browser Request
     │
     ▼
proxy.ts (middleware)
     │ reads NEXT_LOCALE cookie
     ▼
lib/i18n/request.ts
     │ validates cookie against config.i18n.locales
     │ falls back to "en" if missing/invalid
     ▼
import(`locales/frontend/${locale}`).default
     │ loads root aggregator → spreads all 14 sub-modules
     ▼
next-intl context
     │ provides messages to useTranslations() / getTranslations()
     ▼
Component renders translated string
```

**Language Switcher:** Sets `NEXT_LOCALE` cookie → triggers re-render with new locale messages.

---

## Email Translations

Separate from frontend translations. Located at `locales/emails/{locale}.ts`.

```typescript
import { getEmailContent } from "@/lib/email";
const content = getEmailContent(locale); // Falls back to "en"
```

6 templates: welcome, password-reset, subscription-confirmed, payment-receipt, trial-expiring, contact-notification

---

## Verification & Quality Assurance

### Type Check

```bash
npm run type-check
```

Catches mismatched keys between locales at compile time via `as const` inference.

### Discrepancy Detection Scripts

Two automated scripts ensure locale integrity:

```bash
# Detect used-but-undefined translation keys across the codebase
npx tsx scripts/find-missing-locale-keys.ts
# Output: scripts/reports/missing-locale-keys.md

# Detect missing/orphaned keys across en.ts, es.ts, fr.ts (all 14 sub-modules)
npx tsx scripts/find-missing-translations.ts
# Output: scripts/reports/missing-translations.md
```

- `find-missing-locale-keys.ts` scans for `useTranslations()`, `getTranslations()`, and `t()` references and cross-checks them against `en.ts` definitions
- `find-missing-translations.ts` deep-compares key structures across all 14 sub-modules, reporting both missing and orphaned keys per locale

> **Enforcement:** All 3 locales (en, es, fr) maintain 100% structural key parity across all 14 sub-modules. Run both scripts after every translation change.

---

## Security & Performance

- **No secrets in locale files** — translations are shipped to the client
- **Tree-shaking** — only the active locale is loaded per request (dynamic import in `request.ts`)
- **No URL prefix** — locale stored in cookie, URLs remain clean (`/pricing`, not `/en/pricing`)
- **SSR-safe** — `getTranslations()` works in Server Components and Server Actions

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
