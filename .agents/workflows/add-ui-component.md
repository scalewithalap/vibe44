---
name: add-ui-component
description: Use when building or modifying reusable UI components, dashboard widgets, marketing sections, forms, charts, or accessible controls.
argument-hint: "[component-name]"
---

# Add UI Component

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

> ðŸ“– **Reference:** `.agents/skills/frontend/SKILL.md` (design system) Â· `.agents/skills/i18n/SKILL.md` (translation keys)

## 1. Check Existing Components

| Directory                 | Purpose                  |
| :------------------------ | :----------------------- |
| `components/auth/`        | Auth UI & logic          |
| `components/dashboard/`   | Dashboard-specific       |
| `components/global/`      | Cross-layout components  |
| `components/marketing/`   | Marketing pages          |
| `components/providers/`   | Global context providers |
| `components/super-admin/` | Admin-specific           |
| `components/support/`     | Support ticketing/chat   |
| `components/ui/`          | Base shadcn primitives   |

## 2. Create Component File

| Usage           | Location                                          |
| :-------------- | :------------------------------------------------ |
| Reusable UI     | `components/ui/[component].tsx`                   |
| Auth flows      | `components/auth/[component].tsx`                 |
| Dashboard       | `components/dashboard/[feature]/[component].tsx`  |
| Marketing       | `components/marketing/[section]/[component].tsx`  |
| Admin panels    | `components/super-admin/[module]/[component].tsx` |
| Support widgets | `components/support/[component].tsx`              |

## 3. Component Template

```tsx
/**
 * =============================================================================
 * [COMPONENT NAME]
 * =============================================================================
 *
 * DESIGN: Glassmorphism 2.0 â€” [brief visual description]
 *
 * @example
 * <ComponentName prop="value" />
 */

"use client";

import { cn } from "@/lib/utils";

interface ComponentNameProps {
  className?: string;
  children?: React.ReactNode;
}

export function ComponentName({ className, children }: ComponentNameProps) {
  return <div className={cn("base-classes", className)}>{children}</div>;
}
```

## 4. Apply Design System

### Glass Surface

```tsx
className =
  "bg-white/40 dark:bg-zinc-900/40 backdrop-blur-xl border border-white/20";
```

### GlowCard (Premium Cards)

```tsx
import { GlowCard } from "@/components/ui/glow-card";
<GlowCard color="violet">{/* content */}</GlowCard>;
// Colors: blue, green, emerald, amber, violet, cyan, rose, indigo, sky
```

### Motion

```tsx
import { m } from "motion/react"; // NOT framer-motion

<m.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
>
```

### Semantic Colors

```tsx
className = "text-foreground bg-background border-border";
```

### Keyboard Accessibility

```tsx
onKeyDown={(e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handlePrimaryAction();
  }
}}
```

### Touch Targets

Interactive controls expose at least a 44px hit target. Shared `Button` variants use `min-h-11`, and icon-only buttons use `size-11`. Keep visual density with padding, gap, and text-size adjustments instead of shrinking the target.

Action buttons display `CornerDownLeft` indicator:

```tsx
import { CornerDownLeft } from "lucide-react";
<Button>
  {t("save")} <CornerDownLeft className="ml-1 h-3 w-3 opacity-50" />
</Button>;
```

### Loading States

```tsx
<span className="ml-0.5 animate-spin">â³</span>
```

### Mobile & Responsiveness (320px Safe)

1. **No Fixed Widths:** Never use strict hardcoded bounds like `w-[450px]`. Always use bounded variables: `w-full max-w-md` or `max-w-[calc(100vw-2rem)]`.
2. **Prevent iOS Form Zoom:** Form inputs MUST use `text-base` for mobile to prevent auto-zooming. Example: `text-base md:text-sm`.
3. **Graceful Stacking:** Strict grids must collapse on small screens. Example: Instead of `grid-cols-2`, use `flex-col sm:grid-cols-2` or `grid-cols-1 sm:grid-cols-2`.
4. **Data Overflows:** Wrap wide datasets, Tables, and Charts inside `overflow-x-auto`.
5. **Container Padding Standard:** Marketing/landing page sections use `container mx-auto px-4 md:px-8 max-w-7xl` on the inner `<div>`, NOT on the `<section>`.
6. **Mobile Content Centering:** Split-layout text sections default to `text-center items-center` on mobile, switching to `lg:text-left lg:items-start` on desktop.

### Chart Colors

```tsx
import { CHART_COLORS } from "@/lib/chart-colors";
```

### Recharts Stability

Every `ResponsiveContainer` sets `minWidth={0}` and `minHeight={0}` and remains behind a mounted guard to avoid SSR/client dimension mismatches. Shared chart wrappers and dashboard chart components must stay aligned with this invariant.

```tsx
<ResponsiveContainer width="100%" height={320} minWidth={0} minHeight={0}>
  <AreaChart data={data}>{/* ... */}</AreaChart>
</ResponsiveContainer>
```

## 5. Export from Index (if `components/ui/`)

```typescript
export { ComponentName } from "./component-name";
```

## 6. Verify

// turbo

```bash
npm run type-check
```

// turbo

```bash
npm run lint
```

## Checklist

- [ ] Uses `cn()` for class merging
- [ ] Accepts `className` prop for extensibility
- [ ] Follows Glassmorphism 2.0 patterns
- [ ] Container Padding: Uses `container mx-auto px-4 md:px-8 max-w-7xl` on inner `<div>` (NOT on `<section>`)
- [ ] Mobile Content Alignment: Split-layout sections center text on mobile (`text-center lg:text-left`)
- [ ] Mobile-First Bounds: No strict `w-[Xpx]`, utilizes `w-full max-w-[X]`
- [ ] Input Ergonomics: Uses `text-base` on mobile to prevent iOS Zoom
- [ ] Grid Stacking: Grids default to `grid-cols-1` or `flex-col` natively
- [ ] Dark Mode Audit: Scanned for hardcoded light-mode classes (`bg-white`, `bg-slate-50`, `border-slate-200`, `bg-white/50`) â€” each has a corresponding `dark:` override (`dark:bg-slate-950`, `dark:border-white/5`, `dark:bg-white/5`)
- [ ] Interactive controls meet the 44px minimum target (`min-h-11`; icon-only `size-11`)
- [ ] Recharts `ResponsiveContainer` uses `minWidth={0}`, `minHeight={0}`, and a mounted guard
- [ ] Fixed-aspect `next/image` assets include `style={{ width: "auto", height: "auto" }}`
- [ ] Heavy below-the-fold components use `next/dynamic` or provider-level lazy loading
- [ ] Independent client reads use `Promise.all()` and commit one derived state update when they represent one UI context
- [ ] Dark Mode Assets: Non-logo images/illustrations have dark variants or CSS `filter`/`invert`
- [ ] Sidebar-Aware: If component enters `AppSidebar`, supports `group-data-[collapsible=icon]:hidden` for compact rendering
- [ ] JSDoc with `DESIGN:` line
- [ ] ALL user-facing strings use translation keys
- [ ] Enter key support on dialogs/modals
- [ ] `CornerDownLeft` indicator on action buttons
- [ ] Loading states use spinning `â³` emoji
- [ ] Overlay Scrollability: Mobile overlays (hamburger menu, modals) use `max-h-[calc(100vh-*)]` + `overflow-y-auto` to prevent viewport cutoff
- [ ] Footer Brand Centering: Brand columns in footer center on mobile (`items-center text-center lg:items-start lg:text-left`)
- [ ] Newsletter / Marketing Form i18n: Placeholders and submit buttons use translation keys, not hardcoded strings
- [ ] Exported from index file
