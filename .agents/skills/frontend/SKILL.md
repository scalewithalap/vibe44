---
name: frontend
description: >-
  Use when building or modifying UI components, pages, layouts, charts, forms,
  dashboards, marketing surfaces, auth screens, responsive behavior, motion, or
  accessibility in this codebase.
---

# Visual Language

> **Source of Truth** for all frontend development. "Glassmorphism 2.0" is non-negotiable.

## Critical Rules (Read First)

> **Knowledge Graph Context:** Use the Graphify MCP server to discover existing UI components and their props to ensure high reuse and consistent design implementation before writing new React components.

### Skill Contract

**Input:** a UI task, page/component path, design issue, responsive bug, accessibility concern, chart/form/dashboard change, or marketing/auth/admin surface request.

**Output:** a component-level patch that reuses existing primitives, preserves i18n boundaries, states responsive/accessibility verification, and names every altered route or component.

**Hard boundaries:** do not hardcode user-facing strings, do not add new design systems, do not alter backend contracts without the backend skill, and do not document UI affordances that are not visible in `app/` or `components/`.

**Agent loop:** inspect route/component inventory → reuse existing primitives → patch smallest UI surface → verify desktop/mobile and keyboard behavior → report evidence.

**Input schema:**

```yaml
task: component, page, layout, chart, form, or accessibility change
target: route, component path, screenshot, bug report, or design requirement
constraints: locale, theme, responsiveness, motion, or interaction limits
evidence: current UI code, screenshot, browser output, or failing test
```

**Output schema:**

```yaml
changed_surface: exact routes/components/providers touched
ui_behavior: visible states, responsive behavior, and interaction behavior
verification: browser/test/typecheck evidence with viewport notes when relevant
residual_risk: unverified browsers, data states, or provider-driven UI states
```

**Deterministic constraints:**

- Reuse existing primitives before creating components.
- Keep every user-facing string in locale files.
- Preserve dark-mode parity and 44px interactive targets.
- Verify chart, image, and motion invariants when those surfaces change.
- Document only UI affordances that are present in `app/` or `components/`.
- Include viewport evidence for responsive changes instead of relying on visual assumptions.
- Use root-provided `csrfFetch()` / `useOptionalCSRF()` for authenticated mutating `fetch()` calls, including public-page support chat, organization invite acceptance, and upload flows.
- For analytics consent UI, use locale keys for every visible string and call `setAnalyticsConsent()` from `lib/analytics/consent.ts`; do not write storage keys, cookies, or third-party script tags directly in components.
- Keep analytics scripts inside `components/providers/analytics-provider.tsx` with `next/script`; never add raw `<script>` tags or provider SDK imports to route/page components.
- Keep end-user MDX instructional and UI-facing; do not expose backend storage, ORM, webhook, or middleware terminology unless the UI itself shows it.
- Keep API reference UI routed through the existing Scalar page and `lib/api/openapi.ts`; do not hardcode role enums or duplicate OpenAPI schemas in components.

