---
description: How to add a new language/locale to the application
---

# Add Locale Workflow

> 📖 **Reference:** `lib/config.ts` (i18n section) · `i18n/routing.ts` · `i18n/request.ts`

## Prerequisites

- `features.i18n` must be `true` in `lib/config.ts`
- `next-intl` is installed and `NextIntlClientProvider` wraps the app in `app/layout.tsx`

## Steps

### 1. Register the Locale in Config

// turbo
Open `lib/config.ts` and update the `i18n` block:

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

// turbo

```bash
cp locales/frontend/en.ts locales/frontend/NEW_LOCALE.ts
```

Update the header comment to reflect the new locale. Translate every value inside the new file. Keep all keys and the `export default` structure identical.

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
- [ ] `locales/frontend/NEW_LOCALE.ts` created and fully translated
- [ ] `locales/emails/NEW_LOCALE.ts` created and fully translated
- [ ] `npm run build` passes with zero errors
- [ ] LocaleSwitcher shows the new language
- [ ] Marketing, Auth, and Dashboard pages render correctly
- [ ] Email templates send in the new language
