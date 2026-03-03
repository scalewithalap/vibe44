---
name: agentnative-frontend
description: The authoritative design system for AgentNative's frontend. Enforces "Glassmorphism 2.0," "Bento" layouts, and high-precision motion. Covers tri-font typography, OKLCH color palette, 57 shadcn/ui components, LazyMotion animation physics, SSR/RSC patterns, bundle optimization, accessibility standards, and auth split-screen patterns.
---

# AgentNative Visual Language

> **Source of Truth** for all frontend development. "Glassmorphism 2.0" is non-negotiable.

## Critical Rules (Read First)

> [!CAUTION]
> **Top 5 Frontend Mistakes:**
>
> 1. Using `import { motion } from "framer-motion"` — use `import { m } from "motion/react"`
> 2. Using raw colors (`bg-white`, `text-black`) — use semantic tokens (`bg-background`, `text-foreground`)
> 3. Using `font-sans` — use `font-heading` / `font-body` / `font-mono`
> 4. Hardcoding app name — use `config.app.name` from `lib/config.ts`
> 5. Adding `"use client"` to data-fetch-only components — keep as RSC
>
> **i18n is Non-Negotiable.** Every new component, page, or section MUST use translation keys. Missing locale updates = blocking bug. See `.agent/skills/agentnative-i18n/SKILL.md`.

---

## Glass 2.0 Surface System

Every card, panel, and surface implements layered depth with prismatic overlays.

| Layer          | Tailwind Classes                                       | Purpose               |
| :------------- | :----------------------------------------------------- | :-------------------- |
| Base Container | `bg-white/50 backdrop-blur-2xl border border-white/10` | Cards, panels         |
| Hover Effect   | `hover:bg-white/10 transition-all duration-500`        | Interaction feedback  |
| Inner Card     | `bg-white/50 backdrop-blur-md border border-white/20`  | Nested elements       |
| Shadows        | `shadow-xl shadow-primary/5`                           | Colored ambient depth |

### Crystal Card Pattern

```tsx
<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/50 hover:bg-white/10 transition-all duration-500">
  {/* Iridescent Shine Overlay */}
  <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />
  <div className="relative z-10">{children}</div>
</div>
```

### GlowCard Component

```tsx
import { GlowCard } from "@/components/ui/glow-card";
<GlowCard color="violet">{/* content */}</GlowCard>;
// Colors: blue, green, emerald, amber, violet, cyan, rose, indigo, sky
```

---

## Typography (Tri-Font System)

Defined in `app/layout.tsx`. `app/globals.css` auto-applies `font-body` to interactive elements.

| Scope     | Font          | Class          | Style                                   | Usage                  |
| :-------- | :------------ | :------------- | :-------------------------------------- | :--------------------- |
| Headings  | Host Grotesk  | `font-heading` | `font-bold tracking-tight leading-none` | H1–H6, card headers    |
| Body      | DM Sans       | `font-body`    | `font-normal leading-relaxed`           | Paragraphs, UI text    |
| Data/Code | Fragment Mono | `font-mono`    | `text-xs uppercase tracking-wider`      | Prices, API keys, code |

**Constraint:** NEVER mix. Mono for headings or Heading for paragraphs = bug.

---

## Color Palette (OKLCH)

| Token          | Light                    | Dark                   |
| :------------- | :----------------------- | :--------------------- |
| `--background` | `oklch(0.985 0.005 260)` | `oklch(0.18 0.04 260)` |
| `--foreground` | `oklch(0.2 0.02 260)`    | `oklch(0.98 0.01 260)` |
| `--primary`    | `oklch(46.5% 0.24 302)`  | `oklch(56% 0.29 301)`  |

```tsx
// ✅ Semantic tokens
<div className="bg-background text-foreground" />
<button className="bg-primary text-primary-foreground" />

// ❌ Raw colors (breaks dark mode)
<div className="bg-white text-black" />
```

---

## Component Inventory

### UI Primitives (`components/ui/`) — 57 shadcn/ui

| Category   | Components                                                                               |
| :--------- | :--------------------------------------------------------------------------------------- |
| Forms      | Button, Input, **FloatingLabelInput**, Textarea, Select, Checkbox, Radio, Switch, Slider |
| Display    | Card, Badge, Avatar, Skeleton, Progress, Separator, **GlowCard**                         |
| Feedback   | Alert, AlertDialog, Dialog, Sheet, Drawer, Tooltip                                       |
| Navigation | Tabs, Accordion, Breadcrumb, Pagination, NavigationMenu                                  |
| Data       | Table, Calendar, Chart                                                                   |
| Overlay    | Popover, HoverCard, ContextMenu, DropdownMenu, Command                                   |
| Layout     | Sidebar, ScrollArea, Resizable, Collapsible                                              |

