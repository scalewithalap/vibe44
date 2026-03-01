# Architecture

> System architecture overview for AgentNative. Covers the full tech stack, directory structure, and how the layers connect.

## Tech Stack

| Layer           | Technology                   | Purpose                                                  |
| :-------------- | :--------------------------- | :------------------------------------------------------- |
| Framework       | Next.js 16 (App Router)      | Server Actions, RSC, Edge Runtime                        |
| Language        | TypeScript 5 (Strict)        | Zero `any`, full type coverage                           |
| Database        | PostgreSQL (Supabase)        | RLS, Realtime, pgvector                                  |
| ORM             | Drizzle ORM                  | Type-safe SQL, migrations                                |
| Auth            | Supabase Auth                | OAuth, Magic Link, Passkeys, MFA                         |
| Payments        | Universal Adapter            | 5 providers (strategy pattern)                           |
| Email           | Universal Adapter            | 2 providers (Postmark, Resend)                           |
| AI              | Google Gemini                | Chat (100+ languages), intent classification, embeddings |
| Voice           | ElevenLabs                   | Multilingual TTS (29+ langs), STT (scribe_v1)            |
| Background Jobs | Upstash QStash + Trigger.dev | Scheduled tasks, retries, webhooks                       |
| Rate Limiting   | Upstash Redis                | Edge rate limiting, circuit breaker                      |
| Monitoring      | Sentry                       | Error tracking, APM, session replay                      |
| Analytics       | Universal Adapter            | 9 providers (strategy pattern)                           |
| API Layer       | oRPC                         | Type-safe RPC (~12 endpoints)                            |
| Validation      | Zod                          | Runtime schema validation                                |
| i18n            | next-intl                    | 3 locales (en, es, fr)                                   |
| UI Components   | shadcn/ui                    | 57 components                                            |
| Design System   | Glassmorphism 2.0            | Glass surfaces, tri-font typography                      |
| Motion          | motion (v11+)                | LazyMotion, spring physics                               |
| Styling         | Tailwind CSS v4              | OKLCH color palette                                      |

## Directory Structure

```
app/
├── (marketing)/          # Public pages: landing, pricing, blog, contact, docs
├── (auth)/               # Auth pages: login, signup, forgot/reset password, invite
├── (protected)/          # Dashboard, billing, super-admin, onboarding
│   ├── dashboard/        # Main user dashboard (projects, settings, tickets, etc.)
│   ├── billing/          # Subscription management
│   ├── onboarding/       # Post-signup onboarding flow
│   └── super-admin/      # Admin panel (14 modules)
├── actions/              # Server Actions (25 files)
└── api/                  # API routes (20 route groups)

lib/
├── actions/              # Server Action wrapper & error handler
├── activity/             # logActivity() — centralized audit logging
├── admin/                # verifyAdmin() + impersonation helpers
├── affiliate/            # Affiliate & referral tracking logic
├── ai/                   # Gemini AI (shared singleton), embeddings, ElevenLabs, conversations
├── analytics/            # Universal analytics adapter (9 providers)
├── api/                  # OpenAPI spec generation
├── api-keys/             # API key management (CRUD, hashing, usage)
├── auth/                 # requireUser(), getUser() — centralized auth; getSession() @deprecated
├── billing/              # Credit helpers, billing logic, module-scoped Supabase client cache
├── blog/                 # Blog post helpers
├── config/               # App, pricing, products, environment config
├── config.ts             # ⭐ Central config barrel export
├── constants/            # Mock data, breakpoints, chart colors, onboarding
├── db/
│   ├── index.ts          # Drizzle client (Proxy-based lazy init for build safety)
│   └── schema.ts         # ⭐ All 27 database table definitions
├── downloads/            # Digital product file delivery
├── email/                # Universal email adapter (2 providers)
├── i18n/                 # Locale routing & request config
├── invoices/             # Invoice generation & PDF export
├── legal-generator/      # AI-powered legal docs; publishLegalDocument() uses db.transaction()
├── payments/             # Universal payment adapter (5 providers)
├── qstash/               # QStash background jobs (index.ts, receiver.ts, handlers/)
├── ratelimit/            # Tier-based rate limits + circuit breaker
├── realtime/             # Supabase Realtime channel helpers
├── rpc/                  # oRPC type-safe API (ORPCError + i18n, config.app.url origin)
├── seo/                  # Metadata generators & JSON-LD schemas
├── services/             # Shared service utilities
├── storage/              # File upload (presigned URLs, Bearer auth header in XHR)
├── supabase/             # Client + Server + Service Role clients
├── system/               # Logger, health checks, system utilities
├── trigger/              # Trigger.dev background jobs (index.ts, handlers/)
├── types/                # action-result.ts — shared ActionResult<T> type
├── validations/          # Shared Zod schemas (i18n-aware factories)
├── webhooks/             # Centralized webhook processing utilities
└── utils.ts              # General utilities

components/
├── ui/                   # 57 shadcn/ui primitives
├── marketing/            # Landing page sections (hero, pricing, FAQ, etc.)
├── dashboard/            # Dashboard components (charts, settings, projects)
├── auth/                 # Auth forms (login, signup, MFA, passkeys)
├── support/              # AI chat widget, ticket views
├── super-admin/          # Admin panel components
├── organization/         # Org management (switcher, members, invites)
├── billing/              # Subscription management UI
├── i18n/                 # Locale switcher
└── global/               # Footer, shared components

locales/
├── frontend/             # UI translations (en, es, fr) — 14 domain sub-modules
└── emails/               # Email content (en, es, fr)

content/                  # Nextra V4 MDX documentation (end-user help center)
docs/                     # Developer documentation (this directory)
.agent/
├── skills/               # SKILL.md files (backend, frontend, i18n)
└── workflows/            # 14 reusable agent workflows
```