> [!CAUTION]
> **Top 15 Frontend Mistakes:**
>
> 1. Using `import { motion } from "framer-motion"` — use `import { m } from "motion/react"`
> 2. Using raw colors (`bg-white`, `text-black`) — use semantic tokens (`bg-background`, `text-foreground`)
> 3. **Using `bg-white`, `bg-slate-50`, or `border-slate-200` without a `dark:` override** — every hardcoded light-mode class MUST have a corresponding `dark:bg-slate-950`, `dark:bg-white/5`, or `dark:border-white/5` sibling. This is enforced by deep audit.
> 4. Using `font-sans` — use `font-heading` / `font-body` / `font-mono`
> 5. Hardcoding app name — use `config.app.name` from `lib/config.ts`
> 6. Adding `"use client"` to data-fetch-only components — keep as RSC
> 7. **Using inconsistent container padding** — marketing/landing sections MUST use `container mx-auto px-4 md:px-8 max-w-7xl` on the inner wrapper `<div>`, NOT on the `<section>`. The `<section>` stays full-width for backgrounds.
> 8. **Using bare `group` classes in the sidebar** — use scoped `group/name` namespaces (e.g., `group/text`, `group/theme`) for hover-dependent animations inside `dashboard-sidebar.tsx`. Bare `group` causes cascading hover conflicts.
> 9. **Next.js Image Warnings** — Every `next/image` instance for logos or fixed-aspect assets MUST use `style={{ width: "auto", height: "auto" }}` to resolve layout shift and aspect ratio warnings.
> 10. **Recharts Hydration Errors** — All charts MUST leverage the centralized `ChartContainer` component instead of manually wrapping charts in `ResponsiveContainer` and `mounted` guards, which causes hydration instability and bundle bloat.
> 11. **Analytics Script Bypass** — Never mount analytics providers from feature components. Use `AnalyticsProvider`, the consent helper, and existing feature flags so third-party scripts remain opt-in and CSP-compatible.
> 12. **Administrative Interface Upgrades** — Administrative detail views MUST implement the Glassmorphism 2.0 "High-Fidelity Detail" pattern (staggered motion, blur, iridescent surfaces) and dynamically integrate registered user identities (avatars/names) from Supabase where available.
> 13. **Theme-Safe Form Controls** — All administrative controls (Selects, Textareas) MUST use semantic background tokens (`bg-background/50`) instead of hardcoded white/black alphas to ensure 100% accessibility in Light theme.
> 14. **Sidebar Logo Dimensions** — The main sidebar logo MUST be constrained to `width: 110px` to maintain optimal alignment and visual weight in the header section.
> 15. **Button Hit Targets** — Shared `Button` variants MUST keep a 44px minimum hit target (`min-h-11`; icon variants `size-11`). Use padding/gap/text adjustments for density, never a smaller target.
> 16. **Affiliate Registration Forms** — Affiliate application UI must submit through `applyForAffiliate()`, collect the configured payout method/email fields, and rely on dashboard translations for all labels and errors.
>
> **i18n is Non-Negotiable.** Every new component, page, or section MUST use translation keys. Missing locale updates = blocking bug. See `.agents/skills/i18n/SKILL.md`.

---

## Glass 2.0 Surface System

Every card, panel, and surface implements layered depth with prismatic overlays.

| Layer          | Tailwind Classes                                                          | Purpose                    |
| :------------- | :------------------------------------------------------------------------ | :------------------------- |
| Base Container | `bg-white/50 dark:bg-white/5 backdrop-blur-2xl border border-white/10`    | Cards, panels              |
| Hover Effect   | `hover:bg-white/70 dark:hover:bg-white/10 transition-all duration-500`    | Interaction feedback       |
| Inner Card     | `bg-white/50 dark:bg-zinc-900/40 backdrop-blur-md border border-white/20` | Nested elements            |
| Shadows        | `shadow-xl shadow-primary/5`                                              | Colored ambient depth      |
| Floating Pill  | `bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10`  | Navigation pills, toolbars |

### Crystal Card Pattern

```tsx
<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/50 dark:bg-white/5 hover:bg-white/70 dark:hover:bg-white/10 transition-all duration-500">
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
| Headings  | Space Grotesk | `font-heading` | `font-bold tracking-tight leading-none` | H1–H6, card headers    |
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

### Image Compliance (Aspect Ratio Safety)

To prevent Next.js hydration layout shifts and aspect ratio console warnings, **every** `next/image` instance for logos and fixed-aspect assets MUST include the `style={{ width: "auto", height: "auto" }}` attribute.

```tsx
<Image
  src="/logo.png"
  alt="Logo"
  width={135}
  height={32}
  className="object-contain shrink-0"
  style={{ width: "auto", height: "auto" }} // Required for compliance
