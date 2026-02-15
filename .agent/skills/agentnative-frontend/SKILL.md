---
name: agentnative-frontend
description: The authoritative design system for AgentNative's frontend. Enforces "Glassmorphism 2.0," "Bento" layouts, and high-precision motion. Covers tri-font typography, OKLCH color palette, 53+ shadcn/ui components, LazyMotion animation physics, SSR/RSC patterns, bundle optimization, accessibility standards, and auth split-screen patterns.
---

# 🎨 AgentNative Visual Language

This SKILL file governs the frontend implementation of the AgentNative Next.js starter stack. It serves as the **single source of truth** for the "AgentNative" design system, animation physics, and component architecture.

> **Strict Adherence Required**: The "Glassmorphism 2.0" aesthetic is not optional. It is the defining feature of this product.

> [!CAUTION]
> **Top 5 Frontend AI Agent Mistakes:**
>
> 1. Using `import { motion } from "framer-motion"` instead of `import { m } from "motion/react"`
> 2. Using raw colors (`bg-white`, `text-black`) instead of semantic tokens (`bg-background`, `text-foreground`)
> 3. Using `font-sans` instead of `font-heading` / `font-body` / `font-mono`
> 4. Hardcoding app name strings instead of using `config.app.name` from `lib/config.ts`
> 5. Adding `"use client"` to components that only do data fetching (should be RSC)

> [!TIP]
> **How to use this document:**
>
> - Each section is self-contained for surgical token usage
> - Anti-pattern blocks (❌) show common AI generation mistakes
> - Design tokens are exact class strings — copy them directly
> - Component tables map every file to its purpose — use for import resolution

---

## Table of Contents