### Dashboard (`components/dashboard/`)

| File                                  | Purpose                         |
| :------------------------------------ | :------------------------------ |
| `layout/app-sidebar.tsx`              | Main nav sidebar with user menu |
| `layout/dashboard-background.tsx`     | Background visual effects       |
| `layout/nav-main.tsx`                 | Primary navigation items        |
| `layout/nav-user.tsx`                 | User profile dropdown           |
| `charts/overview-chart.tsx`           | Area chart (revenue)            |
| `charts/activity-chart.tsx`           | Bar chart (daily activity)      |
| `charts/analytics-cards.tsx`          | Analytics metric cards          |
| `charts/dynamic-charts.tsx`           | Code-split chart loaders        |
| `stats/overview-stats.tsx`            | Metric cards with trends        |
| `tables/recent-sales.tsx`             | Transaction table               |
| `projects/projects-client.tsx`        | Projects CRUD                   |
| `settings/settings-form.tsx`          | User settings                   |
| `settings/security-settings.tsx`      | MFA + Passkeys wrapper          |
| `settings/mfa-settings.tsx`           | MFA enrollment/management       |
| `settings/passkey-settings.tsx`       | Passkey registration/management |
| `settings/avatar-upload.tsx`          | Profile avatar upload           |
| `settings/api-keys-card.tsx`          | API key management              |
| `settings/activity-logs-card.tsx`     | User activity history           |
| `settings/settings-notifications.tsx` | Notification preferences        |
| `affiliate/application-card.tsx`      | Affiliate application form      |
| `affiliate/payout-history.tsx`        | Affiliate payout records        |
| `affiliate/referral-link.tsx`         | Referral link copy widget       |
| `affiliate/stats-grid.tsx`            | Affiliate performance metrics   |
| `date-range-picker.tsx`               | Date range filter               |

### Marketing (`components/marketing/`)

| Subdirectory   | Purpose                                        |
| :------------- | :--------------------------------------------- |
| `landing/`     | Landing page modules (`hero`, `faq`, etc)      |
| `blog/`        | Blog discovery UI (`blog-hero`, `blog-search`) |
| `common/`      | Reusable marketing elements (`section-header`) |
| `contact/`     | Contact/sales form interfaces                  |
| `interactive/` | Interactive demo modules                       |

### Providers (`components/providers/`)

| File                     | Purpose                                    |
| :----------------------- | :----------------------------------------- |
| `analytics-provider.tsx` | Universal analytics provider wrappers      |
| `motion-provider.tsx`    | Top-level LazyMotion context               |
| `theme-provider.tsx`     | Top-level next-themes context              |
| `csrf-provider.tsx`      | CSRF token context + `csrfFetch()` wrapper |

### Auth UI Flow Patterns (`components/auth/`)

- **MFA Auto-Detection:** `useEffect` on mount detects pending `AAL1` sessions → auto-renders `MfaChallenge`
- **Client-Side MFA:** After login, checks `mfa.getAuthenticatorAssuranceLevel()` + `mfa.listFactors()` on browser client — NEVER via server actions
- **MFA Challenge:** `mfa.challengeAndVerify()` on browser client. Glass 2.0: `GlowCard` violet, `ShieldCheck` icon, staggered `m.div`, `FloatingLabelInput`

### Global (`components/global/`)

| File                  | Purpose                                                             |
| :-------------------- | :------------------------------------------------------------------ |
| `locale-switcher.tsx` | Glass dropdown, cookie persistence. Gated by `config.features.i18n` |
| `json-ld.tsx`         | SEO and structured data utilities                                   |
| `header.tsx`          | Main site navigation and layout header                              |
| `footer.tsx`          | Main site navigation and layout footer                              |

---

## Route Structure

```
app/
├── (marketing)/          # Public: landing, pricing, blog, contact, docs (Nextra V4)
├── (auth)/               # Login, signup, forgot-password, reset-password, magic-link, invite, verified
├── (protected)/          # Dashboard, billing, super-admin, onboarding
└── api/                  # API routes
```

