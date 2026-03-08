# 🎨 Frontend

> Design system, component architecture, motion physics, SSR/RSC patterns, forms, and accessibility.

## ✨ Design System: Glassmorphism 2.0

### Surface System

Every elevated surface uses the Crystal Card — translucent glass with iridescent overlay:

```tsx
<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/5 hover:bg-white/10 transition-all duration-500">
  <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />
  <div className="relative z-10">{children}</div>
</div>
```

### Glass Tokens

| Layer         | Class                                                                     | Use Case           |
| :------------ | :------------------------------------------------------------------------ | :----------------- |
| Crystal Card  | `bg-white/5 backdrop-blur-2xl border-white/10`                            | Primary containers |
| Crystal Hover | `hover:bg-white/10 transition-all duration-500`                           | Interactive cards  |
| Depth Layer   | `bg-white/[0.02] backdrop-blur-xl border-white/[0.06]`                    | Nested panels      |
| Elevated      | `bg-white/10 backdrop-blur-3xl border-white/15`                           | Modals, dropdowns  |
| Iridescent    | `bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20` | Light refraction   |

### GlowCard

Animated gradient glow on hover:

```tsx
import { GlowCard } from "@/components/ui/glow-card";

<GlowCard>
  <h3 className="font-heading font-bold">Feature</h3>
  <p className="font-body text-muted-foreground">Description</p>
</GlowCard>;
```

---

## 🔤 Typography

### Tri-Font System

| Font          | CSS Variable     | Class          | Usage                |
| :------------ | :--------------- | :------------- | :------------------- |
| Host Grotesk  | `--font-heading` | `font-heading` | Headlines, CTAs, nav |
| DM Sans       | `--font-body`    | `font-body`    | Body, descriptions   |
| Fragment Mono | `--font-mono`    | `font-mono`    | Code, data, metrics  |

### Scale

| Element | Classes                                                          |
| :------ | :--------------------------------------------------------------- |
| h1      | `font-heading text-4xl md:text-5xl font-bold tracking-tight`     |
| h2      | `font-heading text-2xl md:text-3xl font-semibold tracking-tight` |
| h3      | `font-heading text-lg font-semibold`                             |
| Body    | `font-body text-base leading-relaxed`                            |
| Caption | `font-body text-sm text-muted-foreground`                        |
| Metric  | `font-mono text-xs uppercase tracking-wider`                     |

---

## 🎨 Color Palette

### OKLCH Tokens

Defined in `app/globals.css` with `:root` (light) and `.dark` variants.

- ✅ Use: `text-foreground`, `bg-background`, `text-muted-foreground`, `bg-primary`
- ❌ Never: `text-white`, `bg-black`, `text-gray-500` (breaks dark mode)

| Token           | Light                            | Dark                                  |
| :-------------- | :------------------------------- | :------------------------------------ |
| `--background`  | Near-white                       | Deep blue-black                       |
| `--foreground`  | Near-black                       | Near-white                            |
| `--primary`     | Purple (`oklch(46.5% 0.24 302)`) | Bright purple (`oklch(56% 0.29 301)`) |
| `--muted`       | Light gray                       | Dark gray                             |
| `--destructive` | Red                              | Red (dark-adjusted)                   |

Dark mode via `next-themes` + `ThemeProvider`.

### Dark Mode Enforcement Policy

Every component that uses hardcoded light-mode Tailwind classes **must** include a corresponding `dark:` override. This is a non-negotiable standard enforced through deep audits.

| Light-Mode Class    | Required Dark Override   | Context                    |
| :------------------ | :----------------------- | :------------------------- |
| `bg-white`          | `dark:bg-slate-950`      | Card backgrounds, surfaces |
| `bg-slate-50`       | `dark:bg-slate-950`      | Muted/alternating surfaces |
| `bg-white/50`       | `dark:bg-white/5`        | Glass translucent layers   |
| `border-slate-200`  | `dark:border-white/5`    | Container borders          |
| `border-white`      | `dark:border-slate-800`  | Decorative borders         |
| `bg-emerald-50`     | `dark:bg-emerald-950/30` | Accent-colored surfaces    |
| `hover:bg-white/40` | `dark:hover:bg-white/5`  | Interactive row/card hover |
| `bg-slate-100/80`   | `dark:bg-slate-800/80`   | Badge/pill backgrounds     |

> **Rule:** If a Tailwind class contains a color or opacity value tied to a light background, it needs a `dark:` sibling. No exceptions.

### Theme Toggle & Locale Switcher Integration

