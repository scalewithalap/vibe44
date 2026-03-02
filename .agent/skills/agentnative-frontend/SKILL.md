---
name: agentnative-frontend
description: The authoritative design system for AgentNative's frontend. Enforces "Glassmorphism 2.0," "Bento" layouts, and high-precision motion. Covers tri-font typography, OKLCH color palette, 57 shadcn/ui components, LazyMotion animation physics, SSR/RSC patterns, bundle optimization, accessibility standards, and auth split-screen patterns.
---

# AgentNative Visual Language

> **Source of Truth** for all frontend development. The "Glassmorphism 2.0" aesthetic is non-negotiable.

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
> **i18n is Non-Negotiable.** Every new component, page, or section MUST use translation keys. Creating user-facing text without updating all locale files (example: `en.ts`, `es.ts`, `fr.ts`) is a blocking bug.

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

**Constraint:** Never mix. Mono for headings or Heading for paragraphs = bug.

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

Components are categorized into dedicated submodules:
| Subdirectory | Purpose |
| :------------ | :------------------------------------- |
| `landing/` | Landing page modules (`hero`, `faq`, etc) |
| `blog/` | Blog discovery UI (`blog-hero`, `blog-search`)|
| `common/` | Reusable marketing elements (`section-header`) |
| `contact/` | Contact/sales form interfaces |
| `interactive/`| Interactive demo modules |

### Providers (`components/providers/`)

| File                     | Purpose                                    |
| :----------------------- | :----------------------------------------- |
| `analytics-provider.tsx` | Universal analytics provider wrappers      |
| `motion-provider.tsx`    | Top-level context provider for LazyMotion  |
| `theme-provider.tsx`     | Top-level context provider for next-themes |
| `csrf-provider.tsx`      | CSRF token context + `csrfFetch()` wrapper |

### Auth UI Flow Patterns (`components/auth/`)

**MFA Auto-Detection (`login-form.tsx`):**
A `useEffect` hook runs on mount to detect pending `AAL1` sessions that require `AAL2`. If found, the login form automatically skips the password fields and renders the `MfaChallenge` component. This prevents users from bypassing TOTP by refreshing the page.

**Client-Side MFA Enforcement:** After `signInWithPassword()`, the login form checks MFA status directly on the browser Supabase client (`mfa.getAuthenticatorAssuranceLevel()` + `mfa.listFactors()`) — NEVER via server actions — ensuring the check runs within the same authenticated session context.

**MFA Challenge (`mfa-challenge.tsx`):**
Uses `mfa.challengeAndVerify()` on the browser client directly. Glassmorphism 2.0 styling: `GlowCard` with violet glow, `ShieldCheck` icon, staggered `m.div` animations, `FloatingLabelInput` for the TOTP code.

**CSRFProvider Architecture (`csrf-provider.tsx`):**
Receives the token from `(protected)/layout.tsx` (which reads it via `getCSRFToken()`). The `csrfFetch()` wrapper auto-injects the `X-CSRF-Token` header on all mutating requests. The token is available on first render because the middleware recreates `NextResponse.next({ request })` after seeding the CSRF cookie.

### Global (`components/global/`)

| File                  | Purpose                                                             |
| :-------------------- | :------------------------------------------------------------------ |
| `locale-switcher.tsx` | Glass dropdown, cookie persistence. Gated by `config.features.i18n` |
| `json-ld.tsx`         | SEO and structured data utilities                                   |
| `header.tsx`          | Main site navigation and layout header                              |
| `footer.tsx`          | Main site navigation and layout footer                              |

#### Locale Directory Structure

```
locales/frontend/
├── en.ts / es.ts / fr.ts   ← Aggregator entry points (spread all sub-modules)
├── admin/                   ← SuperAdmin, Impersonation, Admin navigation
├── auth/                    ← Auth (login, signup, MFA, reset)
├── common/                  ← Common (shared UI strings)
├── dashboard/               ← Organization, Dashboard, Checkout, Billing
├── form/                    ← Validations (Zod error messages)
├── legal/                   ← Legal (terms, privacy, refund)
├── marketing/               ← Hero, LandingPage, Features, Pricing, Roi, Comparison, FAQ
├── navigation/              ← Nav, Footer, Sidebar, Pagination, CommandPalette
├── pages/                   ← NotFound, Error, ApiDocs, SystemStatus, Invite, Contact, Waitlist, Blog, Docs
├── auth/header/             ← Auth page titles, descriptions (AuthHeader namespace)
└── support/                 ← Support (tickets, chat)
```

**Adding a string:** Add the key to the correct sub-module in all 3 language files (`en.ts`, `es.ts`, `fr.ts`). Use `useTranslations("Namespace")` in client components.

**Adding a language:** Follow `.agent/workflows/add-locale.md`. Create `{lang}.ts` in each sub-module + root aggregator.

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

The multi-stage `/onboarding` flow wraps each step in `<m.form>` components with `type="submit"` on primary buttons:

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