| Layout                        | Provides                                 |
| :---------------------------- | :--------------------------------------- |
| `app/layout.tsx`              | Fonts, ThemeProvider, MotionProvider     |
| `(marketing)/layout.tsx`      | Header, Footer                           |
| `(marketing)/docs/layout.tsx` | Nextra DocsLayout (sidebar, search, TOC) |
| `(auth)/layout.tsx`           | Centered card layout                     |
| `(protected)/layout.tsx`      | Sidebar, DashboardBackground, Auth check |

---

## Motion Physics

> [!CAUTION]
> Package is `motion` (v11+), NOT `framer-motion`. Use `m.div`, NOT `motion.div`.

```tsx
import { m } from "motion/react";
```

Wrapped in **LazyMotion** (`components/providers/motion-provider.tsx`) with `domAnimation` (~15KB vs ~100KB).

### FadeInStagger Pattern (Required for lists/grids)

```tsx
const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

<m.ul variants={containerVariants} initial="hidden" animate="show">
  <m.li variants={itemVariants}>Item</m.li>
</m.ul>;
```

### Micro-Interactions

| Interaction   | Animation                            |
| :------------ | :----------------------------------- |
| Button Click  | `scale: 0.98` → `scale: 1`           |
| Card Hover    | `scale: 1.02`, `bg-white/10`         |
| Modal Open    | `spring` with `stiffness: 50`        |
| Loading State | Spinning `⏳` emoji (`animate-spin`) |

---

## Form Patterns

**Stack:** Zod (validation) + React Hook Form (state) + `@hookform/resolvers` (bridge)

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({ email: z.email(), password: z.string().min(8) });
type FormData = z.infer<typeof schema>;

function LoginForm() {
  const form = useForm<FormData>({ resolver: zodResolver(schema) });
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField name="email" render={...} />
        <Button type="submit">Login</Button>
      </form>
    </Form>
  );
}
```

### Onboarding Form Submission

Multi-stage `/onboarding` wraps each step in `<m.form>` with `type="submit"` on primary buttons:

```tsx
<m.form onSubmit={handleNext}>
  {/* Step content fields */}
  <Button type="submit">{t("next")}</Button>
  <Button type="button" onClick={handleSkip}>
    {t("skip")}
  </Button>
</m.form>
```

---

## SSR/RSC Patterns

**Default to Server Components.** Only add `"use client"` for browser APIs.

| Use Case                           | RSC or Client? |
| :--------------------------------- | :------------- |
| Data fetching, static rendering    | RSC            |
| `useState`, `useEffect`, `onClick` | Client         |
| Motion animations (`m.div`)        | Client         |
| Supabase Realtime subscriptions    | Client         |

### Hydration Safety

- **Radix UI `useId`** — Stable IDs in sidebar tooltips/collapsibles to prevent SSR/CSR mismatches
- **`NextIntlClientProvider`** — All `useTranslations()` components MUST render inside this boundary

---

## Bundle Optimization

| Library                 | Size     | Strategy                                      |
| :---------------------- | :------- | :-------------------------------------------- |
| `recharts`              | ~200KB   | Dynamic imports (`charts/dynamic-charts.tsx`) |
| `motion/react`          | ~100KB   | LazyMotion + domAnimation (~15KB)             |
| `@react-pdf/renderer`   | Heavy    | Server-only (not in client bundle)            |
| `@scalar/api-reference` | Heavy    | Dynamic import on API docs page               |
| `lucide-react`          | Variable | Named imports only                            |

```tsx
// ❌ Barrel exports (kills tree-shaking)
export * from "./module";

// ✅ Named exports
export { specificFunction } from "./module";
```

---

## Accessibility

| Category           | Standard                                                           |
| :----------------- | :----------------------------------------------------------------- |
| Keyboard Nav       | All interactive elements focusable                                 |
| Enter Key Support  | All dialogs/modals trigger primary action on Enter                 |
| ARIA Labels        | All icon buttons have accessible names                             |
| Color Contrast     | WCAG AA minimum (4.5:1)                                            |
| Focus Ring         | Visible focus indicators                                           |
| Avatar Images      | `referrerPolicy="no-referrer"` on `<AvatarImage />` for OAuth URLs |
| Keyboard Indicator | `CornerDownLeft` icon beside action buttons signals Enter support  |

```tsx
// ✅ Accessible icon button
<Button size="icon" aria-label="Close dialog">
  <X className="h-4 w-4" />