1. [Glass 2.0 Surface System](#1-the-glass-20-surface-system)
2. [Typography Strategy](#2-typography-strategy)
3. [Color Palette](#3-color-palette)
4. [Component Library](#4-core-component-library)
5. [Component Inventory](#5-full-component-inventory)
6. [Route Structure](#6-route-structure)
7. [Motion Physics](#7-motion-physics)
8. [Form Patterns](#8-form-patterns)
9. [Data Architecture](#9-data-architecture--mock-protocol)
10. [Bundle Optimization](#10-bundle-size-optimization)
11. [Accessibility](#11-accessibility-standards)
12. [SSR/RSC Patterns](#12-ssrrsc-patterns)
13. [Configuration](#13-configuration)
14. [Implementation Checklist](#14-implementation-checklist)
15. [Troubleshooting](#15-troubleshooting)

---

## 1. The "Glass 2.0" Surface System

> 💡 **Why Glassmorphism 2.0?** First-generation glassmorphism (circa 2020) used simple `blur` + `opacity`. Our "2.0" approach adds **layered depth** with iridescent overlays, colored ambient shadows, and prismatic gradients. This creates a premium, "crystal" aesthetic that distinguishes AgentNative from flat-design competitors. Every card, panel, and surface must implement this system.

We do not use flat backgrounds. We use **Layered Depth** with a "Crystal Prismatic" strategy.

### Class Strategy Table

| Layer              | Tailwind Classes                                       | Description                                        |
| :----------------- | :----------------------------------------------------- | :------------------------------------------------- |
| **Base Container** | `bg-white/50 backdrop-blur-2xl border border-white/10` | The standard container style for cards and panels. |
| **Hover Effect**   | `hover:bg-white/10 transition-all duration-500`        | Subtle brightening on interaction.                 |
| **Inner Card**     | `bg-white/50 backdrop-blur-md border border-white/20`  | Used for nested elements (e.g., icon containers).  |
| **Shadows**        | `shadow-xl shadow-primary/5`                           | Colored ambient shadows to create depth.           |

### The "Crystal Card" Implementation

Every major card component must implement the "Iridescent Shine Overlay":

```tsx
<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/50 hover:bg-white/10 transition-all duration-500">
  {/* Iridescent Shine Overlay */}
  <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />

  {/* Content */}
  <div className="relative z-10">{children}</div>
</div>
```

---

## 2. Typography Strategy

> 💡 **The Tri-Font Strategy**: Three fonts — each with a clear purpose. This prevents the "font soup" problem where AI-generated UIs randomly mix typefaces. The system is enforced via CSS variables in `app/layout.tsx`, so you only need to apply the correct `font-*` class.

Leverage the "Tri-Font" system defined in `app/layout.tsx`:

| Scope         | Font Family   | Variable       | Style Props                             | Usage                                 |
| :------------ | :------------ | :------------- | :-------------------------------------- | :------------------------------------ |
| **Headings**  | Host Grotesk  | `font-heading` | `font-bold tracking-tight leading-none` | Page titles, H1-H6, Card Headers.     |
| **Body**      | DM Sans       | `font-body`    | `font-normal leading-relaxed`           | Paragraphs, descriptions, UI text.    |
| **Data/Code** | Fragment Mono | `font-mono`    | `text-xs uppercase tracking-wider`      | IDs, Prices, API Keys, Code snippets. |

**Constraint:** Never mix these. Don't use Mono for headings. Don't use Heading font for paragraphs.

**Automation:** `app/globals.css` automatically enforces `font-body` on all interactive elements (`input`, `button`, `select`, etc.).

---

## 3. Color Palette

> 💡 **Why OKLCH?** Traditional HSL/RGB colors have perceptual non-uniformity — the same lightness value looks different across hues. OKLCH (via CSS Color Level 4) ensures **perceptually uniform** colors. Two colors at the same `L` value actually look equally bright to the human eye. This makes the dark/light mode transitions feel natural.

Colors use **OKLCH** color space for perceptual uniformity.

### Theme Variables (Light/Dark)

| Token          | Light Mode               | Dark Mode              |
| :------------- | :----------------------- | :--------------------- |
| `--background` | `oklch(0.985 0.005 260)` | `oklch(0.18 0.04 260)` |
| `--foreground` | `oklch(0.2 0.02 260)`    | `oklch(0.98 0.01 260)` |
| `--primary`    | `oklch(46.5% 0.24 302)`  | `oklch(56% 0.29 301)`  |
| `--muted`      | Soft Gray                | Slate Gray             |
| `--card`       | Pure White               | Midnight Blue          |

### Usage Rules

```tsx
// ✅ Correct - Semantic tokens
<div className="bg-background text-foreground" />
<button className="bg-primary text-primary-foreground" />

// ❌ Incorrect - Raw colors (breaks dark mode)
<div className="bg-white text-black" />
```

---

## 4. Core Component Library

### A. Atoms

#### Buttons

| Variant         | Classes                                                                                 |
| :-------------- | :-------------------------------------------------------------------------------------- |
| **Primary**     | `bg-primary text-primary-foreground hover:bg-primary/90`                                |
| **Glass**       | `bg-white/10 hover:bg-white/20 text-foreground border border-white/10 backdrop-blur-md` |
| **Destructive** | `bg-destructive text-destructive-foreground`                                            |

#### Badges

| Type           | Classes                                                 |
| :------------- | :------------------------------------------------------ |
| **Trend Up**   | `bg-emerald-100/50 text-emerald-700 border-emerald-200` |
| **Trend Down** | `bg-rose-100/50 text-rose-700 border-rose-200`          |
| **Default**    | `bg-secondary text-secondary-foreground`                |

#### Avatars

- **Shape**: `rounded-full` (Strict enforcement)
- **Fallback**: Initials in `bg-primary/10 text-primary` container

### B. Molecules

#### The Hero

- **Structure:** Center-aligned text → CTA → Floating 3D Mockup
- **Background:** Mesh gradient blob (`bg-primary/20 blur-3xl`) positioned behind text
- **Motion:** Staggered fade-in with `m.div`

#### The Bento Grid

- **Layout:** CSS Grid (`grid gap-6 md:grid-cols-2 lg:grid-cols-4`)
- **Cells:** Some span 2 columns (`col-span-2`)
- **Visuals:** Abstract UI representations (mini-charts, floating icons)

#### The Dashboard Layout

- **Grid:** 8-column layout
- **Row 1 (Stats):** 4 Metric Cards with Sparklines
- **Row 2 (Charts):** 5/3 Split (Area Chart + Bar Chart)
- **Row 3 (Data):** Full-width dense table (`RecentSales`)

---

## 5. Full Component Inventory

### UI Primitives (`components/ui/`)

53 shadcn/ui components including:

| Category       | Components                                                       |
| :------------- | :--------------------------------------------------------------- |
| **Forms**      | Button, Input, Textarea, Select, Checkbox, Radio, Switch, Slider |
| **Display**    | Card, Badge, Avatar, Skeleton, Progress, Separator,**GlowCard**  |
| **Feedback**   | Alert, AlertDialog, Dialog, Sheet, Drawer, Tooltip               |
| **Navigation** | Tabs, Accordion, Breadcrumb, Pagination, NavigationMenu          |
| **Data**       | Table, Calendar, Chart                                           |
| **Overlay**    | Popover, HoverCard, ContextMenu, DropdownMenu, Command           |
| **Layout**     | Sidebar, ScrollArea, Resizable, Collapsible                      |

#### `GlowCard` Component (`components/ui/glow-card.tsx`)

A reusable, SSR-compatible card implementing the "Crystal Prismatic" design pattern:

- **Iridescent Shine Effect** (animated shimmer on hover)
- **Mesh Gradient Background** (blurred, color-tinted orb)
- **Colored Glow Shadow** (semantic `boxShadow`)

```tsx
import { GlowCard } from "@/components/ui/glow-card";

// Usage:
<GlowCard color="violet">{/* Card content */}</GlowCard>;
```

| Color Prop | Maps To   |
| :--------- | :-------- |
| `blue`     | `#3b82f6` |
| `green`    | `#22c55e` |
| `emerald`  | `#10b981` |
| `amber`    | `#f59e0b` |
| `violet`   | `#8b5cf6` |
| `cyan`     | `#06b6d4` |
| `rose`     | `#f43f5e` |
| `indigo`   | `#6366f1` |
| `sky`      | `#0ea5e9` |

#### `CHART_COLORS` Configuration (`lib/chart-colors.ts`)

A centralized color configuration for all chart components, using Tailwind CSS color tokens:

```tsx
import { CHART_COLORS } from "@/lib/chart-colors";

// Usage:
const chartColor = CHART_COLORS.primary; // #8b5cf6
const successColor = CHART_COLORS.success; // #10b981
```

### Dashboard (`components/dashboard/`)

| File                           | Purpose                                |
| :----------------------------- | :------------------------------------- |
| **Layout** (`/layout`)         |                                        |
| `app-sidebar.tsx`              | Main navigation sidebar with user menu |
| `dashboard-header-actions.tsx` | Search & notifications                 |
| `dashboard-background.tsx`     | Gradient background layer              |
| `nav-main.tsx`                 | Primary navigation items               |
| `nav-admin.tsx`                | Admin-only navigation items            |
| `nav-user.tsx`                 | User profile dropdown                  |
| **Charts** (`/charts`)         |                                        |
| `overview-chart.tsx`           | Area chart for revenue visualization   |
| `activity-chart.tsx`           | Bar chart for daily activity           |
| `dynamic-charts.tsx`           | Code-split chart loaders               |
| `analytics-cards.tsx`          | Traffic & Growth cards                 |
| **Stats** (`/stats`)           |                                        |
| `overview-stats.tsx`           | Metric cards with trend indicators     |
| **Tables** (`/tables`)         |                                        |
| `recent-sales.tsx`             | Transaction table with avatars         |
| **Projects** (`/projects`)     |                                        |
| `projects-client.tsx`          | Projects CRUD interface                |
| **Settings** (`/settings`)     |                                        |
| `settings-form.tsx`            | User settings form                     |
| `security-settings.tsx`        | Security tab (MFA + Passkeys wrapper)  |
| `mfa-settings.tsx`             | TOTP MFA enrollment & management       |
| `passkey-settings.tsx`         | WebAuthn passkey registration & mgmt   |

### Marketing (`components/marketing/`)

| File                       | Purpose                       |
| :------------------------- | :---------------------------- |
| `hero.tsx`                 | Landing page hero section     |
| `bento-grid.tsx`           | Feature grid with glass cards |
| `pricing-section.tsx`      | Pricing tiers with toggle     |
| `pricing.tsx`              | Individual pricing card       |
| `features.tsx`             | Feature list section          |
| `testimonials.tsx`         | Customer testimonials         |
| `testimonials-marquee.tsx` | Auto-scrolling testimonials   |
| `comparison.tsx`           | Feature comparison table      |
| `faq.tsx`                  | Accordion FAQ section         |
| `cta.tsx`                  | Call-to-action section        |
| `footer.tsx`               | Site footer                   |
| `system-status.tsx`        | Health dashboard (~15KB)      |
| `clientlogos.tsx`          | Logo marquee                  |
| `problem.tsx`              | Problem statement section     |

### Admin (`components/super-admin/`)

> **Design Standard**: All admin pages must adhere to Glassmorphism 2.0 (Prismatic Base + Iridescent Overlay).

Organized into semantic subdirectories for maintainability:

#### Navigation (`components/dashboard/layout/`)

| File            | Purpose                                             |
| :-------------- | :-------------------------------------------------- |
| `nav-admin.tsx` | Sidebar with 10 modules + active state highlighting |

#### Shared Components (Root)

| File             | Purpose                               |
| :--------------- | :------------------------------------ |
| `page-shell.tsx` | Consistent layout wrapper with motion |
| `stats-card.tsx` | Standardized metric card (Glass 2.0)  |

#### Knowledge Base (`components/super-admin/knowledge-base/`)

| File                         | Purpose                       |
| :--------------------------- | :---------------------------- |
| `knowledge-base-manager.tsx` | RAG knowledge base CRUD       |
| `document-card.tsx`          | Knowledge document card       |
| `document-editor-dialog.tsx` | Markdown editor for documents |
| `category-filter.tsx`        | Category filter buttons       |

#### Conversations (`components/super-admin/conversations/`)

| File                      | Purpose                |
| :------------------------ | :--------------------- |
| `conversations-list.tsx`  | AI conversation list   |
| `conversation-viewer.tsx` | AI conversation detail |

#### Posts (`components/super-admin/posts/`)

| File              | Purpose                                                |
| :---------------- | :----------------------------------------------------- |
| `post-editor.tsx` | Blog editor (RSC data fetching + Client interactivity) |

#### Users (`components/super-admin/users/`)

| File              | Purpose                                        |
| :---------------- | :--------------------------------------------- |
| `users-table.tsx` | User list with filters + impersonation trigger |

#### Impersonation UI (`components/super-admin/`)

| File                       | Purpose                                              |
| :------------------------- | :--------------------------------------------------- |
| `impersonation-banner.tsx` | Fixed amber banner shown during active impersonation |

The impersonation banner uses `z-100`, amber color tokens, and `backdrop-blur-xl`. During impersonation, it pushes the layout down and shows target email + remaining time.

#### Organizations (`components/super-admin/organizations/`)

| File                      | Purpose                       |
| :------------------------ | :---------------------------- |
| `organizations-table.tsx` | Organization list with search |

#### Contacts (`components/super-admin/contacts/`)

| File                 | Purpose                         |
| :------------------- | :------------------------------ |
| `contacts-table.tsx` | Contact submission viewer/table |

### Support (`components/support/`)

| File                       | Purpose                          |
| :------------------------- | :------------------------------- |
| `chat-widget.tsx`          | AI chat floating widget (~24KB)  |
| `chat-home.tsx`            | Chat home with conversation list |
| `chat-messages.tsx`        | Message list with avatars        |
| `chat-input.tsx`           | Message input with send button   |
| `chat-search.tsx`          | Conversation search              |
| `ticket-list.tsx`          | Support ticket list              |
| `ticket-detail.tsx`        | Ticket detail with replies       |
| `ticket-reply-form.tsx`    | Ticket reply input               |
| `create-ticket-dialog.tsx` | New ticket dialog                |
| `voice-player.tsx`         | TTS audio player                 |

### Auth (`components/auth/`)

| File                       | Purpose                                      |
| :------------------------- | :------------------------------------------- |
| `login-form.tsx`           | Split-screen login page (Form + Branding)    |
| `signup-form.tsx`          | Split-screen signup page (Branding + Form)   |
| `auth-branding.tsx`        | Reusable left/right panel with logo & mesh   |
| `social-buttons.tsx`       | Config-driven OAuth buttons (Dynamic Labels) |
| `testimonial-carousel.tsx` | Animated testimonial slider for Auth pages   |
| `password-strength.tsx`    | Visual password strength meter               |
| `mfa-challenge.tsx`        | MFA verification OTP input (login flow)      |

### Data & Configuration (`lib/`)

| File              | Purpose                                       |
| :---------------- | :-------------------------------------------- |
| `config.ts`       | Global app configuration (Branding, Features) |
| `testimonials.ts` | Single source of truth for all testimonials   |

### Organization (`components/organization/`)

| File                       | Purpose                    |
| :------------------------- | :------------------------- |
| `org-switcher.tsx`         | Organization dropdown      |
| `org-settings-tabs.tsx`    | Organization settings form |
| `team-member-list.tsx`     | Team member management     |
| `invite-member-dialog.tsx` | Invite new member dialog   |
| `invite-card.tsx`          | Pending invitation card    |
| `create-org-dialog.tsx`    | Create organization dialog |

### i18n (`components/i18n/`)

| File                  | Purpose                                          |
| :-------------------- | :----------------------------------------------- |
| `locale-switcher.tsx` | Glassmorphism dropdown, cookie-based persistence |

Integrated into `header.tsx` (desktop + mobile). Gated by `config.features.i18n`. Supports EN/ES/FR out of the box.

---

## 6. Route Structure

### Route Groups

```
app/
├── (marketing)/              # Public pages
│   ├── page.tsx              # Landing page
│   ├── pricing/
│   ├── blog/
│   ├── contact/              # Contact form (Zod + server action)
│   ├── terms/
│   ├── privacy/
│   ├── cookies/
│   ├── docs/                 # Documentation (Nextra V4)
│   │   ├── layout.tsx        #   DocsLayout with sidebar, search, TOC
│   │   ├── [[...mdxPath]]/   #   Catch-all route rendering content/*.mdx
│   │   │   └── page.tsx      #   generateStaticParams + dynamic MDX import
│   │   └── api/              #   Scalar API reference
│   └── system-status/
├── (auth)/                   # Authentication
│   ├── login/
│   ├── signup/
│   ├── forgot-password/
│   ├── reset-password/       # Excluded from auth redirect
│   ├── magic-link/
│   └── invite/               # Org invitation acceptance
├── (protected)/              # Authenticated
│   ├── dashboard/
│   │   ├── page.tsx          # Main dashboard
│   │   ├── analytics/
│   │   ├── settings/
│   │   ├── support/
│   │   ├── projects/
│   │   └── developer/        # API keys
│   ├── billing/
│   ├── super-admin/
│   │   ├── users/
│   │   ├── organizations/    # Org management
│   │   ├── contacts/         # Contact submissions
│   │   ├── knowledge-base/
│   │   ├── tickets/          # Support queue
│   │   ├── conversations/    # AI conversation viewer
│   │   ├── system/           # System health
│   │   └── support/
│   └── onboarding/
└── api/                      # API routes
```

### Layout Hierarchy

| Layout                        | Provides                                 |
| :---------------------------- | :--------------------------------------- |
| `app/layout.tsx`              | Fonts, ThemeProvider, MotionProvider     |
| `(marketing)/layout.tsx`      | Header, Footer                           |
| `(marketing)/docs/layout.tsx` | Nextra DocsLayout (sidebar, search, TOC) |
| `(auth)/layout.tsx`           | Centered card layout                     |
| `(protected)/layout.tsx`      | Sidebar, DashboardBackground, Auth check |

---

## 7. Motion Physics

We use **`motion/react`** wrapped in **LazyMotion** for bundle optimization.

> [!CAUTION]
> **CRITICAL WARNING:** Do NOT use `framer-motion` imports. The package is `motion` (v11+), not `framer-motion`.
>
> ```tsx
> // ❌ WRONG: Old import path (adds ~85KB to bundle)
> import { motion } from "framer-motion";
>
> // ✅ CORRECT: New import path with LazyMotion-compatible `m`
> import { m } from "motion/react";
>
> // ❌ WRONG: Using motion.div (incompatible with LazyMotion)
> <motion.div animate={{ opacity: 1 }} />
>
> // ✅ CORRECT: Using m.div (works with LazyMotion)
> <m.div animate={{ opacity: 1 }} />
> ```

### LazyMotion Setup

```tsx
// components/providers/motion-provider.tsx
import { LazyMotion, domAnimation } from "motion/react";

export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}
```

> **Bundle Impact:** LazyMotion with `domAnimation` reduces the library from ~100KB to ~15KB.

### The "FadeInStagger" Pattern

All lists and grids **MUST** use staggered entrance:

```tsx
import { m } from "motion/react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

<m.ul variants={containerVariants} initial="hidden" animate="show">
  <m.li variants={itemVariants}>Item 1</m.li>
  <m.li variants={itemVariants}>Item 2</m.li>
</m.ul>;
```

### Micro-Interactions

| Interaction  | Animation                     |
| :----------- | :---------------------------- |
| Button Click | `scale: 0.98` → `scale: 1`    |
| Card Hover   | `scale: 1.02`, `bg-white/10`  |
| Modal Open   | `spring` with `stiffness: 50` |

---

## 8. Form Patterns

> 💡 **Why This Stack**: React Hook Form handles state without re-rendering the entire form on every keystroke (unlike controlled inputs). Zod provides runtime type validation matching your TypeScript types. The `@hookform/resolvers` bridge connects them. This trio is the industry standard for Next.js forms.

### Standard Stack

| Layer          | Library             | Purpose               |
| :------------- | :------------------ | :-------------------- |
| **Validation** | Zod                 | Schema definition     |
| **State**      | React Hook Form     | Form state management |
| **Bridge**     | @hookform/resolvers | Connects Zod to RHF   |

### Example Implementation

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

type FormData = z.infer<typeof schema>;

function LoginForm() {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField name="email" render={...} />
        <FormField name="password" render={...} />
        <Button type="submit">Login</Button>
      </form>
    </Form>
  );
}
```

---

## 9. Data Architecture & Mock Protocol

### Mock Data Control

- **Control Flag**: `USE_MOCK_DATA` in `lib/mock-data.ts`
- **Usage**:
  ```typescript
  if (USE_MOCK_DATA) return MOCK_METRICS;
  ```
- **Production Rules**:
  - Never use mock data in production builds
  - Always handle "Empty States" gracefully

### Optimistic UI Pattern

For toggles and quick actions:

1. Update local state immediately
2. Send API request in background
3. Revert on failure with `toast.error()`
4. **NO** loading spinners for simple toggles

---

## 10. Bundle Size Optimization

> 💡 **Why This Matters**: A Next.js app can easily ship 500KB+ of JavaScript if you're not careful. Every KB of JS adds ~1ms to TTI on mobile. The optimizations below keep the client bundle under 200KB while retaining all functionality. Each heavy library has a specific loading strategy.

### Heavy Libraries Audit

| Library                 | Status | Optimization                                   |
| :---------------------- | :----- | :--------------------------------------------- |
| `recharts` (~200KB)     | ✅     | Dynamic imports in `charts/dynamic-charts.tsx` |
| `motion/react` (~100KB) | ✅     | LazyMotion + domAnimation (~15KB)              |
| `@react-pdf/renderer`   | ✅     | Server-only (not in client bundle)             |
| `@scalar/api-reference` | ✅     | Dynamic import on API docs page                |
| `lucide-react`          | ✅     | Named imports only                             |

### Tree-Shaking Rules

```tsx
// ❌ Avoid Barrel Files with Wildcards
export * from "./module";

// ✅ Use Named Exports
export { specificFunction } from "./module";
export type { SpecificType } from "./module";
```

---

## 11. Accessibility Standards

> [!IMPORTANT]
> **Non-Negotiable**: All interactive elements must be keyboard-accessible and screen-reader-friendly. Glassmorphism's low-contrast aesthetic makes accessibility MORE important, not less. Always test with `Ctrl+Shift+I > Lighthouse > Accessibility`.

### Minimum Requirements

| Category           | Standard                                |
| :----------------- | :-------------------------------------- |
| **Keyboard Nav**   | All interactive elements focusable      |
| **ARIA Labels**    | All buttons/icons have accessible names |
| **Color Contrast** | WCAG AA minimum (4.5:1 for text)        |
| **Focus Ring**     | Visible focus indicators                |
| **Screen Reader**  | Semantic HTML, role attributes          |

### Icon Accessibility

```tsx
// ✅ Correct - Accessible icon button
<Button size="icon" aria-label="Close dialog">
  <X className="h-4 w-4" />
</Button>

// ❌ Incorrect - No accessible name
<Button size="icon">
  <X className="h-4 w-4" />
</Button>
```

---

## 12. SSR/RSC Patterns

> 💡 **The RSC Decision Rule**: Default to Server Components. Only add `"use client"` when the component needs browser APIs (`useState`, `useEffect`, `onClick`, etc.). Over-clientizing is the #1 performance antipattern in Next.js — it pulls code out of the server bundle and into the client bundle, increasing TTI.

### When to Use `"use client"`

| Use Case                        | RSC or Client? |
| :------------------------------ | :------------- |
| Data fetching only              | RSC            |
| Static rendering                | RSC            |
| Interactive forms               | Client         |
| `useState`, `useEffect`         | Client         |
| `onClick`, `onChange`           | Client         |
| Motion animations (`m.div`)     | Client         |
| Supabase Realtime subscriptions | Client         |

### Component Boundary

```tsx
// Page (RSC) - Server-side data fetching
export default async function DashboardPage() {
  const data = await fetchData();
  return <InteractiveComponent data={data} />;
}

// Component (Client) - Interactive UI
"use client";
export function InteractiveComponent({ data }) {
  const [state, setState] = useState();
  return <m.div animate={{ opacity: 1 }}>{...}</m.div>;
}
```

---

## 13. Configuration

> [!CAUTION]
> **NEVER hardcode app names or branding.** Every string that appears in the UI must come from `lib/config.ts`. This enables white-labeling — buyers change ONE file to rebrand the entire app. Hardcoded strings are a support nightmare.

```typescript
import { config } from "@/lib/config";

// ✅ Correct
<span>{config.app.name}</span>

// ❌ Incorrect
<span>AgentNative</span>
```

**Configurable Areas**:

- `config.app.name` & `description`
- `config.features` (flags for Blog, AI Chat, etc.)
- `config.billing` (Credits, usage limits)
- `PRICING_TIERS` (Free, Starter, Pro)

---

## 14. Implementation Checklist

> 💡 **Use this checklist for every new component.** AI-generated components frequently miss 2-3 of these items. Running through this list before submitting ensures visual and functional consistency.

When creating **NEW** UI components, complete this checklist:

- [ ] **Typography**: Applied `font-heading` to titles?
- [ ] **Motion**: Wrapped in `m.div` with spring transition? (NOT `motion.div`)
- [ ] **Glass**: Used `bg-white/5` + `backdrop-blur-xl` + `border-white/10`?
- [ ] **Colors**: Used semantic tokens (e.g., `text-muted-foreground`)?
- [ ] **JSDoc**: Added standardized header block?
- [ ] **Accessibility**: Added `aria-label` to icon buttons?
- [ ] **Responsive**: Tested on mobile viewport (iPhone 14)?
- [ ] **Dark Mode**: Tested both themes?

---

## 13. Internationalization (i18n)

Full i18n powered by `next-intl` with 3 locales (`en`, `es`, `fr`).

### Translation Usage

```tsx
// ✅ Client Component
import { useTranslations } from "next-intl";
const t = useTranslations("Dashboard");
<h1>{t("title")}</h1>;

// ✅ Server Component
import { getTranslations } from "next-intl/server";
const t = await getTranslations("Dashboard");
```

### Translation File Structure

```
locales/frontend/
├── en.ts      # Source of truth (with section-level comments)
├── es.ts      # Spanish
└── fr.ts      # French

locales/emails/
├── en.ts      # English email copy (with JSDoc comments)
├── es.ts      # Spanish
└── fr.ts      # French
```

> [!CAUTION]
> **Zero Hardcoded Strings.** Every user-facing string in every component and page **MUST** use translation keys, never raw text. This is non-negotiable.

### Mandatory i18n Auto-Sync Policy

When adding **any** new user-facing text (button labels, headings, descriptions, error messages, toast notifications, etc.):

1. **Add** the key + English value to `locales/frontend/en.ts` under the appropriate namespace.
2. **Sync** the same key to `es.ts` and `fr.ts` **in the same commit**. Provide a reasonable Spanish/French translation. If unsure of the exact translation, use a placeholder prefixed with `[TODO]` (e.g., `"[TODO] Descripción del proyecto"`).
3. **Use** the translation key in your component via `useTranslations()` (client) or `getTranslations()` (server).
4. **Never** leave locale files out of sync. All three files must have **100% key parity** at all times.

```tsx
// ❌ WRONG: Hardcoded string
<h1>Welcome to your dashboard</h1>;

// ✅ CORRECT: Translation key
const t = useTranslations("Dashboard");
<h1>{t("welcome")}</h1>;
// Then add to en.ts: welcome: "Welcome to your dashboard"
// Then add to es.ts: welcome: "Bienvenido a tu panel"
// Then add to fr.ts: welcome: "Bienvenue sur votre tableau de bord"
```

> [!IMPORTANT]
> **Email templates** follow the same rule. All email copy lives in `locales/emails/{locale}.ts`. Never hardcode strings in React email templates — use the `content` object from `getEmailContent(locale)`.

### Design Integration

- All component text uses `useTranslations()` with namespace matching the component (e.g., `"Impersonation"`, `"Billing"`, `"Dashboard"`)
- Dynamic values use ICU message syntax: `{t("greeting", { name: user.name })}`
- Dates/numbers use `useFormatter()` for locale-aware formatting
- Locale files use `export default { ... }` — maintain consistent structure across all languages

---

## 14. Analytics Provider UI

The `AnalyticsProvider` component in `lib/analytics/provider.tsx` handles script injection and auto page view tracking.

### Provider Component

```tsx
// app/layout.tsx — automatically included
<AnalyticsProvider />
```

The provider reads `NEXT_PUBLIC_ANALYTICS_PROVIDER` and injects the appropriate script tag or npm component:

| Provider                                                   | Integration Method                              |
| :--------------------------------------------------------- | :---------------------------------------------- |
| DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami | CDN `<Script>` tag                              |
| Vercel                                                     | `@vercel/analytics` `<Analytics />` component   |
| Vemetric                                                   | `@vemetric/next` `<VemetricProvider>` component |

> [!IMPORTANT]
> Vercel Analytics uses an npm component (`<Analytics />`), not a CDN script. It is auto-detected when `NEXT_PUBLIC_ANALYTICS_PROVIDER=vercel`.

---

---

## 15. Code Documentation Standards

> [!IMPORTANT]
> **Uniformity**: Frontend components uses the same documentation standard as the backend. Every major page and component file must have a standard ASCII header.

### File Header Pattern

```tsx
/**
 * =============================================================================
 * COMPONENT NAME
 * =============================================================================
 *
 * Brief description of the component's purpose.
 *
 * ARCHITECTURE:
 * - **State**: Describes complex state usage (useForm, useState).
 * - **Data**: Describes data requirements or inputs.
 * - **Design**: specific standard (Glass 2.0, formatted, etc.).
 *
 * @example
 * <Component prop="value" />
 */
```

### Component JSDoc

```tsx
/**
 * Brief description of the component.
 *
 * @param {Props} props - Component props
 * @returns React component
 */
export function Component({ ... }) { ... }
```

---

## 16. Troubleshooting

### Hydration Mismatch

- **Cause**: Dates or `Math.random()` rendered differently on server/client.
- **Fix**: Use `useEffect` to set values on mount or add `suppressHydrationWarning`.

### Styles Not Applying

- **Cause**: Import path issues.
- **Fix**: Ensure imports come from `@/components/ui` (shadcn) vs generic libraries.

### TypeScript Build Errors

- **Fix**: Run `npm run type-check` strictly. Zero `any` types allowed.

### Motion Bundle Bloat

- **Cause**: Importing from `framer-motion`.
- **Fix**: Use `import { m } from "motion/react"`.

---

---

## 12. Media & Voice Components

### Pulse Interaction Pattern

For voice activity, we use a CSS-based pulse animation rather than a complex waveform to maintain performance.

```tsx
// Pulse Animation
<div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping" />
<div className="relative bg-red-500 rounded-full p-2">
  <MicIcon className="h-4 w-4 text-white" />
</div>
```

### Voice Error Feedback

Voice errors must be communicated via **destructive toasts** with clear instructions.

| Scenerio              | Toast Title                  | Toast Description                     |
| :-------------------- | :--------------------------- | :------------------------------------ |
| **Permission Denied** | "Microphone access denied"   | "Please allow microphone access."     |
| **Not Supported**     | "Browser not supported"      | "Please use Chrome, Edge, or Safari." |
| **HTTPS Required**    | "Secure connection required" | "Voice features require HTTPS."       |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
