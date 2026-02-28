---
description: How to add a new UI component following the design system
---

# Add UI Component Workflow

## 1. Check Existing Components

Before creating, check if similar exists:

- `components/auth/` - Auth UI & logic
- `components/dashboard/` - Dashboard-specific
- `components/global/` - Cross-layout components
- `components/marketing/` - Marketing page components
- `components/providers/` - Global context providers
- `components/super-admin/` - Admin-specific
- `components/support/` - Support ticketing/chat
- `components/ui/` - Base shadcn components

## 2. Create Component File

Location based on usage:

- Reusable primitives → `components/ui/[component].tsx`
- Auth flows → `components/auth/[component].tsx`
- Dashboard features → `components/dashboard/[feature]/[component].tsx`
- Marketing sections → `components/marketing/[section]/[component].tsx`
- Admin panels → `components/super-admin/[module]/[component].tsx`
- Support widgets → `components/support/[component].tsx`

## 3. Component Template

```tsx
/**
 * =============================================================================
 * [COMPONENT NAME]
 * =============================================================================
 *
 * [Brief description of what this component does]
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

/**
 * [Component description]
 *
 * @param props - Component props
 * @returns The rendered component
 */
export function ComponentName({ className, children }: ComponentNameProps) {
  return <div className={cn("base-classes", className)}>{children}</div>;
}
```

## 4. Apply Design System

Reference `.agent/skills/agentnative-frontend/SKILL.md` for:

### Glassmorphism Pattern

```tsx
className =
  "bg-white/40 dark:bg-zinc-900/40 backdrop-blur-xl border border-white/20";
```

### Premium Cards (GlowCard)

For dashboard/affiliate stats or settings cards, use the `GlowCard` component:

```tsx
import { GlowCard } from "@/components/ui/glow-card";

<GlowCard color="violet">
  {/* Card content with iridescent shine + mesh gradient */}
</GlowCard>;
```

Available colors: `blue`, `green`, `emerald`, `amber`, `violet`, `cyan`, `rose`, `indigo`, `sky`.

### Chart Colors

Use centralized chart colors from `lib/chart-colors.ts`:

```tsx
import { CHART_COLORS } from "@/lib/chart-colors";

// CHART_COLORS.primary, CHART_COLORS.success, CHART_COLORS.warning, etc.
```

### Motion (use LazyMotion with `m`)

```tsx
import { m } from "motion/react";

<m.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
>
```

### Semantic Colors

```tsx
// Use CSS variables from design system
className = "text-foreground bg-background border-border";
```

### Keyboard Accessibility

All dialogs and modals support Enter key for primary action:

```tsx
onKeyDown={(e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handlePrimaryAction();
  }
}}
```

Action buttons display `CornerDownLeft` visual indicator:

```tsx
import { CornerDownLeft } from "lucide-react";
<Button>
  {t("save")} <CornerDownLeft className="ml-1 h-3 w-3 opacity-50" />
</Button>;
```

### Loading States

Use spinning emoji instead of traditional spinners:

```tsx
<span className="ml-0.5 animate-spin">⏳</span>
```

## 5. Add to Index (if applicable)

For `components/ui/`, add to `components/ui/index.ts`:

```typescript
export { ComponentName } from "./component-name";
```

## 6. Verify

// turbo

```bash
npx tsc --noEmit
```

// turbo

```bash
npm run lint
```

## Design Checklist

- [ ] Uses `cn()` for class merging
- [ ] Accepts `className` prop for extensibility
- [ ] Follows glassmorphism patterns where appropriate
- [ ] Responsive (mobile-first)
- [ ] Dark mode compatible
- [ ] Has JSDoc documentation
- [ ] All user-facing strings use translation keys (`useTranslations` / `getTranslations`)
- [ ] Enter key support on dialogs/modals (onKeyDown handler)
- [ ] `CornerDownLeft` indicator on action buttons where applicable
- [ ] Loading states use spinning `⏳` emoji
- [ ] Exported from index file

> 📖 **Reference Docs:** [FRONTEND_ARCHITECTURE.md](../../docs/FRONTEND_ARCHITECTURE.md) · [Frontend SKILL.md](../../.agent/skills/agentnative-frontend/SKILL.md) · [i18n SKILL.md](../../.agent/skills/agentnative-i18n/SKILL.md)