The `<ThemeToggle />` and `<LocaleSwitcher />` components are globally distributed in the application:

- **Marketing Header:** Theme toggle in the main navigation bar.
- **Dashboard Sidebars:** Both controls live inside `SidebarHeader` in the shared `AppSidebar` component, which automatically propagates to Admin and Super-Admin panels.
- **Collapsible Behavior:** The `<LocaleSwitcher />` uses `group-data-[collapsible=icon]:hidden` on its text label so only the globe icon remains when the sidebar is minimized.

The `<ThemeToggle />` features premium micro-interactions:

| Property    | Value                                         |
| :---------- | :-------------------------------------------- |
| Rotation    | Spring: `stiffness: 300, damping: 20`         |
| Hover Scale | `1.1`                                         |
| Tap Scale   | `0.9`                                         |
| Sun Glow    | `drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]`  |
| Moon Glow   | `drop-shadow-[0_0_8px_rgba(129,140,248,0.5)]` |

---

## 🧩 Component Inventory

57 shadcn/ui components — you own the code in `components/ui/`:

| Category   | Components                                                                                                                                        |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| Layout     | `card`, `separator`, `scroll-area`, `sheet`, `sidebar`, `tabs`, `accordion`, `collapsible`                                                        |
| Forms      | `button`, `input`, `floating-label-input`, `textarea`, `checkbox`, `radio-group`, `select`, `switch`, `slider`, `calendar`, `date-picker`, `form` |
| Feedback   | `alert`, `alert-dialog`, `badge`, `progress`, `skeleton`, `sonner`, `tooltip`                                                                     |
| Navigation | `breadcrumb`, `dropdown-menu`, `menubar`, `navigation-menu`, `pagination`, `command`                                                              |
| Data       | `table`, `chart` (Recharts), `avatar`, `aspect-ratio`                                                                                             |
| Overlay    | `dialog`, `popover`, `hover-card`, `context-menu`                                                                                                 |
| Custom     | `glow-card`, `floating-label-input`, `spinner`                                                                                                    |

### Rules

| Rule      | Detail                                                     |
| :-------- | :--------------------------------------------------------- |
| Forms     | `FloatingLabelInput` (not separate Input + Label)          |
| Loading   | Spinning `⏳` (`<span className="animate-spin">⏳</span>`) |
| Dialogs   | Enter key via `onKeyDown`                                  |
| Actions   | `CornerDownLeft` icon indicator                            |
| Icon-only | Must have `aria-label`                                     |
| Classes   | Always use `cn()` from `@/lib/utils`                       |

---

## 🎬 Motion & Animation

### Library

`motion/react` (NOT `framer-motion`) with `LazyMotion` (~15KB vs ~100KB):

```tsx
// ✅ Correct
import { m } from "motion/react";
<m.div animate={{ opacity: 1 }} />;

// ❌ Wrong — bloats bundle
import { motion } from "framer-motion";
```

### Staggered Fade-In

```tsx
const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 30 },
  },
};

<m.div variants={containerVariants} initial="hidden" animate="show">
  {items.map((item) => (
    <m.div key={item.id} variants={itemVariants}>
      {item.content}
    </m.div>
  ))}
</m.div>;
```

### Physics

| Type         | Config                                            |
| :----------- | :------------------------------------------------ |
| Enter        | `{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }`      |
| Spring       | `{ type: "spring", stiffness: 300, damping: 30 }` |
| Stagger      | `{ staggerChildren: 0.1 }`                        |
| Hover        | `{ scale: 1.02, transition: { duration: 0.2 } }`  |
| Toggle Hover | `{ scale: 1.1 }` with contextual glow shadow      |
| Toggle Tap   | `{ scale: 0.9 }` with snap-back spring            |

---

## ⚡ SSR / RSC Patterns

### Server Components (Default)

```tsx
// app/(protected)/dashboard/page.tsx — Server Component
export default async function DashboardPage() {
  const data = await getDashboardData();
  return <DashboardClient data={data} />;
}
```

### Client Components (Opt-In)

Only `"use client"` when needed: `useState`, `useEffect`, event handlers, browser APIs, animation.

### Client Island Pattern

```tsx
// Server (zero JS shipped)
export default async function Page() {
  const data = await getData();
  return <InteractiveWidget data={data} />;
}

// Client (minimal JS)
("use client");
export function InteractiveWidget({ data }: Props) {
  const [state, setState] = useState(data);
  return <m.div>{/* Interactive UI */}</m.div>;
}
```

---

## 📝 Form Patterns

### Zod + React Hook Form

```tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";

const schema = z.object({
  name: z.string().min(1, "Required").max(100),
  email: z.string().email("Invalid email"),
});

export function MyForm() {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "" },
  });

  async function onSubmit(data: z.infer<typeof schema>) {
    const result = await serverAction(data);
    if (!result.success) toast.error(result.error);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FloatingLabelInput label="Name" {...form.register("name")} />
        <FloatingLabelInput label="Email" {...form.register("email")} />
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? (
            <span className="animate-spin">⏳</span>
          ) : (
            "Submit"
          )}
        </Button>
      </form>
    </Form>
  );
}
```

---

## 📦 Bundle Optimization

| Strategy             | Implementation                                    |
| :------------------- | :------------------------------------------------ |
| LazyMotion           | `domAnimation` loaded on demand                   |
| Named imports        | `import { Button } from "@/components/ui/button"` |
| No barrel re-exports | Import from specific component files              |
| Dynamic imports      | `next/dynamic` for heavy below-fold components    |
| Tree-shaking         | `import { Search } from "lucide-react"` (not `*`) |
| Image optimization   | `next/image` with explicit dimensions             |
| Font optimization    | `next/font/google` with `display: "swap"`         |

---

## ♿ Accessibility

| Standard         | Implementation                                 |
| :--------------- | :--------------------------------------------- |
| WCAG AA          | Minimum contrast, keyboard nav                 |
| Enter key        | All dialogs + action buttons respond           |
| aria-label       | Required on icon-only buttons                  |
| Focus management | `autoFocus` on primary modal actions           |
| Screen reader    | Semantic HTML (`<main>`, `<nav>`, `<section>`) |
| Color contrast   | OKLCH tokens designed for AA in both modes     |
| CornerDownLeft   | Visual keyboard shortcut cue                   |

---

## 📱 Mobile Responsiveness & Touch Architecture

### Touch Targets & Ergonomics

- **Minimum Dimensions**: All interactive elements MUST have a minimum height and width of `44px` (`min-h-[44px] min-w-[44px]`).
- **Input Padding**: Forms use enlarged padding (`p-4` to `p-6`) for easier tapping.
- **Floating Labels**: The `FloatingLabelInput` ensures readable tap targets without sacrificing vertical space.

### Spacing & Layout Scaling

- **Bento Grids**: Multi-column grids MUST collapse to a single column (`grid-cols-1`) on screens `< 768px`.
- **Fluid Spacing**: Margin and padding scales gracefully (e.g., `max-w-7xl px-4 md:px-8`).
- **Dynamic Typography**: Headings scale significantly (e.g., `text-3xl md:text-5xl`).

### iOS Safe Zones & Viewport Handling

- **Viewport Height**: Use `min-h-screen-dvh` to account for dynamic browser chrome (address bars popping up/down).
- **Safe Area Padding**: Apply `pb-safe` (or `padding-bottom: env(safe-area-inset-bottom)`) to fixed-bottom elements.
- **Sticky Overlays**: Sticky headers or bottom CTA bars must have strict Z-Index hierarchies (`z-50`) and backdrop-blur to prevent visual collisions.

### Overlays (Modals vs. Sheets)

- **Mobile First**: Prefer `<Sheet side="bottom">` for complex interactions on mobile screens, upgrading to centered `<Dialog>` on desktop breakpoints.

---

## 🗺️ Route Structure

```
app/
├── (marketing)/          # Public — SSR, SEO
│   ├── page.tsx          # Landing
│   ├── pricing/
│   ├── blog/
│   ├── contact/
│   ├── about/
│   ├── docs/             # Nextra
│   └── docs/api/         # Scalar
├── (auth)/               # Split-screen
│   ├── login/
│   ├── signup/
│   ├── forgot-password/
│   └── reset-password/
└── (protected)/          # Sidebar layout
    └── dashboard/
        ├── page.tsx      # Overview
        ├── analytics/
        ├── billing/
        ├── organizations/
        ├── projects/
        ├── settings/
        └── super-admin/  # 14 admin modules
```

---

## 🔍 SEO

```typescript
import { generatePageMetadata } from "@/lib/seo";

export const metadata = generatePageMetadata({
  title: "Dashboard",
  description: "Your performance overview.",
  path: "/dashboard",
  noIndex: true,
});
```

| Function                       | Use Case        |
| :----------------------------- | :-------------- |
| `generatePageMetadata()`       | Standard pages  |
| `generateArticleMetadata()`    | Blog posts      |
| `generateOrganizationSchema()` | Landing JSON-LD |
| `generateProductSchema()`      | Pricing JSON-LD |

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
