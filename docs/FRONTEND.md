# Frontend

> Design system, component inventory, motion physics, typography, and SSR/RSC patterns.

## Design System: Glassmorphism 2.0

Every surface in AgentNative uses layered glass with prismatic overlays. This is non-negotiable.

### Glass Surface System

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

### Emoji Loader Pattern

All loading states use a spinning time-emoji instead of traditional spinner icons:

```tsx
<span className="ml-0.5 animate-spin">⏳</span>
```

This applies system-wide across all auth forms, dashboard views, billing actions, MFA/passkey buttons, API key generation, project creation, support chat, ticket replies, and super-admin interfaces.

## Typography (Tri-Font System)

| Scope     | Font          | Class          | Usage                  |
| :-------- | :------------ | :------------- | :--------------------- |
| Headings  | Host Grotesk  | `font-heading` | H1–H6, card headers    |
| Body      | DM Sans       | `font-body`    | Paragraphs, UI text    |
| Data/Code | Fragment Mono | `font-mono`    | Prices, API keys, code |

**Rules:**

- Always use `font-heading` for headings, never `font-sans`.
- Never mix: mono for headings or heading font for paragraphs = a bug.
- Fonts are defined in `app/layout.tsx`, auto-applied via `app/globals.css`.
- Global CSS applies `font-heading` with `-tracking-[0.3px]` and `font-medium` to `input`, `textarea`, and `select` elements.
- `[type="file"]` elements inherit button tracking (`tracking-tighter`).

## Color Palette (OKLCH)

Always use **semantic tokens**. Raw colors break dark mode.

```tsx
// ✅ Correct
<div className="bg-background text-foreground" />
<button className="bg-primary text-primary-foreground" />

// ❌ Wrong (breaks dark mode)
<div className="bg-white text-black" />
```

| Token          | Light                    | Dark                   |
| :------------- | :----------------------- | :--------------------- |
| `--background` | `oklch(0.985 0.005 260)` | `oklch(0.18 0.04 260)` |
| `--foreground` | `oklch(0.2 0.02 260)`    | `oklch(0.98 0.01 260)` |
| `--primary`    | `oklch(46.5% 0.24 302)`  | `oklch(56% 0.29 301)`  |

## Component Inventory (57 shadcn/ui)

| Category   | Components                                                                              |
| :--------- | :-------------------------------------------------------------------------------------- |
| Forms      | Button, Input,**FloatingLabelInput**, Textarea, Select, Checkbox, Radio, Switch, Slider |
| Display    | Card, Badge, Avatar, Skeleton, Progress, Separator,**GlowCard**                         |
| Feedback   | Alert, AlertDialog, Dialog, Sheet, Drawer, Tooltip                                      |
| Navigation | Tabs, Accordion, Breadcrumb, Pagination, NavigationMenu                                 |
| Data       | Table, Calendar, Chart                                                                  |
| Overlay    | Popover, HoverCard, ContextMenu, DropdownMenu, Command                                  |
| Layout     | Sidebar, ScrollArea, Resizable, Collapsible                                             |

> **FloatingLabelInput** is the standard across all forms (auth, checkout, contact, settings, projects, org, tickets). Do NOT use `Input` + `FormLabel` separately.

## Motion Physics

> **Package:** `motion` (v11+), NOT `framer-motion`. Use `m.div`, NOT `motion.div`.

```tsx
import { m } from "motion/react";
```

Wrapped in **LazyMotion** (`components/providers/motion-provider.tsx`) with `domAnimation` feature flag (~15KB vs ~100KB).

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

| Interaction  | Animation                     |
| :----------- | :---------------------------- |
| Button Click | `scale: 0.98` → `scale: 1`    |
| Card Hover   | `scale: 1.02`, `bg-white/10`  |
| Modal Open   | `spring` with `stiffness: 50` |

## SSR/RSC Patterns

**Default to Server Components.** Only add `"use client"` when needed.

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

// Component (Client) — interactive UI only
"use client";
export function InteractiveComponent({ data }: Props) {
  const [state, setState] = useState();
  return <m.div animate={{ opacity: 1 }}>{...}</m.div>;
}
```

## Form Patterns

**Stack:** Zod (validation) + React Hook Form (state) + `@hookform/resolvers` (bridge)

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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

The multi-stage `/onboarding` flow wraps each step in `<m.form>` components with primary navigation buttons set to `type="submit"`, enabling Enter key progression through all steps (Step 1 → Step 2 → ... → Step 5 → Complete):

```tsx
<m.form onSubmit={handleNext}>
  {/* Step content fields */}
  <Button type="submit">{t("next")}</Button>
  <Button type="button" onClick={handleSkip}>
    {t("skip")}
  </Button>
