# Frontend

> Design system, component architecture, motion physics, SSR/RSC patterns, form handling, and accessibility.

## Design System: Glassmorphism 2.0

### Surface System

Every elevated surface uses the Crystal Card pattern — a translucent glass panel with an iridescent light refraction overlay:

```tsx
<div className="relative overflow-hidden rounded-3xl border border-white/10 p-6 backdrop-blur-2xl bg-white/5 hover:bg-white/10 transition-all duration-500">
  {/* Iridescent shine overlay */}
  <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />
  {/* Content */}
  <div className="relative z-10">{children}</div>
</div>
```

### Glass Surface Tokens

| Layer              | Class                                                                     | Use Case           |
| :----------------- | :------------------------------------------------------------------------ | :----------------- |
| Crystal Card       | `bg-white/5 backdrop-blur-2xl border-white/10`                            | Primary containers |
| Crystal Card Hover | `hover:bg-white/10 transition-all duration-500`                           | Interactive cards  |
| Depth Layer        | `bg-white/[0.02] backdrop-blur-xl border-white/[0.06]`                    | Nested panels      |
| Elevated           | `bg-white/10 backdrop-blur-3xl border-white/15`                           | Modals, dropdowns  |
| Iridescent Overlay | `bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20` | Light refraction   |

### GlowCard Component

For cards that need an animated gradient glow on hover, use the `GlowCard` component from `components/ui/glow-card`:

```tsx
import { GlowCard } from "@/components/ui/glow-card";

<GlowCard>
  <h3 className="font-heading font-bold">Feature</h3>
  <p className="font-body text-muted-foreground">Description</p>
</GlowCard>;
```

## Typography

### Tri-Font System

| Font          | CSS Variable     | Class          | Usage                      |
| :------------ | :--------------- | :------------- | :------------------------- |
| Host Grotesk  | `--font-heading` | `font-heading` | Headlines, CTAs, nav items |
| DM Sans       | `--font-body`    | `font-body`    | Body text, descriptions    |
| Fragment Mono | `--font-mono`    | `font-mono`    | Code, data, metrics, IDs   |

### Scale

| Element              | Classes                                                          |
| :------------------- | :--------------------------------------------------------------- |
| Page title (h1)      | `font-heading text-4xl md:text-5xl font-bold tracking-tight`     |
| Section heading (h2) | `font-heading text-2xl md:text-3xl font-semibold tracking-tight` |
| Card title (h3)      | `font-heading text-lg font-semibold`                             |
| Body text            | `font-body text-base leading-relaxed`                            |
| Caption              | `font-body text-sm text-muted-foreground`                        |
| Metric / data        | `font-mono text-xs uppercase tracking-wider`                     |

## Color Palette

### OKLCH Semantic Tokens

All colors are defined as OKLCH values in `app/globals.css` with both `:root` (light) and `.dark` (dark) variants.

**Rules:**

- ✅ Use semantic tokens: `text-foreground`, `bg-background`, `text-muted-foreground`, `bg-primary`, `text-primary-foreground`
- ❌ Never use hardcoded colors: `text-white`, `bg-black`, `text-gray-500` (breaks dark mode)

### Key Tokens

| Token           | Light Mode                       | Dark Mode                             |
| :-------------- | :------------------------------- | :------------------------------------ |
| `--background`  | Near-white                       | Deep blue-black                       |
| `--foreground`  | Near-black                       | Near-white                            |
| `--primary`     | Purple (`oklch(46.5% 0.24 302)`) | Bright purple (`oklch(56% 0.29 301)`) |
| `--muted`       | Light gray                       | Dark gray                             |
| `--destructive` | Red                              | Red (adjusted for dark)               |

Dark mode is handled by `next-themes` via `ThemeProvider` in `app/layout.tsx`.

## Component Inventory

57 shadcn/ui components — you own the source code in `components/ui/`:

| Category   | Components                                                                                                                                        |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| Layout     | `card`, `separator`, `scroll-area`, `sheet`, `sidebar`, `tabs`, `accordion`, `collapsible`                                                        |
| Forms      | `button`, `input`, `floating-label-input`, `textarea`, `checkbox`, `radio-group`, `select`, `switch`, `slider`, `calendar`, `date-picker`, `form` |
| Feedback   | `alert`, `alert-dialog`, `badge`, `progress`, `skeleton`, `sonner` (toasts), `tooltip`                                                            |
| Navigation | `breadcrumb`, `dropdown-menu`, `menubar`, `navigation-menu`, `pagination`, `command`                                                              |
| Data       | `table`, `chart` (Recharts), `avatar`, `aspect-ratio`                                                                                             |
| Overlay    | `dialog`, `popover`, `hover-card`, `context-menu`                                                                                                 |
| Custom     | `glow-card`, `floating-label-input`, `spinner`                                                                                                    |