## Architectural Patterns

### Server Components (RSC) First

AgentNative follows a "Client Islands" architecture:

- **Default:** Every component is a Server Component (RSC) — no JavaScript shipped to the client.
- **Exception:** Add `"use client"` only when the component needs browser APIs (`useState`, `useEffect`, `onClick`, motion animations, Realtime subscriptions).
- **Data Fetching:** Done directly in Server Components — no API calls, no waterfalls.

```tsx
// Page (Server Component) — fetches data on the server
export default async function DashboardPage() {
  const data = await fetchDashboardData();
  return <InteractiveCharts data={data} />;
}

// Component (Client) — only the interactive parts
("use client");
export function InteractiveCharts({ data }: Props) {
  const [range, setRange] = useState("7d");
  return <m.div animate={{ opacity: 1 }}>{/* charts */}</m.div>;
}
```

### Server Actions vs API Routes

| Use Case                       | Pattern                              | Why                            |
| :----------------------------- | :----------------------------------- | :----------------------------- |
| Form submissions, DB mutations | **Server Action** (`app/actions/`)   | Direct RPC, auto-revalidation  |
| Data fetching (in RSC)         | **Direct query** in Server Component | No waterfall, co-located       |
| Webhooks                       | **API Route** (`app/api/webhooks/`)  | External services POST to HTTP |
| File uploads, streaming        | **API Route**                        | Need raw request body          |
| WebAuthn ceremonies            | **API Route**                        | Challenge-response protocol    |

### Universal Adapter Pattern

Payments, Email, and Analytics all use the same strategy pattern:

```typescript
// Factory function reads env var and returns the correct provider
import { getPaymentProvider } from "@/lib/payments";
const provider = await getPaymentProvider();
await provider.createCheckoutSession({ ... });
```

This makes switching providers a **one-line env var change** — no code modifications needed.

### Validation Architecture

All schemas with user-facing error messages are **i18n-aware factory functions**:

```typescript
// Server Action
const t = await getTranslations("Validations");
const schemas = getProjectSchemas(t); // Returns localized Zod schemas

// Client Component
const t = useTranslations("Validations");
const schemas = getProjectSchemas(t);
```

## Data Flow