/>
```

> **Rule:** If you use CSS (like Flexbox or grid) that might constrain the image layout, you must use `style={{ width: "auto", height: "auto" }}`. Ensure the `width` and `height` props precisely match the intrinsic ratio of the source asset (e.g., `1364x256` scales to `135x25`).

---

### Avatar Image Aspect Ratio & Empty Source Normalization

To prevent console warnings (e.g. empty string `src=""` passed to the `src` attribute causing duplicate page downloads over the network) and to resolve visual crop stretching, the global `AvatarImage` component (`components/ui/avatar.tsx`) enforces the following guidelines:

1. **Aspect Ratio & Cropping Compliance:** All avatar images must be rendered with standard aspect ratio safety. The `AvatarImage` utilizes `object-cover object-center w-full h-full` classes to automatically center-crop and cover the viewport without visual distortion.
2. **Empty Source Normalization:** Raw `src=""` values must be coerced to `undefined` before passing to the underlying `<AvatarPrimitive.Image />`. This prevents Next.js / browser warning loops and duplicate background resource fetches:
   ```tsx
   const imageSrc = src === "" ? undefined : src;
   ```

---

### Pricing Render Contract

`components/marketing/common/pricing-section.tsx` remains a Client Component only because it owns billing interval state, authenticated checkout controls, and browser Supabase reads. When editing it:

1. Keep independent profile, lifetime purchase, and subscription reads inside one `Promise.all()` block.
2. Keep Supabase projections limited to fields the pricing UI renders or derives.
3. Commit the derived billing context with one state update.
4. Preserve the signed-out/failed-read empty context so checkout copy and disabled states remain deterministic.

---

## Component Inventory & Routing

> 📖 **Full component listing:** See [references/component-inventory.md](references/component-inventory.md) for all 57 UI primitives, dashboard, marketing, auth, provider, and global components.

> 📖 **Full route structure:** See [references/routing.md](references/routing.md) for complete route → layout mapping and page descriptions.

## Skill File Maintenance

This skill follows the Agent Skills progressive-disclosure model:

- Keep UI rules and non-negotiable constraints in `SKILL.md`.
- Keep long inventories in `references/component-inventory.md` and route maps in `references/routing.md`.
- Update references whenever component directories, route groups, design-system invariants, or accessibility requirements change.
- Keep frontmatter `name` lowercase kebab-case and `description` trigger-focused; keep heavy detail in references so the skill activates quickly and loads deeper material only when needed.

### Recharts Hydration Stability

Recharts' `ResponsiveContainer` evaluates parent dimensions, which can cause hydration mismatch warnings (`-1` dimensions) if measured before the DOM is fully painted.

**Required Implementation:**

1. Use the centralized `ChartContainer` component for all chart visualizations.
2. Do not manually wrap charts in `ResponsiveContainer` or add unnecessary `mounted` state guards when using `ChartContainer`, as this causes redundant renders and hydration instability.
3. Keep shared chart wrappers and dashboard chart components aligned with this centralized invariant; static regressions should fail if raw `ResponsiveContainer` usage is detected outside of core primitive wrappers.

```tsx
"use client";
import { AreaChart, Area } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

