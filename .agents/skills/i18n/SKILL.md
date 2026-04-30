---
name: i18n
description: >-
  Use when adding, moving, auditing, or consuming user-facing strings, validation
  messages, transactional email copy, locale routing, translation namespaces, or
  en/es/fr key parity in this codebase.
---

# Internationalization (i18n)

> **Source of Truth** for all translation work. Every user-facing string MUST pass through this system. Read this file before creating any component, page, server action, or API route.

## Critical Rules (Read First)

> **Knowledge Graph Context:** Use the Graphify MCP server to query the namespace routing table and component dependencies to locate the correct existing translation keys before creating new ones.

### Skill Contract

**Input:** a user-facing string change, validation message, transactional email copy, namespace move, new locale request, or missing-key report.

**Output:** synchronized locale updates across `en`, `es`, and `fr`, a named namespace decision, and verification commands for key parity.

**Hard boundaries:** never add a key to one locale only, never expose raw backend errors to users, never move namespaces without updating references, and never translate secrets, API keys, or internal diagnostics into client-shipped catalogs.

**Agent loop:** locate namespace → patch all locale files → update namespace references when routing changes → run parity scripts/type checks → report gaps.

**Input schema:**

```yaml
task: string addition, string move, validation copy, email copy, or parity audit
target: namespace, component, route, action, API response, or locale file
constraints: supported locales, privacy boundary, and fallback behavior
evidence: missing-key output, runtime error, design copy, or source string
```

**Output schema:**

```yaml
changed_surface: locale files and source references touched
namespace: exact namespace and key path
verification: parity/typecheck commands with pass/fail status
residual_risk: untranslated product/legal wording requiring human review
```

**Deterministic constraints:**

- Patch `en`, `es`, and `fr` together.
- Keep backend diagnostics out of client-shipped catalogs.
- Update namespace-routing references when moving keys.
- Treat missing locale parity as a blocking defect.
- Keep end-user docs instructional and avoid internal architecture terms unless the UI exposes them.
- Do not translate secrets, env variable names, provider tokens, or operator-only diagnostics into user-facing copy.
- Put analytics consent banners, privacy-preference copy, and provider opt-in/out labels in `en`, `es`, and `fr`; keep consent storage keys and env variable names out of user-facing catalogs.
- Describe guest checkout in user terms: subscription buyers receive account setup after payment confirmation; one-time product buyers receive receipt/download access by email.
- Describe account deletion in user terms: deletion pauses when an active paid subscription cannot be canceled first.
- Keep legal document labels mapped to the supported backend types: `privacy_policy`, `terms_of_service`, `cookie_policy`, and `refund_policy`. Translate labels, never enum values.

> [!CAUTION]
> **Top 5 i18n Mistakes That Cause Runtime Errors:**
>
> 1. **Hardcoding strings** — `"Submit"`, `"Loading..."`, `"Error"` are FORBIDDEN. Use `t("submit")`, `t("loading")`, `t("error")`.
> 2. **Adding a key to only one locale** — All keys MUST exist in `en.ts`, `es.ts`, AND `fr.ts`. Missing = broken build.
> 3. **Wrong namespace** — Using `useTranslations("Error")` when the key is under `Common.Error`. Check the [Namespace Routing Table](references/namespace-routing.md).
> 4. **Missing `force-dynamic` on API routes** — Any API route calling `getTranslations()` MUST export `export const dynamic = "force-dynamic"`.
> 5. **Using `t()` outside React/server context** — `useTranslations()` is client-only. `getTranslations()` is server-only. NEVER mix.
> 6. **Exposing raw server errors** — All client-facing API responses (support, checkout, upload) MUST use centralized i18n keys (e.g., `Common.serverErrors.internalError`) rather than raw error messages or Zod schema details, preventing internal leakage.
> 7. **Leaking implementation terms in docs** — End-user MDX must not mention Drizzle, Server Actions, webhook handlers, middleware internals, or storage policy names. Translate those mechanisms into clear UI instructions.

---

## Core Stack

| Layer        | Technology         | Purpose                                        |
| :----------- | :----------------- | :--------------------------------------------- |
| Library      | `next-intl`        | React hooks, server utils, message loading     |
| Locale files | TypeScript (`.ts`) | Type-safe catalogs with `as const`             |
| Strategy     | Cookie-based       | `NEXT_LOCALE` cookie, no URL prefix            |
| Locales      | `en`, `es`, `fr`   | English, Spanish, French                       |
| Default      | `en`               | Fallback when cookie missing                   |
| Feature flag | `isI18nEnabled()`  | Toggle locale UI through the config helper     |
| Globals      | `i18n.ts` config   | `company`, `app_name` via `getRequestConfig()` |

---

## Directory Structure

