---
description: How to add a new language/locale to the application
---

# Add Locale Workflow

> 📖 **Reference:** `.agent/skills/agentnative-i18n/SKILL.md` (full architecture) · `lib/config/app.ts` (i18n section) · `lib/i18n/routing.ts` · `lib/i18n/request.ts`

## Prerequisites

- `features.i18n` must be `true` in `lib/config/app.ts`
- `next-intl` is installed and `NextIntlClientProvider` wraps the app in `app/layout.tsx`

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

### 2. Create the UI Message Catalog

The frontend locale system uses 14 domain sub-modules. You must create `NEW_LOCALE.ts` in **each** sub-module directory plus the root aggregator.

// turbo

```bash
# Create root aggregator
cp locales/frontend/en.ts locales/frontend/NEW_LOCALE.ts
```

Then create `NEW_LOCALE.ts` in each sub-module directory by copying the corresponding `en.ts`:

`admin/`, `auth/`, `auth/header/`, `billing/`, `common/`, `dashboard/`, `form/`, `legal/`, `marketing/`, `navigation/`, `onboarding/`, `pages/`, `projects/`, `support/`

Update all header comments to reflect the new locale. Translate every value. Keep all keys and the `export default` structure identical.

> 📖 See `.agent/skills/agentnative-i18n/SKILL.md` → "How To: Add a New Locale" for the complete namespace list.

### 3. Create the Email Message Catalog

// turbo

```bash
cp locales/emails/en.ts locales/emails/NEW_LOCALE.ts
```

Update the header comment to reflect the new locale. Translate every value inside the new file.

### 4. Verify Routing Picks Up the Locale

Open `i18n/routing.ts` and confirm it reads from `config.i18n.locales` dynamically. No manual change needed if it does.

### 5. Build & Type Check

// turbo

```bash
npm run build
```

Fix any missing keys flagged by `next-intl` at build time.

Then run the i18n validation scripts to verify 100% cross-locale parity:

```bash
npx tsx scripts/find-missing-translations.ts
```

Fix any discrepancies reported in `scripts/reports/missing-translations.md`.

### 6. Manual Smoke Test

1. Open the app in a browser.
2. Click the **LocaleSwitcher** globe icon in the header.
3. Select the new locale.
4. Verify:
   - Marketing pages render in the new language.
   - Auth pages (Login, Signup, Forgot Password, Reset Password) render correctly.
   - Email templates use the correct language (trigger a password reset email).

## Checklist

- [ ] Locale added to `config.i18n.locales` and `config.i18n.localeNames`
- [ ] `locales/frontend/NEW_LOCALE.ts` root aggregator created
- [ ] `NEW_LOCALE.ts` created in all 14 sub-module directories and fully translated
- [ ] `locales/emails/NEW_LOCALE.ts` created and fully translated
- [ ] `npm run build` passes with zero errors
- [ ] `npx tsx scripts/find-missing-translations.ts` reports zero discrepancies
- [ ] LocaleSwitcher shows the new language
- [ ] Marketing, Auth, and Dashboard pages render correctly
- [ ] Email templates send in the new language