export function StableChart({ data, chartConfig }) {
  return (
    <ChartContainer config={chartConfig} className="h-[300px] w-full">
      <AreaChart data={data}>
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area dataKey="value" />
      </AreaChart>
    </ChartContainer>
  );
}
```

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

| Interaction | Animation |
| :------------------- | :-------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Button Click | `scale: 0.98` → `scale: 1` |
| Card Hover | `scale: 1.02`, `bg-white/10` |
| Modal Open | `spring` with `stiffness: 50` |
| Loading State | Spinning `⏳` emoji (`animate-spin`) |
| Toggle Hover | `whileHover={{ scale: 1.1 }}` with contextual glow drop-shadow |
| Toggle Tap | `whileTap={{ scale: 0.9 }}` with spring snap-back |
| Theme Rotation | Spring: `stiffness: 300`, `damping: 20` for icon rotation transitions |
| **Granular Loading** | `pendingTicketId` pattern (state-aware transition tracking) | Isolates feedback to single items in lists; prevents universal UI blocking |
| **Defensive Delete** | `AlertDialog` with `pendingId` state tracking | Mandatory for administrative deletions; replaces browser-native alerts |
| **CSV Export** | Streamed Blob with BOM and double-quote escaping | Standardized pattern for administrative data extraction |
| **Identity Lookup** | Identity-aware profile resolution (Avatar/Name) via email lookup | Enhances administrative oversight with real-world user identification |

---

## 🛠️ Administrative Interface Upgrades

All administrative detail views (e.g., `ContactDetailView`, `TicketDetail`) must adhere to the **Glassmorphism 2.0 High-Fidelity** standard:

| Feature              | Requirement                                                                 | Purpose                                       |
| :------------------- | :-------------------------------------------------------------------------- | :-------------------------------------------- |
| **Surface**          | `backdrop-blur-2xl bg-white/40 dark:bg-white/5 border-white/10`             | Premium glass feel with depth                 |
| **Animations**       | `containerVariants` + `itemVariants` staggered fade-in                      | Smooth, non-jarring entrance                  |
| **Identity Profile** | Display official Supabase profile (Avatar/Name) if email matches a user     | Links anonymous submissions to actual users   |
| **Admin Controls**   | Theme-aware status dropdowns and internal notes with contrast-safe surfaces | Ensures staff functionality is always legible |
| **Actions**          | Unified 'Copy to Clipboard' and 'Mailto' integration                        | Streamlines staff response workflows          |

---

## Smart Navigation (Sticky Header)

The global header (`components/global/header.tsx`) uses a "Smart Sticky" pattern to maximize screen real-estate while maintaining accessibility.

| Icon-only | Must have `aria-label` |
| Classes | Always use `cn()` from `@/lib/utils` |
| Deletion | Irreversible actions (Delete Project, Clear Data) MUST use `AlertDialog` confirmation. No exceptions. |
| Errors | Use `GlobalError` for public pages and `DashboardError` for protected dashboard pages for relevant context. |
| :-------------------- | :-------------------------------------------------------- | :----------------------------------- |
| **Hide Header** | Scroll Down > 50px | `y: -100%`, `easeIn` |
| **Reveal Header** | Scroll Up > 150px (Accumulated) OR at Top (Scroll < 50px) | `y: 0`, `spring: { stiffness: 300 }` |
| **Glass/Blur Toggle** | Scroll > 20px (Applied to background) | `backdrop-blur-xl`, `bg-white/50` |

> **Rule:** Any modification to the header's scroll logic must maintain the 150px scroll-up "accumulator" to prevent accidental triggers (jitter) on small upward movements.
>
> **Layout Synchronization (CSS Variables):** To ensure instantaneous layout reflow across decoupled components (e.g., Sidebar and Banner), the application uses global CSS variables managed via `useLayoutEffect`.
>
> - Use `--topbar-height` to manage the vertical space of the impersonation banner.
> - Components like `AppSidebar` and main layout wrappers MUST use `var(--topbar-height, 0px)` for positioning.
> - The `ImpersonationBanner` is the Single Source of Truth for this variable, updating it _before_ paint to ensure zero jitter.

## Form Patterns

**Stack:** Zod (validation) + React Hook Form (state) + `@hookform/resolvers` (bridge)

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";

const schema = z.object({ email: z.email(), password: z.string().min(8) });
type FormData = z.infer<typeof schema>;

function LoginForm() {
  const form = useForm<FormData>({ resolver: zodResolver(schema) });
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <FloatingLabelInput label="Email Address" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
| Touch Target       | Every interactive control exposes at least a 44px hit target       |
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

## Mobile & Responsive Standards

This application MUST be 100% functional and visually polished down to 320px mobile viewports (e.g., iPhone SE).

| Rule                 | Description                                                                                       | Implementation                                                                                    |
| :------------------- | :------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------ |
| **No Fixed Bounds**  | Never use hardcoded absolute widths (`w-[400px]`, `w-[600px]`). It will overflow micro-viewports. | Use bounding constraints: `w-full max-w-lg` or `max-w-[calc(100vw-2rem)]`.                        |
| **Prevent iOS Zoom** | iOS Safari auto-zooms into inputs if `font-size` is < 16px, ruining layouts.                      | Inputs MUST be 16px on mobile: `text-base md:text-sm`.                                            |
| **Grid Stacking**    | Rigid multi-column grids (`grid-cols-2`) break on 320px screens.                                  | Always provide stacking fallbacks: `flex-col sm:grid-cols-2` or `grid-cols-1 sm:grid-cols-2`.     |
| **Data Overflow**    | Data tables, detailed charts, or code blocks force horizontal page shifts.                        | Wrap horizontally-wide content inside `overflow-x-auto` to allow localized scrolling.             |
| **Root Overflow**    | Complex positioning can sporadically cause the entire HTML body to horizontally scroll.           | Ensure top-level layouts use `overflow-x-hidden`.                                                 |
| **Overlay Height**   | Mobile navigation overlays/modals can extend beyond the viewport on short devices.                | Apply `max-h-[calc(100vh-6rem)]` with `overflow-y-auto` and a `custom-scrollbar` class.           |
| **CTA Visibility**   | Top-right CTAs visually collide with the mobile menu overlay when both are visible.               | Conditionally hide header CTAs when mobile menu is open: `${isOpen ? "hidden md:flex" : "flex"}`. |

### Responsive Spacing Standards (Per Route Group)

All responsive adjustments are mobile-first — desktop layouts remain untouched.

| Route Group | Custom | `glow-card`, `floating-label-input`, `spinner` |
| Safety | `alert-dialog` (mandatory for deletions) |
| :--------------------------------------- | :---------------------------- | :--------------------------------- | :-------------------------------------------------------- |
| Dashboard | `p-3 md:p-6` | `text-2xl md:text-3xl` | Content gap `space-y-4 md:space-y-6` |
| Super-Admin (`AdminPageShell`) | `p-3 md:p-6` | `text-xl md:text-2xl` | `StatsCard` value `text-xl md:text-2xl` |
| Super-Admin (post editors) | `p-3 md:p-10` | — | Wraps `AdminPostEditor` |
| Onboarding | `p-4 md:p-6` cards | `text-2xl md:text-3xl` | Button `h-12 md:h-14`, celebration `text-2xl md:text-4xl` |
| Marketing (Legal: privacy/terms/cookies) | `py-6 md:py-12` | `text-2xl md:text-4xl` | Glass card `p-4 md:p-12`, title `mb-4 md:mb-8` |
| Marketing (Contact) | `pt-20 md:pt-40` | `text-3xl sm:text-4xl lg:text-6xl` | Address grid `grid-cols-1 md:grid-cols-2` |
| Marketing (Blog Post) | Glass card `p-4 md:p-12` | `text-2xl sm:text-4xl md:text-5xl` | Description `text-base md:text-xl` |
| Marketing (System Status) | `px-3 py-12 md:px-6 md:py-24` | `text-3xl md:text-5xl lg:text-6xl` | `StatusCard` `p-4 md:p-6`, grid `gap-4 md:gap-6` |
| Marketing (Checkout Success) | Glass card `p-6 md:p-12` | `text-2xl md:text-3xl` | Icon `w-16 h-16 md:w-24 md:h-24` |

### Auth Theme Toggle & Locale Switcher

All auth forms (`login`, `signup`, `forgot-password`, `reset-password`, `mfa-challenge`) include `<ThemeToggle />` and `<LocaleSwitcher />` positioned at top-right: `absolute top-2 right-2 flex items-center z-50`. These are visible across all breakpoints (mobile, tablet, desktop).

---

## Configuration

```typescript
import { config } from "@/lib/config";