### Key Component Rules

| Rule               | Detail                                                           |
| :----------------- | :--------------------------------------------------------------- |
| Forms use          | `FloatingLabelInput` (not separate `Input` + `Label`)            |
| Loading indicators | Spinning `⏳` emoji (`<span className="animate-spin">⏳</span>`) |
| Dialogs            | Enter key support via `onKeyDown` handler                        |
| Action buttons     | `CornerDownLeft` icon indicator                                  |
| Icon-only buttons  | Must have `aria-label`                                           |
| Class merging      | Always use `cn()` from `@/lib/utils`                             |

## Motion & Animation

### Library

`motion/react` (NOT `framer-motion`) with `LazyMotion` for bundle optimization (~15KB vs ~100KB).

```tsx
// ✅ Correct
import { m } from "motion/react";
<m.div animate={{ opacity: 1 }} />;

// ❌ Wrong — bloats bundle
import { motion } from "framer-motion";
<motion.div animate={{ opacity: 1 }} />;
```

### Staggered Fade-In Pattern

```tsx
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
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

### Physics Defaults

| Animation Type | Config                                            |
| :------------- | :------------------------------------------------ |
| Enter          | `{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }`      |
| Spring         | `{ type: "spring", stiffness: 300, damping: 30 }` |
| Stagger        | `{ staggerChildren: 0.1 }`                        |
| Hover          | `{ scale: 1.02, transition: { duration: 0.2 } }`  |

## SSR / RSC Patterns

### Server Components (Default)

Pages are Server Components by default. Data fetching happens on the server:

```tsx
// app/(protected)/dashboard/page.tsx — Server Component
export default async function DashboardPage() {
  const data = await getDashboardData(); // Server Action
  return <DashboardClient data={data} />;
}
```

### Client Components (Opt-In)

Only add `"use client"` when the component needs:

- `useState`, `useEffect`, `useRef`
- Event handlers (`onClick`, `onChange`)
- Browser APIs (`window`, `localStorage`)
- Animation (`m.div` from `motion/react`)

### Client Island Pattern

Split large components into a Server Component wrapper + small Client Island:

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

## Form Patterns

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

## Bundle Optimization

| Strategy                   | Implementation                                     |
| :------------------------- | :------------------------------------------------- |
| LazyMotion                 | `domAnimation` features loaded on demand           |
| Named imports              | `import { Button } from "@/components/ui/button"`  |
| No barrel re-exports in UI | Import from specific component files               |
| Dynamic imports            | `next/dynamic` for heavy components below the fold |
| Tree-shaking icons         | `import { Search } from "lucide-react"` (not `*`)  |
| Image optimization         | `next/image` with explicit `width`/`height`        |
| Font optimization          | `next/font/google` with `display: "swap"`          |

## Accessibility Standards

| Standard          | Implementation                                        |
| :---------------- | :---------------------------------------------------- |
| WCAG AA           | Minimum contrast ratios, keyboard navigation          |
| Enter key support | All dialogs and action buttons respond to Enter       |
| aria-label        | Required on icon-only buttons                         |
| Focus management  | `autoFocus` on primary actions in modals              |
| Screen reader     | Semantic HTML (`<main>`, `<nav>`, `<section>`)        |
| Color contrast    | OKLCH tokens designed for AA compliance in both modes |
| CornerDownLeft    | Visual indicator on action buttons (`lucide-react`)   |

## Route Structure

```
app/
├── (marketing)/          # Public — SSR, SEO-optimized
│   ├── page.tsx          # Landing page
│   ├── pricing/          # Pricing page
│   ├── blog/             # Blog listing + individual posts
│   ├── contact/          # Contact form
│   ├── about/            # About page
│   ├── docs/             # Documentation (Nextra)
│   └── docs/api/         # API reference (Scalar)
├── (auth)/               # Auth — split-screen layout
│   ├── login/
│   ├── signup/
│   ├── forgot-password/
│   └── reset-password/
└── (protected)/          # Dashboard — sidebar layout
    └── dashboard/
        ├── page.tsx      # Overview
        ├── analytics/
        ├── billing/
        ├── organizations/
        ├── projects/
        ├── settings/
        └── super-admin/  # 14 admin modules
```

## SEO

```typescript
import { generatePageMetadata } from "@/lib/seo";

export const metadata = generatePageMetadata({
  title: "Dashboard",
  description: "Your performance overview.",
  path: "/dashboard",
  noIndex: true, // Protected pages excluded from search
});
```

| Function                       | Use Case             |
| :----------------------------- | :------------------- |
| `generatePageMetadata()`       | Standard pages       |
| `generateArticleMetadata()`    | Blog posts           |
| `generateOrganizationSchema()` | Landing page JSON-LD |
| `generateProductSchema()`      | Pricing page JSON-LD |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