```
locales/
├── frontend/                           ← All UI translations
│   ├── en.ts / es.ts / fr.ts           ← Root aggregators (spread all sub-modules)
│   │
│   ├── admin/                           ← SuperAdmin panel, Admin navigation
│   │   └── en.ts / es.ts / fr.ts       Namespaces: SuperAdmin, Admin
│   │
│   ├── auth/                            ← Login, signup, MFA, password reset, OAuth
│   │   ├── en.ts / es.ts / fr.ts       Namespaces: Auth
│   │   └── header/                      ← Auth page titles & descriptions
│   │       └── en.ts / es.ts / fr.ts       Namespaces: AuthHeader
│   │
│   ├── billing/                         ← Subscription, checkout, portal errors
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Billing
│   │
│   ├── common/                          ← Shared UI strings, server errors
│   │   └── en.ts / es.ts / fr.ts       Namespaces: GlobalError, DashboardError, serverErrors, serverActions, Common, Error, Pagination
│   │
│   ├── dashboard/                       ← Dashboard, Org, Settings, Analytics
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Organization, Dashboard, Checkout, Settings, ApiKeys, Affiliate, Components, RecentSales
│   │
│   ├── form/                            ← Zod validation error messages
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Validations
│   │
│   ├── legal/                           ← Terms, Privacy, Cookies, Refund
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Legal
│   │
│   ├── marketing/                       ← Landing page, Hero, Features, Pricing, FAQ
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Hero, LandingPage, Features, Pricing, Roi, Comparison, FAQ, Contact
│   │
│   ├── navigation/                      ← Nav, Footer, Sidebar, Command palette
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Nav, Footer, Sidebar, Pagination, CommandPalette
│   │
│   ├── onboarding/                      ← User onboarding flow
│   │   └── en.ts / es.ts / fr.ts       Namespaces: Onboarding
│   │
│   ├── pages/                           ← NotFound, Error, System Status, Invite, Blog, Docs
│   │   └── en.ts / es.ts / fr.ts       Namespaces: NotFound, Docs, SystemStatus, Invite, Contact, Waitlist, Blog, Error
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

Each locale has a root entry (`locales/frontend/en.ts`) that imports and spreads all sub-modules:

```typescript
import superAdmin from "./super-admin/en";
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
> **Spread order matters.** Later spreads override earlier ones on key collision. Current order is intentional — NEVER reorder without verifying no collisions exist.

---

## Namespace Routing

> 📖 **Full routing table:** See [references/namespace-routing.md](references/namespace-routing.md) for the complete 40+ namespace → sub-module mapping and string type decision tree.

## Skill File Maintenance

This skill follows the Agent Skills progressive-disclosure model:

- Keep core i18n rules in `SKILL.md`.
- Keep namespace lookup tables in `references/namespace-routing.md`.
- Update all three locale files and the namespace reference in the same change whenever user-facing strings move domains. Affiliate payout labels/errors live in `locales/frontend/dashboard/{lang}.ts`.
- Keep frontmatter `name` lowercase kebab-case and `description` trigger-focused; keep detailed lookup tables in `references/` for progressive disclosure.

**Quick Reference — Most Used:**

| Namespace      | Sub-Module    | Common Use                    |
| :------------- | :------------ | :---------------------------- |
| `Common`       | `common/`     | `Save`, `Cancel`, `Loading`   |
| `Auth`         | `auth/`       | Login, signup, MFA            |
| `Dashboard`    | `dashboard/`  | Overview, settings, analytics |
| `Validations`  | `form/`       | Zod error messages            |
| `Nav`/`Footer` | `navigation/` | Header nav, footer links      |

---

## Usage Patterns

### Client Components

```typescript
"use client";
import { useTranslations } from "next-intl";

export function MyComponent() {
  const t = useTranslations("Dashboard"); // ← namespace from table above
  return <h1>{t("Overview.title")}</h1>;   // ← dot-path into nested keys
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

Server Actions validate after `requireUser()` / `verifyAdmin()` and before Drizzle mutations. API routes that use localized validation messages must still validate params and bodies before DB access.

Public API routes must not return Zod `flatten()` details to clients. Log detailed validation failures server-side and return generic/domain translated keys such as `Common.serverErrors.invalidRequest` or the closest billing/support namespace error.

### API Routes (CRITICAL)

```typescript
// app/api/billing/checkout/route.ts
export const dynamic = "force-dynamic"; // ← REQUIRED for getTranslations()

export async function POST(req: Request) {
  const t = await getTranslations("Billing.serverActions");
  // ...
}
```

### Global Translation Values

Global variables (`company`, `app_name`) are injected via `i18n.ts` using next-intl v4's `getRequestConfig()` pattern. These values are available in **all** server and client components without per-component prop drilling.

```typescript
// i18n.ts
import { getRequestConfig } from "next-intl/server";