// ✅ Dynamic branding
<span>{config.app.name}</span>

// ❌ Hardcoded (breaks white-labeling)
<span>Vibe44</span>
```

**Feature Gate Helpers** (from `lib/config/app.ts`) — ALWAYS use helpers, NEVER check `config.features.*` directly:

| Helper                         | Controls                                                                  |
| :----------------------------- | :------------------------------------------------------------------------ |
| `isProjectsEnabled()`          | Project management UI                                                     |
| `isOrganizationsEnabled()`     | Multi-tenancy UI                                                          |
| `isCreditsEnabled()`           | Usage-based credit UI                                                     |
| `isSeatsEnabled()`             | Per-seat billing UI (auto `false` if orgs disabled)                       |
| `isSubscriptionsEnabled()`     | Recurring plan UI                                                         |
| `isLifetimePurchasesEnabled()` | Lifetime deal UI                                                          |
| `isDigitalProductsEnabled()`   | Digital products UI                                                       |
| `isTrialEnabled()`             | Trial badge/banner UI                                                     |
| `isBlogEnabled()`              | Blog pages and sitemap                                                    |
| `isAiChatEnabled()`            | AI chat widget                                                            |
| `isVoiceEnabled()`             | Voice UI                                                                  |
| `isSTTEnabled()`               | Speech-to-text UI                                                         |
| `isWaitlistEnabled()`          | Waitlist form UI                                                          |
| `isI18nEnabled()`              | Locale switcher                                                           |
| `isAnalyticsEnabled()`         | Analytics tracking                                                        |
| `isStorageEnabled()`           | Upload UI                                                                 |
| `isEmailEnabled()`             | Email-dependent UI                                                        |
| `isAffiliatesEnabled()`        | Affiliate program UI + admin module, including payout registration fields |
| `isSupportTicketsEnabled()`    | Support ticket UI + admin module                                          |
| `isDocsEnabled()`              | Fumadocs pages + sidebar/header/footer links                              |
| `isApiReferenceEnabled()`      | API reference page (client-side `useEffect` guard)                        |

### Server-Driven Feature Stripping

Disabled features are **removed from DOM entirely** — not hidden with CSS. Use `if (!is[Feature]Enabled()) return null` in conditional renders.

---

## SEO & AEO Utilities

| Function                              | Use Case                                                    |
| :------------------------------------ | :---------------------------------------------------------- |
| `generatePageMetadata()`              | All standard pages (resolves `/opengraph.webp` 1200x630)    |
| `generateArticleMetadata()`           | Blog posts                                                  |
| `generateOrganizationSchema()`        | Organization JSON-LD schema                                 |
| `generateWebsiteSchema()`             | WebSite JSON-LD schema with alternate languages             |
| `generateSoftwareApplicationSchema()` | SoftwareApplication JSON-LD schema                          |
| `generateFAQSchema()`                 | FAQPage JSON-LD schema for rich snippets and answer engines |
| `generateProductSchema()`             | Pricing page JSON-LD                                        |
| `<JsonLd data={...} nonce={nonce} />` | CSP-compliant JSON-LD injection component                   |

Marketing pages that render JSON-LD must read the request nonce and pass it into
`JsonLd`. Strict CSP uses `script-src 'nonce-...' 'strict-dynamic'`, so JSON-LD
without the nonce will be blocked in production.

Social preview images default to `public/opengraph.webp` (1200x630, `image/webp`). For AI Answer Engine Optimization (AEO),
machine-readable summaries are maintained in `public/llms.txt` and `public/llms-full.txt`,
and crawler directives are configured in `app/robots.ts`.

> 📖 **Deep Dive:** [docs/architecture/FRONTEND.md](../../docs/architecture/FRONTEND.md)

---

## Code Commenting Policy

> 📖 **Canonical reference:** `.agents/skills/backend/references/code-commenting.md`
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
- [ ] Container Padding: Marketing sections use `container mx-auto px-4 md:px-8 max-w-7xl` on inner `<div>` (NOT on `<section>`)?
- [ ] Mobile Content Alignment: Text-heavy split-layout sections center content on mobile (`text-center lg:text-left`, `items-center lg:items-start`)?
- [ ] Responsive Layout: No fixed `w-[Xpx]` constraints (uses `w-full max-w-sm` instead)?
- [ ] Responsive Grids: Multicolumn scales down (`grid-cols-1 sm:grid-cols-2`)?
- [ ] Touch Ergonomics: Inputs/OTP scale to `text-base` strictly on mobile, and buttons/icons keep 44px hit targets (`min-h-11` / `size-11`)?
- [ ] Data Containers: Contains `overflow-x-auto` around wide content (Tables, Charts)?
- [ ] Dark Mode: Scanned for hardcoded `bg-white`, `bg-slate-50`, `border-slate-200` — each has a `dark:` sibling (`dark:bg-slate-950`, `dark:border-white/5`, etc.)?
- [ ] Theme & UI Assets: If rendering the logo, does it conditionally render `<Image src="/logo.png" className="dark:hidden" />` AND `<Image src="/logo-light.png" className="hidden dark:block" />`?
- [ ] Theme-Aware Mockups: Do complex visuals (like dashboard mockups) use `resolvedTheme` from `next-themes` with a hydration guard to switch between light/dark assets?
- [ ] Image Compliance: Do logos/assets use `style={{ width: "auto", height: "auto" }}` to prevent aspect ratio warnings?
- [ ] Chart Stability: Do Recharts instances leverage the centralized `ChartContainer` component instead of manual `ResponsiveContainer` and `mounted` wrappers?
- [ ] Dark Mode Assets: Non-logo visuals (illustrations, decorative graphics) have dark variants or CSS `filter`/`invert`?
- [ ] Floating Surfaces: Do floating pills/navs over dark backgrounds use `dark:bg-white/5` with `dark:border-white/10` for high contrast?

- [ ] Responsive Spacing: Padding/margins scale down on mobile (`p-3 md:p-6` or `p-4 md:p-12`) — see per-route-group table above?
- [ ] Responsive Typography: Titles scale down on mobile (`text-2xl md:text-4xl`) without affecting desktop size?
- [ ] Auth UI Controls: Auth pages include `<ThemeToggle />` and `<LocaleSwitcher />` at top-right (`absolute top-2 right-2`)?
- [ ] i18n: Translation keys, not hardcoded strings?
- [ ] Type Safety: No `as any` — use union types or runtime guards?
- [ ] Hook Deps: `useCallback`/`useEffect` closures complete (`t`, `config`)?
- [ ] CSRF: Authenticated client `fetch()` to mutating endpoints uses root-provided `csrfFetch()` / `useOptionalCSRF()` so `X-CSRF-Token` is sent, including public-route components?
- [ ] Keyboard: Enter key support on dialogs/modals? `CornerDownLeft` indicator?
- [ ] Sidebar-Aware: If component enters `AppSidebar`, supports `group-data-[collapsible=icon]:hidden` for compact rendering?
- [ ] Overlay Scrollability: Mobile overlays (menus, modals) use `max-h-[calc(100vh-*)]` + `overflow-y-auto` to prevent viewport overflow?
- [ ] Footer Brand Centering: Brand elements (logo, tagline, social links) in footer/sidebar center horizontally on mobile (`items-center text-center lg:items-start lg:text-left`)?
- [ ] Newsletter i18n: Footer or marketing form placeholders and button text use translation keys, never hardcoded strings?
- [ ] No production `console.log` — gate behind `isDevMode()`?

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:alap@vibe44.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
