# Frontend Architecture

> **System Status**: Production-Ready
> **Architecture**: React Server Components (RSC) + Client Islands
> **Styling**: Tailwind v4 + Glassmorphism 2.0
> **Design System Reference**: [`.agent/skills/agentnative-frontend/SKILL.md`](../.agent/skills/agentnative-frontend/SKILL.md)

This document serves as the architectural reference for the frontend codebase. It defines the design tokens, component patterns, and performance standards required to maintain a scalable, high-performance application.

> 💡 **Architecture Philosophy**: We use a **"Client Islands"** model. Pages are Server Components by default (zero JS shipped). Interactive sections are isolated `"use client"` components that receive pre-fetched data as props. This means the dashboard page itself ships 0 bytes of JS — only the interactive charts, tables, and forms ship their JavaScript.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Design System: Glassmorphism 2.0](#1-design-system-glassmorphism-20)
3. [Typography System](#2-typography-system)
4. [Color Palette](#3-color-palette)
5. [Component Hierarchy](#4-component-hierarchy)
6. [Route Structure](#5-route-structure)
7. [Animation Engine](#6-animation-engine--performance)
8. [Bundle Optimization](#7-bundle-size-optimization)
9. [Navigation Patterns](#8-navigation-patterns)
10. [Form Patterns](#9-form-patterns)
11. [SSR/RSC Patterns](#10-ssrrsc-patterns)
12. [Internationalization (i18n)](#11-internationalization-i18n)
13. [Voice & Media Architecture](#12-voice--media-architecture)
14. [Troubleshooting](#13-troubleshooting)

---

## Architecture Overview

```mermaid
graph TB
    subgraph "Root Layout"
        RL[app/layout.tsx]
        RL --> TP[ThemeProvider]
        RL --> MP[MotionProvider]
        RL --> CW[ChatWidget]
    end

    subgraph "Route Groups"
        MKT["(marketing)"]
        AUTH["(auth)"]
        PROT["(protected)"]
    end

    subgraph "Protected Layout"
        PROT --> SB[AppSidebar]
        PROT --> DB[DashboardBackground]
    end

    RL --> MKT
    RL --> AUTH
    RL --> PROT
```

---

## 1. Design System: Glassmorphism 2.0

> 💡 **Why Not Flat Design?** Flat design is visually generic and makes premium products feel like free tools. The "Glass 2.0" system creates perceived depth through transparency, blur, and light effects — making the UI feel like a physical object rather than a webpage. This directly impacts conversion (users associate visual quality with product quality).

The "AgentNative" aesthetic relies on a physics-based, layered design language rather than flat colors. This creates depth and hierarchy without visual clutter.

### Core Utility Tokens

| Layer              | Tailwind Classes                                       | Purpose                             |
| :----------------- | :----------------------------------------------------- | :---------------------------------- |
| **Prismatic Base** | `bg-white/50 backdrop-blur-2xl border border-white/10` | Primary container for cards/panels  |
| **Interactive**    | `hover:bg-white/10 transition-all duration-500`        | Hover states for clickable elements |
| **Inner Surface**  | `bg-white/50 backdrop-blur-md border border-white/20`  | Nested elements, icon containers    |
| **Depth**          | `shadow-xl shadow-primary/5`                           | Ambient shadows for elevation       |
| **Avatars**        | `rounded-full`                                         | Standard shape for user/bot avatars |

### The "Crystal Card" Implementation

Every major card component must implement the "Iridescent Shine Overlay":

```tsx
<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/5 hover:bg-white/10 transition-all duration-500">
  {/* Iridescent Shine Overlay */}
  <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />

  {/* Content */}
  <div className="relative z-10">{children}</div>
</div>
```

### Glass Variants

| Variant        | Classes                                         |
| :------------- | :---------------------------------------------- |
| **Card Light** | `bg-white/80 backdrop-blur-xl border-white/50`  |
| **Card Dark**  | `bg-black/20 backdrop-blur-2xl border-white/10` |
| **Panel**      | `bg-white/5 backdrop-blur-3xl border-white/5`   |
| **Floating**   | `bg-white/10 backdrop-blur-xl shadow-2xl`       |

---

## 2. Typography System

We use a **Tri-Font Stack** to separate concerns and create visual hierarchy.

### Font Families

| Scope        | Font Family   | Variable       | Usage                             |
| :----------- | :------------ | :------------- | :-------------------------------- |
| **Headings** | Host Grotesk  | `font-heading` | Page titles, H1-H6, card headers  |
| **Headings** | Host Grotesk  | `font-heading` | Page titles, H1-H6, card headers  |
| **Body**     | DM Sans       | `font-body`    | Paragraphs, descriptions, UI text |
| **Data**     | Fragment Mono | `font-mono`    | IDs, prices, API keys, code       |

### Font Loading (app/layout.tsx)

```tsx
const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const fragmentMono = Fragment_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
  display: "swap",
});
```

### Auto-Enforced Fonts

`app/globals.css` automatically applies `font-body` to:

- `input`, `textarea`, `select`, `button`, `label`

> [!IMPORTANT]
> You do not need to manually add font classes to form elements.

---

## 3. Color Palette

Colors are defined using **OKLCH** color space for perceptual uniformity.

### Semantic Colors

| Token          | Light Mode      | Dark Mode          |
| :------------- | :-------------- | :----------------- |
| `--background` | Cool White/Gray | Deep Navy Midnight |
| `--foreground` | Deep Navy Gray  | Titanium White     |
| `--primary`    | Deep Violet     | Bright Violet      |
| `--muted`      | Soft Gray       | Slate Gray         |
| `--card`       | Pure White      | Midnight Blue      |

### Usage Rules

```tsx
// ✅ Correct - Semantic tokens
<div className="bg-background text-foreground" />
<button className="bg-primary text-primary-foreground" />

// ❌ Incorrect - Raw colors
<div className="bg-white text-black" />
<button className="bg-violet-600 text-white" />
```

---

## 4. Component Hierarchy

### Directory Structure

```
components/
├── ui/                   # 54 shadcn/ui primitives + custom components
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   ├── glow-card.tsx       # Crystal Prismatic card with iridescent effects
│   └── ...
├── dashboard/            # Dashboard components
│   ├── layout/           # Sidebar, Nav, Header
│   ├── charts/           # Visualizations & Dynamic Loaders
│   ├── stats/            # Metric Cards
│   ├── tables/           # Data Tables
│   ├── projects/         # Project Management
│   └── settings/         # User Settings
├── marketing/            # 18 landing page components
│   ├── hero.tsx
│   ├── bento-grid.tsx
│   ├── pricing-section.tsx
│   ├── system-status.tsx
│   ├── contact-form.tsx
│   └── testimonials-marquee.tsx
├── admin/                # Admin components
│   ├── knowledge-base/   # KB management
│   ├── conversations/    # AI conversation viewer
│   ├── posts/            # Blog CMS
│   ├── users/            # User management
│   ├── organizations/    # Organization management (table + detail sheet)
│   ├── contacts/         # Contact submissions viewer
│   ├── nav-admin.tsx     # Admin navigation (12 modules)
│   └── post-editor.tsx   # Blog post editor (RSC)


├── support/              # 10 support components
│   ├── chat-widget.tsx   # AI chat widget (~24KB)
│   ├── chat-home.tsx
│   ├── ticket-list.tsx
│   └── voice-player.tsx
├── auth/                 # Auth components
│   ├── login-form.tsx      # Split-screen login
│   ├── signup-form.tsx     # Split-screen signup
│   ├── social-buttons.tsx  # Dynamic OAuth buttons
│   └── ...
├── organization/         # 6 org management
│   ├── org-switcher.tsx
│   ├── team-member-list.tsx
│   └── invite-member-dialog.tsx
├── global/               # 2 global components
│   ├── header.tsx
│   └── footer.tsx
├── i18n/                 # Internationalization
│   └── locale-switcher.tsx  # Language dropdown (cookie-based)
└── providers/            # 1 provider
    └── motion-provider.tsx
```

### Component Categories

| Category       | Location                  | RSC/Client | Purpose                         |
| :------------- | :------------------------ | :--------- | :------------------------------ |
| **Primitives** | `components/ui/`          | Client     | Low-level atoms (Button, Input) |
| **Dashboard**  | `components/dashboard/`   | Mixed      | Data-heavy dashboard islands    |
| **Marketing**  | `components/marketing/`   | Client     | High-impact landing sections    |
| **Admin**      | `components/super-admin/` | Client     | RBAC-protected admin UI         |
| **Support**    | `components/support/`     | Client     | AI chat, tickets, voice         |
| **Auth**       | `components/auth/`        | Client     | Login/signup forms              |
| **i18n**       | `components/i18n/`        | Client     | Locale switcher dropdown        |

---

## 5. Full Component Inventory

### Admin (`components/super-admin/`)

> **UI Standard**: All admin pages must adhere to Glassmorphism 2.0 (Prismatic Base + Iridescent Overlay).

Organized into semantic subdirectories:

#### Navigation

| File            | Purpose                                             |
| :-------------- | :-------------------------------------------------- |
| `nav-admin.tsx` | Sidebar with 10 modules + active state highlighting |

#### Posts (`components/super-admin/posts/`)

| File              | Purpose                                                |
| :---------------- | :----------------------------------------------------- |
| `post-editor.tsx` | Blog editor (RSC data fetching + Client interactivity) |

#### Shared Components (Root)

| File             | Purpose                   |
| :--------------- | :------------------------ |
| `page-shell.tsx` | Consistent layout wrapper |
| `stats-card.tsx` | Glassmorphism metric card |

---

## 6. Route Structure

### Route Groups

```
app/
├── (marketing)/          # Public pages (landing, pricing, blog, contact)
│   ├── page.tsx          # Landing page
│   ├── pricing/
│   ├── blog/
│   ├── contact/          # Contact form (Zod + server action)
│   ├── docs/             # API docs (Scalar)
│   ├── terms/
│   ├── privacy/
│   └── system-status/
├── (auth)/               # Authentication pages
│   ├── login/
│   ├── signup/
│   ├── forgot-password/
│   └── magic-link/
├── (protected)/          # Authenticated pages
│   ├── dashboard/        # Main dashboard
│   ├── billing/          # Subscription management
│   ├── admin/            # Admin-only pages
│   │   ├── users/
│   │   ├── organizations/ # Org management (list, search, delete)
│   │   ├── contacts/      # Contact submissions
│   │   ├── knowledge-base/
│   │   └── support/
│   └── onboarding/       # First-time user flow
└── api/                  # API routes & webhooks
```

### Layout Hierarchy

```mermaid
graph TD
    ROOT[app/layout.tsx] --> MKT["(marketing)/layout.tsx"]
    ROOT --> AUTH["(auth)/layout.tsx"]
    ROOT --> PROT["(protected)/layout.tsx"]

    MKT --> HEADER[Header]
    MKT --> FOOTER[Footer]

    PROT --> SIDEBAR[AppSidebar]
    PROT --> DASH[Dashboard Pages]
```

---

## 6. Animation Engine & Performance

> 💡 **Performance Budget**: Motion animations must never cause layout shifts or jank. We enforce `LazyMotion` with `domAnimation` (not `domMax`) to keep the animation runtime under 15KB. All animations use `transform` and `opacity` only — these are GPU-accelerated and don’t trigger layout recalculation.

We use **`motion/react`** (formerly `framer-motion`) wrapped in **LazyMotion** for bundle optimization.

### LazyMotion Setup

```tsx
// components/providers/motion-provider.tsx
import { LazyMotion, domAnimation } from "motion/react";

export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}
```

> [!WARNING]
> **NEVER** import from `framer-motion`. Always use `motion/react`.

### Import Standards

```tsx
// ❌ Incorrect - Adds ~100KB
import { motion } from "framer-motion";
<motion.div />;

// ✅ Correct - Adds ~15KB via LazyMotion
import { m } from "motion/react";
<m.div />;
```

### The "FadeInStagger" Pattern

All lists and grids must use staggered entrance animations:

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

| Interaction   | Animation                            |
| :------------ | :----------------------------------- |
| Button Click  | `scale: 0.98` → `scale: 1`           |
| Card Hover    | `scale: 1.02`, `shadow` increase     |
| Page Entrance | `fadeIn` with `staggerChildren: 0.1` |
| Modal Open    | `spring` with `stiffness: 50`        |

---

## 7. Bundle Size Optimization

### Heavy Libraries Audit

| Library                 | Size     | Strategy                                       |
| :---------------------- | :------- | :--------------------------------------------- |
| `recharts`              | ~200KB   | Dynamic imports in `charts/dynamic-charts.tsx` |
| `motion/react`          | ~100KB   | LazyMotion + `domAnimation` (~15KB)            |
| `@react-pdf/renderer`   | Heavy    | Server-only (not in client bundle)             |
| `@scalar/api-reference` | ~150KB   | Dynamic import on API docs page                |
| `lucide-react`          | Variable | Named imports only                             |

### Dynamic Chart Imports

```tsx
// components/dashboard/charts/dynamic-charts.tsx
import dynamic from "next/dynamic";

export const DynamicOverviewChart = dynamic(
  () => import("./overview-chart").then((mod) => mod.OverviewChart),
  { loading: () => <ChartSkeleton />, ssr: true },
);
```

### Tree-Shaking Rules

```tsx
// ❌ Incorrect - Barrel exports break tree-shaking
export * from "./module";

// ✅ Correct - Named exports enable tree-shaking
export { specificFunction, AnotherFunction } from "./module";
export type { SpecificType } from "./module";
```

---

## 8. Navigation Patterns

### Hard vs Soft Navigation

> 💡 **Why This Matters**: Next.js caches Server Component output during soft navigation (`router.push()`). This means if a user completes onboarding (which changes their profile), then navigates to `/dashboard` via `router.push()`, the sidebar may not render because the layout is still using the cached (pre-onboarding) server output. Hard navigation (`window.location.href`) forces a full server re-render.

Next.js uses **soft navigation** by default (`router.push()`), which preserves cached Server Components.

| Scenario                    | Use                    |
| :-------------------------- | :--------------------- |
| Within same layout          | `router.push()` (soft) |
| Crossing layout boundaries  | `window.location.href` |
| After onboarding completion | `window.location.href` |
| After login/logout          | `window.location.href` |

### Example: Onboarding Flow

```tsx
// ❌ Soft navigation - sidebar may not render
router.replace("/dashboard");

// ✅ Hard navigation - forces full layout refresh
window.location.href = "/dashboard";
```

> [!IMPORTANT]
> The onboarding flow uses hard navigation to ensure the dashboard layout (with sidebar) renders correctly after completion.

---

## 9. Form Patterns

### Standard Form Stack

| Layer          | Library             | Purpose               |
| :------------- | :------------------ | :-------------------- |
| **Validation** | Zod                 | Schema definition     |
| **State**      | React Hook Form     | Form state management |
| **Bridge**     | @hookform/resolvers | Connects Zod to RHF   |

### Example Form Implementation

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormData = z.infer<typeof schema>;

function LoginForm() {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    // Server action call
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>{/* Form fields */}</form>
    </Form>
  );
}
```

---

## 10. SSR/RSC Patterns

> [!IMPORTANT]
> **Default to RSC.** The most common mistake is adding `"use client"` to every component. Only components that use React hooks (`useState`, `useEffect`), event handlers (`onClick`), or browser APIs need the client directive. Data fetching, static rendering, and layout components should ALWAYS be Server Components.

### When to Use `"use client"`

| Use Case                        | RSC or Client? |
| :------------------------------ | :------------- |
| Data fetching only              | RSC            |
| Static rendering                | RSC            |
| Interactive forms               | Client         |
| `useState`, `useEffect`         | Client         |
| `onClick`, `onChange`           | Client         |
| Motion animations               | Client         |
| Supabase Realtime subscriptions | Client         |

### Component Boundary Example

```tsx
// app/(protected)/dashboard/page.tsx (RSC)
import { OverviewStats } from "@/components/dashboard/overview-stats";

export default async function DashboardPage() {
  const data = await fetchDashboardData(); // Server-side fetch

  return (
    <div>
      <OverviewStats data={data} /> {/* Client component receives data */}
    </div>
  );
}

// components/dashboard/overview-stats.tsx (Client)
("use client");

export function OverviewStats({ data }) {
  return <m.div animate={{ opacity: 1 }}>{/* Interactive UI */}</m.div>;
}
```

---

## 11. Auth & Marketing Patterns

### Split-Screen Auth Layout

All authentication pages (`/login`, `/signup`) use a standardized **Split-Screen** layout:

- **Desktop**: 50/50 split. Left side handles Branding/Testimonials (with animated mesh gradients), Right side handles the Form.
- **Mobile**: Stacked layout. Branding header followed by the form.

### Unified Auth Branding

The `AuthBranding` component (`components/auth/auth-branding.tsx`) creates a consistent visual identity across all auth pages:

- **Logo Integration**: Uses `logo-white.png` for consistent brand presence.
- **Dynamic Content**: Accepts `title`, `highlight`, and `description` props for context-aware messaging.
- **Visuals**: Implements the "Glassmorphism 2.0" mesh gradient background.

### Centralized Social Proof

Testimonials are decoupled from UI components to ensure consistency across Marketing and Auth pages.

- **Source of Truth**: `lib/testimonials.ts`
- **Consumers**: `TestimonialCarousel` (Auth), `TestimonialsMarquee` (Landing Page)

### Dynamic Social Authentication

OAuth providers are configured in `components/auth/social-buttons.tsx` and dynamically rendered with:

- **SVG Icons**: Brand-compliant vectors.
- **Dynamic Labels**: Context-aware text ("Sign in with..." vs "Sign up with...").
- **Loading States**: Per-provider loading indicators.

---

## 11. Internationalization (i18n)

Full i18n support using `next-intl` with 3 languages out of the box, gated by `config.features.i18n`.

### Locale Switcher

`components/i18n/locale-switcher.tsx` — a Glassmorphism 2.0 dropdown integrated into the header (desktop + mobile):

- Cookie-based persistence via `NEXT_LOCALE`
- Conditionally rendered when `config.features.i18n` is `true`
- Supports English, Spanish, French (extensible via `add-locale` workflow)

### Translation Architecture

```
languages/
├── en.ts            # English (default, with section-level comments)
├── es.ts            # Spanish
└── fr.ts            # French
```

**Namespaces:** `Common`, `Nav`, `Auth`, `Metadata`, `Hero`, `Pricing`, `BentoItems`, `Comparison`, `Roi`

### Localized Pages

| Area          | Coverage                                           |
| :------------ | :------------------------------------------------- |
| **Marketing** | Hero, Pricing, Bento, Comparison, ROI sections     |
| **Auth**      | Login, Signup, Forgot Password, Reset Password     |
| **Header**    | Nav items, buttons, mobile menu                    |
| **Emails**    | All 6 templates via `getEmailContent(locale)` JSON |

### Adding a New Language

Follow `.agent/workflows/add-locale.md` — 6-step guide: config → UI catalog → email catalog → verify routing → build → smoke test.

---

## 12. Voice & Media Architecture

> 💡 **Why Web Audio API?** The HTML5 `<audio>` element has inconsistent behavior across browsers, especially on iOS Safari where autoplay is blocked and `Blob` URL decoding fails silently. The Web Audio API gives us direct buffer control, bypassing all browser-specific quirks. The tradeoff is slightly more code, but 100% reliability.

### Web Audio API Strategy

For reliable cross-browser audio playback (especially on iOS Safari and Chrome), we use the **Web Audio API** instead of the HTML5 `<audio>` element.

**Why Web Audio API?**

1.  **Reliability**: Bypasses strict autoplay policies and decoding issues with `Blob` URLs.
2.  **Precision**: Allows exact timing control for "start-to-speech" latency tracking.
3.  **Decoding**: Handles raw binary data from ElevenLabs directly without questionable base64 conversions.

### Implementation Pattern

```typescript
// Pattern: Fetch -> ArrayBuffer -> Decode -> Play
const response = await fetch("/api/support/voice", { ... });
const arrayBuffer = await response.arrayBuffer();

// Cross-browser context creation
const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
const audioContext = new AudioContextClass();

// Decode raw binary data
const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

// Connect and play
const source = audioContext.createBufferSource();
source.buffer = audioBuffer;
source.connect(audioContext.destination);
source.start(0);
```

### Microphone Error Handling

We use specific error handling for `navigator.mediaDevices.getUserMedia` to guide users:

| Error Name          | User Feedback                                   |
| :------------------ | :---------------------------------------------- |
| `NotAllowedError`   | "Microphone access denied. Please allow perms." |
| `NotFoundError`     | "No microphone found."                          |
| `NotSupportedError` | "Voice recording requires HTTPS."               |
| `SecurityError`     | "Security error accessing microphone."          |

---

## 13. Troubleshooting

### Hydration Mismatch

**Cause**: Server/client rendering difference (dates, `Math.random()`).

**Solution**: Use `useEffect` or `suppressHydrationWarning`.

### Styles Not Applying

**Cause**: Import path issues.

**Solution**: Import from `@/components/ui/` (shadcn), not raw libraries.

### Motion Bundle Bloat

**Cause**: Importing `framer-motion` instead of `motion/react`.

**Solution**: Use `import { m } from "motion/react"`.

### Dark Mode Visibility

**Cause**: Hardcoded colors.

**Solution**: Use semantic tokens (`text-foreground`, `bg-background`).

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
