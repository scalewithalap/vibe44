# Route Structure & Layout Mapping

This is the route reference for `.agents/skills/frontend/SKILL.md`. Update it when App Router groups, protected routes, billing routes, or auth routes move; keep design-system rules in the parent skill file.

## Directory Overview

```
app/
├── (marketing)/          # Public: landing, pricing, blog, contact, legal, system
├── (auth)/               # Login, signup, forgot-password, reset-password, invite, verified
├── (protected)/          # Dashboard, billing, super-admin, onboarding
├── docs/                 # Fumadocs documentation site
└── api/                  # API routes
```

## Layout Hierarchy

| Layout                        | Provides                                 |
| :---------------------------- | :--------------------------------------- |
| `app/layout.tsx`              | Fonts, ThemeProvider, MotionProvider     |
| `(marketing)/layout.tsx`      | Header, Footer                           |
| `app/docs/layout.tsx`         | Fumadocs DocsLayout (sidebar, search, TOC) |
| `(auth)/layout.tsx`           | Centered card layout                     |
| `(protected)/layout.tsx`      | Sidebar, DashboardBackground, Auth check |

## Key Pages

### Marketing Routes

- `/` — Landing page (hero, features, pricing, FAQ, testimonials)
- `/pricing` — Pricing plans with checkout
- `/blog` — Blog list + individual posts
- `/contact` — Contact form
- `/docs` — Fumadocs documentation site
- `/system` — Public health/status page

### Auth Routes

- `/login` — Email/password + Google/GitHub OAuth + Passkeys + MFA
- `/signup` — Registration with email verification
- `/forgot-password` — Password reset flow
- `/reset-password` — New password form
- `/invite/[token]` — Organization invitation acceptance
- `/verified` — Email verification success state

### Protected Routes

- `/dashboard` — Overview stats, charts, recent activity
- `/dashboard/projects` — Project CRUD
- `/dashboard/settings` — Profile, security, notifications
- `/dashboard/affiliate` — Affiliate dashboard
- `/billing` — Subscription management
- `/onboarding` — Multi-step user onboarding
- `/super-admin` — Super-admin panel

Billing and checkout return URLs must stay same-origin. Approved return paths are
`/checkout/success`, `/pricing`, `/billing`, `/dashboard/settings`, and
`/dashboard/organization/settings`.