</Button>
```

### Global Enter Key Pattern

```tsx
onKeyDown={(e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handlePrimaryAction();
  }
}}
```

---

## Configuration

```typescript
import { config } from "@/lib/config";

// ✅ Dynamic branding
<span>{config.app.name}</span>

// ❌ Hardcoded (breaks white-labeling)
<span>AgentNative</span>
```

**Feature Gate Helpers** (from `lib/config/app.ts`) — ALWAYS use helpers, NEVER check `config.features.*` directly:

| Helper                         | Controls                                            |
| :----------------------------- | :-------------------------------------------------- |
| `isProjectsEnabled()`          | Project management UI                               |
| `isOrganizationsEnabled()`     | Multi-tenancy UI                                    |
| `isCreditsEnabled()`           | Usage-based credit UI                               |
| `isSeatsEnabled()`             | Per-seat billing UI (auto `false` if orgs disabled) |
| `isSubscriptionsEnabled()`     | Recurring plan UI                                   |
| `isLifetimePurchasesEnabled()` | Lifetime deal UI                                    |
| `isDigitalProductsEnabled()`   | Digital products UI                                 |
| `isTrialEnabled()`             | Trial badge/banner UI                               |
| `isBlogEnabled()`              | Blog pages and sitemap                              |
| `isAiChatEnabled()`            | AI chat widget                                      |
| `isWaitlistEnabled()`          | Waitlist form UI                                    |
| `isI18nEnabled()`              | Locale switcher                                     |
| `isAnalyticsEnabled()`         | Analytics tracking                                  |
| `isStorageEnabled()`           | Upload UI                                           |
| `isEmailEnabled()`             | Email-dependent UI                                  |
| `isAffiliatesEnabled()`        | Affiliate program UI + admin module                 |
| `isSupportTicketsEnabled()`    | Support ticket UI + admin module                    |
| `isDocsEnabled()`              | Nextra docs pages + sidebar/header/footer links     |
| `isApiReferenceEnabled()`      | API reference page (client-side `useEffect` guard)  |

### Server-Driven Feature Stripping

Disabled features are **removed from DOM entirely** — not hidden with CSS. Use `if (!is[Feature]Enabled()) return null` in conditional renders.

---

## SEO Utilities

| Function                       | Use Case                    |
| :----------------------------- | :-------------------------- |
| `generatePageMetadata()`       | All standard pages          |
| `generateArticleMetadata()`    | Blog posts                  |
| `generateOrganizationSchema()` | Landing page JSON-LD        |
| `generateProductSchema()`      | Pricing page JSON-LD        |
| `<JsonLd data={...} />`        | JSON-LD injection component |

> 📖 **Deep Dive:** [docs/architecture/FRONTEND.md](../../docs/architecture/FRONTEND.md)

---

## Code Commenting Policy

> 📖 **Canonical reference:** `.agent/skills/agentnative-backend/SKILL.md` → Code Commenting Policy section.
>
> The same 4-layer hierarchy (L1 File Header, L2 Section Separator, L3 Declaration Doc, L4 Inline) applies to all `.tsx` files. Frontend-specific additions:
>
> - L1 headers MUST include `DESIGN: Glassmorphism 2.0 — ...` line
> - L3 docs MUST specify whether component is Server Component or Client Component
> - L4 inline comments MUST explain animation values (e.g., stagger delays, spring constants)

---

## Implementation Checklist (New Components)

- [ ] Typography: `font-heading` on titles?
- [ ] Motion: `m.div` with spring transition? (NOT `motion.div`)
- [ ] Glass: `bg-white/5` + `backdrop-blur-xl` + `border-white/10`?
- [ ] Colors: Semantic tokens (`text-muted-foreground`)?
- [ ] Accessibility: `aria-label` on icon buttons?
- [ ] Responsive: Tested on mobile viewport?
- [ ] Dark Mode: Tested both themes?
- [ ] i18n: Translation keys, not hardcoded strings?
- [ ] Type Safety: No `as any` — use union types or runtime guards?
- [ ] Hook Deps: `useCallback`/`useEffect` closures complete (`t`, `config`)?
- [ ] CSRF: Client `fetch()` to mutating endpoints sends `X-Requested-With`?
- [ ] Keyboard: Enter key support on dialogs/modals? `CornerDownLeft` indicator?
- [ ] No production `console.log` — gate behind `isDevMode()`?

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