```
User Action
    ↓
Client Component (event handler)
    ↓
Server Action (app/actions/*.ts)
    ├── 1. Auth check (supabase.auth.getUser())
    ├── 2. Zod validation
    ├── 3. Drizzle DB operation
    └── 4. revalidatePath() → cache invalidation → UI update
```

For admin impersonation (read operations):

```
Super-Admin → "View as User X"
    ↓
getEffectiveUserId(user.id)
    ├── If impersonating → returns target user's ID (read-only context)
    └── If not → returns user.id (normal flow)
    ↓
Data fetching uses effective ID → shows target user's data
Write operations bypass → always use real user.id (safety)
```

For webhooks and external integrations:

```
External Service (Stripe, etc.)
    ↓
API Route (app/api/webhooks/*.ts)
    ├── 1. Signature verification
    ├── 2. Idempotency check (webhook_logs table)
    ├── 3. DB sync (service role client)
    └── 4. Return 200 quickly
```

## Configuration Hub

All app-wide settings live in `lib/config.ts`:

```typescript
import { config, isDevMode, getEnvironment } from "@/lib/config";

config.app.name; // App name (used in branding, emails, SEO)
config.app.description; // Meta description
config.features.organizations; // Toggle org/team features
config.features.projects; // Toggle project management
config.features.i18n; // Toggle internationalization
config.billing.trialDays; // Free trial length
config.billing.credits.enabled; // Toggle usage-based credits
config.billing.seats.enabled; // Toggle seat-based billing (requires orgs)
config.billing.lifetimePurchases; // Toggle lifetime deals on pricing page
config.billing.digitalProducts; // Toggle one-time digital product purchases
PRICING_TIERS; // Plan definitions (free/starter/pro)

// Environment helpers — NEVER access process.env.NODE_ENV directly
isDevMode(); // true when NODE_ENV === "development"
getEnvironment(); // Returns raw NODE_ENV string (for Sentry, logging, etc.)
```

## Related Docs

| Document                                                    | Covers                                      |
| :---------------------------------------------------------- | :------------------------------------------ |
| [GETTING_STARTED.md](./GETTING_STARTED.md)                  | Setup & first run                           |
| [DATABASE.md](./DATABASE.md)                                | Schema, migrations, Drizzle patterns        |
| [FRONTEND.md](./FRONTEND.md)                                | Design system, components, motion           |
| [BACKEND.md](./BACKEND.md)                                  | Server Actions, API routes, security        |
| [AUTHENTICATION.md](./AUTHENTICATION.md)                    | Auth, middleware, RBAC                      |
| [PAYMENTS.md](./PAYMENTS.md)                                | Payment providers, webhooks, billing        |
| [AI_AND_VOICE.md](./AI_AND_VOICE.md)                        | Gemini AI (100+ langs), RAG, ElevenLabs     |
| [EMAIL.md](./EMAIL.md)                                      | Email templates, providers                  |
| [DEPLOYMENT.md](./DEPLOYMENT.md)                            | Vercel, Railway                             |
| [CUSTOMIZATION.md](./CUSTOMIZATION.md)                      | Branding, i18n, analytics                   |
| [WORKFLOWS.md](./WORKFLOWS.md)                              | 14 agent workflows                          |
| [i18n SKILL.md](../.agent/skills/agentnative-i18n/SKILL.md) | i18n namespace routing, locale architecture |
| [SECURITY_AUDIT.md](./SECURITY_AUDIT.md)                    | Defense-in-depth security analysis          |
| [TROUBLESHOOTING_GUIDE.md](./TROUBLESHOOTING_GUIDE.md)      | Common issues and fixes                     |
| [WEBHOOKS_SETUP.md](./WEBHOOKS_SETUP.md)                    | Payment webhook configuration               |
| [GOD_LEVEL_PROMPTS.md](./GOD_LEVEL_PROMPTS.md)              | AI agent prompts for development            |
| [AI_AGENT_READINESS.md](./AI_AGENT_READINESS.md)            | Machine readability audit                   |
| [launch_revenue_report.md](./launch_revenue_report.md)      | Pricing strategy & launch playbook          |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