</m.form>
```

**React Compiler stability:** The `updateStep` function is wrapped in `useCallback` with explicit dependency arrays to ensure deterministic, stable function references. Checkbox groups use `onCheckedChange` with `e.stopPropagation()` to prevent state conflict loops. Hardcoded app names are replaced with `config.app.shortName`.

## Bundle Optimization

| Library                 | Size     | Strategy                                      |
| :---------------------- | :------- | :-------------------------------------------- |
| `recharts`              | ~200KB   | Dynamic imports (`charts/dynamic-charts.tsx`) |
| `motion/react`          | ~100KB   | LazyMotion + domAnimation (~15KB)             |
| `@react-pdf/renderer`   | Heavy    | Server-only import                            |
| `@scalar/api-reference` | Heavy    | Dynamic import on API docs page               |
| `lucide-react`          | Variable | Named imports only                            |

```tsx
// ❌ Barrel exports (kills tree-shaking)
export * from "./module";

// ✅ Named exports
export { specificFunction } from "./module";
```

## Route Structure

```
app/
├── (marketing)/          # Public: landing, pricing, blog, contact, docs
├── (auth)/               # Login, signup, forgot/reset password, invite, verified
├── (protected)/          # Dashboard, billing, super-admin, onboarding
└── api/                  # API routes
```

| Layout                        | Provides                                 |
| :---------------------------- | :--------------------------------------- |
| `app/layout.tsx`              | Fonts, ThemeProvider, MotionProvider     |
| `(marketing)/layout.tsx`      | Header, Footer                           |
| `(marketing)/docs/layout.tsx` | Nextra DocsLayout (sidebar, search, TOC) |
| `(auth)/layout.tsx`           | Centered card layout                     |

### Avatar Initials

The `AvatarUpload` component (`components/dashboard/settings/avatar-upload.tsx`) displays computed initials from the user's full name as the fallback (e.g., "Agent Native" → "AN"). Callers compute initials by splitting the name on spaces, taking the first letter of each word, and joining the first two.

**Avatar Display Synchronization:** The dashboard sidebar and user navigation strictly prioritize the database `profiles.avatarUrl` as the primary source of truth. OAuth metadata (`user_metadata.avatar_url`) is used only if no profile record exists. Two-character initials are consistent across sidebar nav and settings page.

**Loading State:** During upload, the component shows a spinner with "Uploading..." text. `AvatarImage` receives `undefined` (not empty string) when no URL is available, preventing React empty-`src` warnings.

| `(protected)/layout.tsx` | Sidebar, DashboardBackground, Auth check |

## Dashboard Features

### Activity Log

Users can view a chronological audit trail of their account actions in **Dashboard → Settings → Activity** tab. The `ActivityLogsCard` component (`components/dashboard/settings/activity-logs-card.tsx`) renders entries from the `activity_logs` database table.

Tracked events include: logins, profile updates, billing changes, project CRUD, API key operations, and support ticket submissions.

### Analytics Charts

The main dashboard and the dedicated Analytics page (`/dashboard/analytics`) display interactive Recharts visualizations:

| Component      | File                                             | Data                    |
| :------------- | :----------------------------------------------- | :---------------------- |
| Activity Chart | `components/dashboard/charts/activity-chart.tsx` | User activity over time |
| Revenue Chart  | Dynamically imported                             | Revenue metrics         |

Charts are dynamically imported to keep the initial bundle small (~200KB savings).

## Accessibility (WCAG AA)

| Category           | Standard                                                              |
| :----------------- | :-------------------------------------------------------------------- |
| Keyboard Nav       | All interactive elements focusable                                    |
| Enter Key Support  | All dialogs and modals trigger primary action on Enter key press      |
| ARIA Labels        | All icon buttons have accessible names                                |
| Color Contrast     | WCAG AA minimum (4.5:1)                                               |
| Focus Ring         | Visible focus indicators                                              |
| Keyboard Indicator | `CornerDownLeft` icon beside action buttons signals Enter key support |

### Global Enter Key Pattern

`AlertDialogContent` and `DialogContent` wrappers include `onKeyDown` listeners for Enter key:

```tsx
onKeyDown={(e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handlePrimaryAction();
  }
}}
```

This pattern is applied across project creation/editing, blog category management, support ticket creation, user impersonation/deletion, MFA enable/disable, passkey removal, organization deletion, subscription cancellation, and delete account confirmation.

### CornerDownLeft Indicator

Action buttons with Enter key support display a visual indicator:

```tsx
import { CornerDownLeft } from "lucide-react";

<Button>
  {t("save")} <CornerDownLeft className="ml-1 h-3 w-3 opacity-50" />
</Button>;
```

## Adding a New Component

Follow the [add-ui-component workflow](../.agent/workflows/add-ui-component.md):

1. Check the Glass 2.0 surface system.
2. Use `font-heading` for titles, `font-body` for text.
3. Semantic color tokens only (`bg-background`, `text-foreground`).
4. Add `m.div` animations with spring transitions.
5. Add `aria-label` on icon buttons.
6. Test dark mode and mobile.
7. Use translation keys, not hardcoded strings.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