```tsx
// Page (RSC) — fetch data on server
export default async function Page() {
  const data = await fetchData();
  return <InteractiveComponent data={data} />;
}

// Component (Client) — interactive UI
"use client";
export function InteractiveComponent({ data }) {
  const [state, setState] = useState();
  return <m.div animate={{ opacity: 1 }}>{...}</m.div>;
}
```

### Hydration Safety

- **Radix UI `useId`** — Tooltips and collapsible primitives in `sidebar-main-nav.tsx` and `sidebar-user-nav.tsx` use stable IDs to prevent SSR/CSR hydration mismatches. Never wrap Radix primitives in conditional renders that change between server and client.
- **`NextIntlClientProvider` Boundary** — All client components using `useTranslations()` must be rendered inside a `NextIntlClientProvider`. If `AppSidebar` or any sidebar component crashes with `Failed to call useTranslations`, verify the provider boundary in the parent layout.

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

| Category           | Standard                                                              |
| :----------------- | :-------------------------------------------------------------------- |
| Keyboard Nav       | All interactive elements focusable                                    |
| Enter Key Support  | All dialogs and modals trigger primary action on Enter key press      |
| ARIA Labels        | All icon buttons have accessible names                                |
| Color Contrast     | WCAG AA minimum (4.5:1)                                               |
| Focus Ring         | Visible focus indicators                                              |
| Avatar Images      | `referrerPolicy="no-referrer"` on `<AvatarImage />` for OAuth URLs    |
| Keyboard Indicator | `CornerDownLeft` icon beside action buttons signals Enter key support |

```tsx
// ✅ Accessible icon button
<Button size="icon" aria-label="Close dialog">
  <X className="h-4 w-4" />
</Button>
```

### Global Enter Key Pattern

`AlertDialogContent` and `DialogContent` wrappers include `onKeyDown` listeners:

```tsx
onKeyDown={(e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handlePrimaryAction();
  }
}}
```

### CornerDownLeft Indicator

Action buttons with Enter key support display a visual indicator:

```tsx
import { CornerDownLeft } from "lucide-react";

<Button>
  {t("save")} <CornerDownLeft className="ml-1 h-3 w-3 opacity-50" />
</Button>;
```

---

## Internationalization (i18n)

**Library:** `next-intl` | **Locales:** en, es, fr | **Gate:** `config.features.i18n`

```tsx
// Client Component
const t = useTranslations("Dashboard");
<h1>{t("title")}</h1>;

// Server Component
const t = await getTranslations("Dashboard");
```

> [!CAUTION]
> **Zero Hardcoded Strings.** All user-facing text MUST use translation keys. All 3 locale files must maintain 100% key parity. Email templates use `getEmailContent(locale)`.

> [!IMPORTANT]
> **Mandatory i18n Workflow for New Components/Pages:**
>
> 1. **Identify the namespace** — find the correct sub-module in `locales/frontend/` (e.g., `dashboard/`, `marketing/`, `support/`). Create a new sub-module if none fits.
> 2. **Add keys to ALL available locale files** in the sub-module. Missing a language = broken build.
> 3. **Use translation hooks** — `useTranslations("Namespace")` in client components, `getTranslations("Namespace")` in server components.
> 4. **Never hardcode** — no raw strings like `"Submit"`, `"Loading..."`, `"No data"`. Use `t("submit")`, `t("loading")`, `t("noData")`.
> 5. **Form validation** — use i18n-aware Zod factories (`getXxxSchemas(t)`) so error messages are translated.
> 6. **Verify parity** — after adding keys, confirm all locale files have the same key set.
>
> **This applies to: components, pages, sections, modals, toasts, error messages, empty states, tooltips, and button labels.**

---

## Analytics Provider

`<AnalyticsProvider />` in `app/layout.tsx` — reads `NEXT_PUBLIC_ANALYTICS_PROVIDER`.

| Integration   | Providers                                                  |
| :------------ | :--------------------------------------------------------- |
| CDN Script    | DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami |
| npm Component | Vercel (`@vercel/analytics`), Vemetric (`@vemetric/next`)  |

---

## Configuration

```typescript
import { config } from "@/lib/config";

// ✅ Dynamic branding
<span>{config.app.name}</span>

// ❌ Hardcoded (breaks white-labeling)
<span>AgentNative</span>
```

**Key areas:** `config.app.name`, `config.features.organizations`, `config.features.projects`, `config.billing.*`, `PRICING_TIERS`

**Feature Gate Helpers** (from `lib/config/app.ts`) — use these in UI conditionals to show/hide components:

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

> ⚠️ **Never check `config.features.*` directly in components.** Always use the helper function. This ensures consistent gating across the entire stack.

### Server-Driven Feature Stripping

Disabled features are **removed from the React virtual DOM entirely** — not hidden with CSS. Use `if (!is[Feature]Enabled()) return null` in conditional renders across `header.tsx`, `footer.tsx`, `sidebar-main-nav.tsx`, and `super-admin-sidebar.tsx`. This prevents bundle bloat, eliminates hidden DOM nodes, and avoids navigation errors to disabled routes.

