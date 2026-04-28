---
name: add-locale
description: Use when adding a locale, changing locale routing, or expanding translation catalogs beyond en/es/fr.
argument-hint: "[locale-code]"
---

# Add Locale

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

> 📖 **Reference:** `.agents/skills/i18n/SKILL.md` (full architecture) · `lib/config/app.ts` (i18n section) · `lib/i18n/routing.ts`

## Prerequisites

- `isI18nEnabled()` MUST return `true`; only the helper implementation reads the underlying config flag
- `next-intl` installed and `NextIntlClientProvider` wraps the app in `app/layout.tsx`

## Steps

### 1. Register the Locale in Config

// turbo
Open `lib/config/app.ts` and update the `i18n` block:

```ts
i18n: {
  locales: ["en", "es", "fr", "NEW_LOCALE"] as const,
  defaultLocale: "en" as const,
  localeNames: {
    en: "English",
    es: "Español",
    fr: "Français",
    NEW_LOCALE: "Native Name", // e.g. "Deutsch" for de
  } as Record<string, string>,
},
```

### 2. Create UI Message Catalog

Create `NEW_LOCALE.ts` in ALL 14 sub-module directories plus root aggregator.

// turbo

```bash
cp locales/frontend/en.ts locales/frontend/NEW_LOCALE.ts
```

Copy `en.ts` → `NEW_LOCALE.ts` in each sub-module:

`admin/`, `auth/`, `auth/header/`, `billing/`, `common/`, `dashboard/`, `form/`, `legal/`, `marketing/`, `navigation/`, `onboarding/`, `pages/`, `projects/`, `support/`

Update all header comments. Translate every value. Keep all keys and `export default` structure identical.

### 3. Create Email Message Catalog

// turbo

```bash
cp locales/emails/en.ts locales/emails/NEW_LOCALE.ts
```

Translate every value inside the new file.

### 4. Verify Routing

Open `i18n/routing.ts` — confirm it reads from `config.i18n.locales` dynamically. No manual change needed.

### 5. Build & Type Check

// turbo

```bash
npm run build
```

Fix any missing keys, then run i18n validation:

```bash
npx tsx scripts/find-missing-translations.ts
```

Fix any discrepancies in `scripts/reports/missing-translations.md`.

### 6. Manual Smoke Test

1. Open the app
2. Click **LocaleSwitcher** globe icon
3. Select the new locale
4. Verify: marketing pages, auth pages, email templates render in the new language

## Checklist

- [ ] Locale added to `config.i18n.locales` and `config.i18n.localeNames`
- [ ] `locales/frontend/NEW_LOCALE.ts` root aggregator created
- [ ] `NEW_LOCALE.ts` created in ALL 14 sub-module directories and fully translated
- [ ] `locales/emails/NEW_LOCALE.ts` created and fully translated
- [ ] `npm run build` passes with zero errors
- [ ] `npx tsx scripts/find-missing-translations.ts` reports zero discrepancies
- [ ] LocaleSwitcher shows the new language
- [ ] Marketing, Auth, and Dashboard pages render correctly
- [ ] Email templates send in the new language
