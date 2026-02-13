# Frontend Setup Guide

> **Objective**: Initialize the AgentNative development environment.
> **Time Required**: ~5 Minutes
> **Prerequisite**: Node.js 20+ installed. See [GETTING_STARTED.md](../GETTING_STARTED.md) for full environment setup.

> 💡 **Before You Start**: This guide covers frontend-only setup. If you also need backend services (database, payments, AI), complete the [Backend Setup Guide](BACKEND_SETUP.md) first. The frontend will run without backend services, but features like auth, payments, and AI chat will show errors.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#-installation)
3. [Configuration](#-configuration)
4. [Development Workflow](#-development-workflow)
5. [AI Agent Mode](#-ai-agent-mode)
6. [Build & Verify](#-build--verify)
7. [Troubleshooting](#-troubleshooting)

---

## Prerequisites

| Requirement        | Version | Notes                       |
| :----------------- | :------ | :-------------------------- |
| **Node.js**        | 20+     | LTS recommended             |
| **npm/pnpm/yarn**  | Latest  | Package manager of choice   |
| **Git**            | Latest  | For cloning the repository  |
| **VS Code/Cursor** | Latest  | IDE with TypeScript support |

> [!TIP]
> We recommend **Cursor** or **Windsurf** for AI-assisted development — they auto-ingest the `.agent/` folder.

---

## 📦 Installation

Install dependencies using your preferred package manager:

```bash
# npm (recommended)
npm install

# pnpm (faster, stricter)
pnpm install

# yarn
yarn install
```

### Key Dependencies

| Package           | Purpose                        |
| :---------------- | :----------------------------- |
| `next`            | React framework (App Router)   |
| `tailwindcss`     | Utility-first CSS              |
| `shadcn/ui`       | UI component primitives        |
| `motion/react`    | Animation library (LazyMotion) |
| `lucide-react`    | Icon library                   |
| `react-hook-form` | Form state management          |
| `zod`             | Schema validation              |
| `sonner`          | Toast notifications            |
| `next-intl`       | Internationalization (i18n)    |

---

## ⚙️ Configuration

> 💡 **The Single-File Rebrand:** This is the most important file in the entire project for buyers. Changing `lib/config.ts` updates the app name, description, SEO metadata, feature flags, pricing tiers, and billing limits across the ENTIRE application. It’s designed so that a non-technical founder can rebrand the product in under 5 minutes.

### Central Configuration File

All branding, feature flags, and pricing are centralized in **[`lib/config.ts`](../lib/config.ts)** — the single source of truth.

```typescript
import { config } from "@/lib/config";

// Access app metadata
config.app.name; // "AgentNative SaaS Starter"
config.app.description; // SEO description
config.app.url; // Production URL

// Access feature flags
config.features.blog; // Enable/disable blog
config.features.aiChat; // Enable/disable AI support chat
config.features.teams; // Enable/disable team features

// Access pricing tiers
PRICING_TIERS.starter.monthlyPriceInCents; // 2900 ($29/month)
```

### Configuration Sections

| Section         | Purpose                                           |
| :-------------- | :------------------------------------------------ |
| `app`           | Name, description, URLs, SEO metadata             |
| `features`      | Feature flags (blog, aiChat, waitlist)            |
| `billing`       | Credits, usage limits, refill amounts             |
| `PRICING_TIERS` | Free, Starter, Pro tier definitions               |
| `testimonials`  | `lib/testimonials.ts` (Powers Auth Page Carousel) |

> [!IMPORTANT]
> Changes to `lib/config.ts` automatically propagate to the Landing Page, SEO Metadata, Email Templates, and Billing UI. Email content is i18n-aware — localized via TypeScript catalogs at `locales/emails/{locale}.ts`.

### Theme Configuration

Theme colors are defined in `app/globals.css` using **OKLCH color space**:

| Theme Variable | Light Mode               | Dark Mode              |
| :------------- | :----------------------- | :--------------------- |
| `--background` | `oklch(0.985 0.005 260)` | `oklch(0.18 0.04 260)` |
| `--foreground` | `oklch(0.2 0.02 260)`    | `oklch(0.98 0.01 260)` |
| `--primary`    | `oklch(46.5% 0.24 302)`  | `oklch(56% 0.29 301)`  |

> [!NOTE]
> OKLCH provides perceptually uniform colors for better accessibility and consistent appearance across light/dark modes.

---

## 🏃 Development Workflow

### Starting the Dev Server

```bash
npm run dev
```

Access the application at [http://localhost:3000](http://localhost:3000).

### Verification Endpoints

| URL                               | Purpose                 |
| :-------------------------------- | :---------------------- |
| `http://localhost:3000`           | Landing page            |
| `http://localhost:3000/docs`      | Documentation (Nextra)  |
| `http://localhost:3000/system`    | System health dashboard |
| `http://localhost:3000/login`     | Authentication flow     |
| `http://localhost:3000/dashboard` | Protected dashboard     |

### Development Scripts

| Script               | Purpose                         |
| :------------------- | :------------------------------ |
| `npm run dev`        | Start dev server with HMR       |
| `npm run build`      | Create production build         |
| `npm run start`      | Run production server           |
| `npm run type-check` | Validate TypeScript types       |
| `npm run lint`       | Run ESLint checks               |
| `npm run db:push`    | Push Drizzle schema to Supabase |

---

## 🤖 AI Agent Mode

> 💡 **This Is the Secret Weapon:** Most SaaS boilerplates require 2-4 weeks to understand. AgentNative’s `.agent/` folder lets AI coding assistants onboard in under 60 seconds. This means you can ask your AI assistant to "add a new payment provider" and it will produce production-quality code that matches the existing patterns—because it read the SKILL files first.

This repository is **Agent-Native** — it includes an `.agent/` folder that acts as a "brain" for AI coding assistants.

### Activation

Simply open the project in any of these AI-powered IDEs:

- **Cursor** — Auto-ingests `.agent/` folder
- **Windsurf** — Auto-ingests `.agent/` folder
- **Google Antigravity** — Auto-ingests `.agent/` folder

### What's Included

```
.agent/
├── skills/
│   ├── agentnative-backend/
│   │   └── SKILL.md       ← Backend architecture (1,100+ lines)
│   └── agentnative-frontend/
│       └── SKILL.md       ← Design system (600+ lines)
└── workflows/
    ├── add-feature.md         ← Feature implementation
    ├── add-ui-component.md    ← Component creation
    ├── add-api-route.md       ← API route creation
    ├── database-migration.md  ← Schema changes
    ├── deploy.md              ← Deployment playbook
    └── ... (14 workflows)
```

### Benefits

With Agent Mode active, your AI assistant knows:

- ✅ Exact design tokens (colors, spacing, fonts)
- ✅ Component patterns (Glassmorphism 2.0, `GlowCard`, `AuthBranding`)
- ✅ Centralized chart colors (`CHART_COLORS` in `lib/chart-colors.ts`)
- ✅ Animation standards (LazyMotion, `m.div` not `motion.div`)
- ✅ Database schema and relationships
- ✅ TypeScript conventions (zero `any`, Zod validation)

> [!TIP]
> For humans: Read `docs/FRONTEND_ARCHITECTURE.md` to understand design patterns.
> For agents: The `.agent/skills/` files are auto-ingested.

---

## 🔨 Build & Verify

### Type Checking

```bash
npm run type-check
```

This runs strict TypeScript validation. **Zero `any` types allowed.**

### Production Build

```bash
npm run build
```

Verify the build completes without errors before committing.

### Lighthouse Targets

> 💡 **Why These Targets?** A Lighthouse score of 90+ Performance means sub-3s TTI on 4G connections. 95+ Accessibility ensures WCAG AA compliance. 100 SEO means search engines can fully crawl and index your site. These aren’t aspirational — the production build already hits these targets.

| Metric         | Target | Notes                                         |
| :------------- | :----- | :-------------------------------------------- |
| Performance    | 90+    | Achieved via LazyMotion, dynamic imports, RSC |
| Accessibility  | 95+    | Semantic HTML, ARIA labels, focus management  |
| Best Practices | 95+    | Security headers, HTTPS, no deprecated APIs   |
| SEO            | 100    | Structured metadata, sitemap, robots.txt      |

---

## 🛠️ Troubleshooting

### Hydration Mismatch

```
Error: Hydration failed because the initial UI does not match...
```

**Cause**: Non-deterministic rendering (dates, `Math.random()`, browser extensions).

**Solutions**:

1. Use `useEffect` to set values on mount
2. Add `suppressHydrationWarning` to affected elements
3. Disable browser extensions (especially ad blockers)

### Styles Not Applying

**Cause**: Incorrect import paths or missing Tailwind classes.

**Solutions**:

1. Ensure imports come from `@/components/ui/` (not raw libraries)
2. Check `globals.css` for missing `@import` statements
3. Restart dev server after config changes

### Fonts Not Loading

**Cause**: Google Fonts network issues or incorrect variable usage.

**Solutions**:

1. Verify font variables in `app/layout.tsx`
2. Check network tab for font loading errors
3. Use fallback system fonts temporarily

### TypeScript Errors

```bash
npm run type-check
```

**Solutions**:

1. Fix all type errors before committing
2. Regenerate types after schema changes: `npm run db:push`
3. Never use `any` — use `unknown` with type guards

### Dark Mode Issues

**Cause**: Hardcoded colors instead of theme variables.

**Solutions**:

1. Use semantic colors: `text-foreground`, `bg-background`
2. Never use raw colors: `text-white`, `bg-black`
3. Test both themes during development

### Port Already in Use

```bash
npx kill-port 3000
npm run dev
```

### Motion Library Bundle Bloat

**Cause**: Importing from `framer-motion` instead of `motion/react`.

**Solution**:

```tsx
// ❌ Wrong - adds ~100KB
import { motion } from "framer-motion";

// ✅ Correct - adds ~15KB via LazyMotion
import { m } from "motion/react";
```

---

## Next Steps

1. **Configure Environment** → See [GETTING_STARTED.md](../GETTING_STARTED.md)
2. **Understand Architecture** → See [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md)
3. **Browse Documentation** → Visit `/docs` for the full Nextra-powered docs site (19 pages)
4. **Add Components** → Use `/add-ui-component` workflow
5. **Deploy** → See [Vercel](./deployment/VERCEL_DEPLOYMENT.md) or [Railway](./deployment/RAILWAY_DEPLOYMENT.md) guides

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