## SEO Utilities

| Function                       | Use Case                    |
| :----------------------------- | :-------------------------- |
| `generatePageMetadata()`       | All standard pages          |
| `generateArticleMetadata()`    | Blog posts                  |
| `generateOrganizationSchema()` | Landing page JSON-LD        |
| `generateProductSchema()`      | Pricing page JSON-LD        |
| `<JsonLd data={...} />`        | JSON-LD injection component |

```tsx
import { generatePageMetadata } from "@/lib/seo";
export const metadata = generatePageMetadata({
  title: "Page Title",
  description: "Description.",
  path: "/page",
  noIndex: true, // For protected pages
});
```

---

## Voice Components

**Pulse pattern** for voice activity:

```tsx
<div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping" />
<div className="relative bg-red-500 rounded-full p-2">
  <MicIcon className="h-4 w-4 text-white" />
</div>
```

Voice errors → destructive toasts: "Microphone access denied", "Browser not supported", "Secure connection required"

---

## Code Commenting Policy

Every `.ts`/`.tsx` file follows a **4-layer commenting hierarchy** optimized for both human readability and AI agent context.

### Layer Hierarchy

| Layer                         | Format                | When to Use                                                 | AI Benefit                                       |
| :---------------------------- | :-------------------- | :---------------------------------------------------------- | :----------------------------------------------- |
| **L1 — File Header**          | `/** ... */` block    | Every file — component purpose, usage, `@see` refs          | Full context before AI reads any code            |
| **L2 — Section Separator**    | `// ===...===` banner | Group related logic within a file (hooks, handlers, render) | Module boundary signals for AI                   |
| **L3 — Declaration Doc**      | `/** ... */` TSDoc    | Every exported component, hook, utility, type               | Direct context for inline suggestions            |
| **L4 — Inline Clarification** | `// ...` single-line  | Non-obvious JSX logic, animation values, edge cases         | Prevents AI from removing intentional complexity |

### L1 — Component Header Template

````tsx
/**
 * =============================================================================
 * COMPONENT NAME
 * =============================================================================
 *
 * Brief description of what this component renders and WHY it exists.
 * Mention if it's a Server Component or Client Component.
 *
 * USAGE:
 * ```tsx
 * <ComponentName variant="primary" />
 * ```
 *
 * DESIGN: Glassmorphism 2.0 — bg-white/5, backdrop-blur-2xl, border-white/10
 *
 * @see components/ui/glow-card.tsx for the base card pattern
 * =============================================================================
 */
````

### L3 — Declaration Doc Examples

**React Component:**

```tsx
/**
 * Pricing card with glassmorphic surface and animated hover state.
 *
 * Server Component — data is fetched at build time via `PRICING_TIERS` config.
 * Uses `GlowCard` for the prismatic border effect.
 *
 * @param tier - Pricing tier object from `lib/config.ts`
 * @param isPopular - If true, adds a "Most Popular" badge and violet glow
 * @param locale - Current locale for i18n price formatting
 *
 * @see lib/config.ts PRICING_TIERS for tier definitions
 * @see components/ui/glow-card.tsx for the glow effect
 */
```

**Custom Hook:**

```tsx
/**
 * Manages guest chat message persistence via localStorage.
 *
 * Loads saved messages on mount, auto-saves on every new message.
 * Storage key: `guest-chat-{sessionId}` — scoped to prevent cross-tab conflicts.
 * Falls back gracefully if localStorage is unavailable (e.g., Safari private mode).
 *
 * @param sessionId - Unique guest session identifier
 * @returns { messages, addMessage, clearHistory } — state + mutation helpers
 *
 * @example
 * const { messages, addMessage } = useGuestChatHistory('session-123');
 */
```

### Key Principles

> [!IMPORTANT]
>
> 1. **WHY over WHAT** — never restate what JSX renders; explain _why_ a pattern was chosen
> 2. **TSDoc tags** — use `@param`, `@returns`, `@example`, `@see` on all exported components/hooks
> 3. **Section separators are mandatory** — group hooks, handlers, and render sections with `// ===` banners
> 4. **File headers are mandatory** — every `.tsx` file gets an L1 header block
> 5. **No noise comments** — never write `// render the button` or `// return JSX`

### Anti-Patterns

```tsx
// ❌ Restating what JSX does (noise)
return <Button>Submit</Button>; // Render the submit button

// ❌ Magic values without context
<m.div initial={{ opacity: 0, y: 20 }} transition={{ delay: 0.3 }}>

// ✅ Explaining WHY — design decision context
{/* Stagger delay: 0.3s offset from the hero text animation (0.1s base). */}
{/* y: 20px matches the standard entrance distance in the motion system. */}
<m.div initial={{ opacity: 0, y: 20 }} transition={{ delay: 0.3 }}>
```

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
- [ ] Keyboard: Enter key support on dialogs/modals? `CornerDownLeft` indicator on action buttons?
- [ ] No production `console.log` — gate behind `isDevMode()`?