export default getRequestConfig(async ({ locale }) => {
  const messages = (await import(`@/locales/frontend/${locale}`)).default;
  return {
    locale,
    messages,
    defaultTranslationValues: {
      company: "Your Company",
      app_name: "Your App",
    },
  };
});
```

Use in translations:

```json
{
  "welcome": "Welcome to {app_name}",
  "copyright": "© 2026 {company}. All rights reserved."
}
```

> [!CAUTION]
> **Do NOT use `defaultTranslationValues` as a prop on `NextIntlClientProvider`.** That prop was removed in next-intl v4. The `getRequestConfig()` approach in `i18n.ts` is the only supported pattern.

---

## Sub-Module File Template

Every sub-module file follows this exact pattern:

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
> - ALWAYS use `as const` for type safety
> - ALWAYS `export default messages` (not named export)
> - Use `{variable}` syntax for ICU interpolation (NOT `${variable}`)
> - Keys: **camelCase**
> - Namespace names: **PascalCase**

---

## How To: Add a New String

### Step 1 — Identify the Namespace

Use the [Namespace Routing Table](references/namespace-routing.md).

### Step 2 — Add Key to ALL 3 Locale Files

```typescript
// common/en.ts
Common: {
  myNewKey: "English text";
}

// common/es.ts
Common: {
  myNewKey: "Texto en español";
}

// common/fr.ts
Common: {
  myNewKey: "Texte en français";
}
```

### Step 3 — Use the Key

```typescript
const t = useTranslations("Common");
return <span>{t("myNewKey")}</span>;
```

---

## How To: Add a New Namespace

1. **Choose the sub-module** — pick the closest domain folder
2. **Add the namespace** to `en.ts`, `es.ts`, `fr.ts` in that folder:
   ```typescript
   const messages = {
     ExistingNamespace: {
       /* ... */
     },
     MyNewNamespace: {
       title: "My New Feature",
       description: "Feature description.",
     },
   } as const;
   ```
3. **No root aggregator changes needed** — it already spreads the entire sub-module

---

## How To: Add a New Locale

Follow `.agents/workflows/add-locale.md`. Summary:

1. Add ISO 639-1 code to `config.i18n.locales` in `lib/config/app.ts`
2. Add display name to `config.i18n.localeNames`
3. Create `{lang}.ts` in ALL 14 sub-module directories + `auth/header/`
4. Create root aggregator `locales/frontend/{lang}.ts`
5. Create `locales/emails/{lang}.ts`
6. Run `npm run build` to verify

---

## How To: Create a New Sub-Module

Only when an entirely new domain doesn't fit any existing folder:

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

> 📖 **Middleware details:** [docs/architecture/AUTHENTICATION.md](../../docs/architecture/AUTHENTICATION.md) — locale resolution in middleware pipeline

---

## Transactional Email Localization

Transactional emails (such as waitlist approval, welcome emails, and receipts) are fully localized. The system retrieves the user's preferred language from their profile or waitlist entry and uses the `getEmailContent(locale)` factory to serve the correct template.

**Waitlist Localization Flow:**

1. **Signup**: The `joinWaitlist` action captures the user's active `NEXT_LOCALE` cookie and stores it in the `waitlist_subscribers` table.
2. **Approval**: When an admin approves a subscriber, the system reads the stored `locale` and sends the `waitlistApproved` email in that specific language.

13 templates supported: welcome, passwordReset, subscriptionConfirmed, paymentReceipt, trialExpiring, contactNotification, purchaseConfirmation, waitlistApproved, onboardingDay3, orgMemberJoined, creditsLow, paymentFailed, weeklyDigest.

> 📖 **Deep Dive:** [docs/architecture/EMAIL.md](../../docs/architecture/EMAIL.md)

---

## Verification & Quality Assurance

### Type Check

```bash
npm run type-check
```

Catches mismatched keys between locales at compile time via `as const` inference.

### Discrepancy Detection Scripts

```bash
# Detect used-but-undefined translation keys across the codebase
npx tsx scripts/find-missing-locale-keys.ts
# Output: scripts/reports/missing-locale-keys.md

# Detect missing/orphaned keys across en.ts, es.ts, fr.ts (all 14 sub-modules)
npx tsx scripts/find-missing-translations.ts
# Output: scripts/reports/missing-translations.md
```

> **Enforcement:** All 3 locales MUST maintain 100% structural key parity across all 14 sub-modules. Run BOTH scripts after every translation change.

---

## Security & Performance

- **No secrets in locale files** — translations ship to the client
- **Tree-shaking** — only active locale loaded per request (dynamic import)
- **No URL prefix** — locale stored in cookie, URLs stay clean
- **SSR-safe** — `getTranslations()` works in Server Components and Server Actions

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
