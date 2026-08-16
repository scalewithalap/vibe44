# 📋 Changelog

> All notable changes documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [SemVer](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 16th August, 2026

### 🚀 Core Architecture & Developer Experience

- **Agent-Native Architecture** — Integrates Graphify AST-level codebase mapping to eliminate AI agent hallucination and reduce AI token usage by up to 71.5x.
- **AI Developer Tooling** — Includes dedicated `.agents/` skills and workflows alongside `AGENTS.md` and `CLAUDE.md` for zero-hallucination AI-assisted development.
- **Strict Tech Stack** — Utilizes Next.js 16 App Router (v16.3.1), TypeScript 6 (Strict), Drizzle ORM, and Zod validation. Guarantees testing parity with 900+ unit tests and comprehensive E2E Playwright coverage.
- **Interactive Setup Wizard** — Provides a robust CLI with interactive prompts, automatic environment variable generation, and manual database bootstrapping instructions. Generates exclusively `.env.local` to avoid clutter, wraps special-character values in double quotes, and guarantees clean builds.
- **Universal Background Jobs** — Decouples transport logic into swappable Upstash QStash and Trigger.dev adapters with unified dependency health checks.
- **Modular Background Jobs** — Decouples configuration validation (`lib/jobs/config.ts`) from dynamic Database/handler pathways to safeguard system health endpoints without side effects.
- **Performance Optimization** — Employs `Promise.all` for parallel database queries, cursor-based pagination, request-level React `cache()`, and dynamic imports to ensure high performance.
- **Safe Sitemap Fallbacks** — Hardens dynamic blog queries in `app/sitemap.ts` to log non-blocking warnings during static generation and offline database builds, preventing build-time failure cascades.
- **Drizzle Explicit Projections** — Enforces explicit column projections across all Drizzle ORM queries, including organization management server actions, eliminating bare select operations.
- **Middleware Feature Gates** — Standardizes middleware route guards in `proxy.ts` using centralized `is[Feature]Enabled()` helpers from `@/lib/config/app`.
- **Zero-Vulnerability Overrides** — Remediates sub-dependency security advisories across OpenTelemetry, Axios, Engine.IO, and Nanoid to guarantee 0 vulnerabilities on `npm audit` and `npm run security:audit`.
- **Avatar Storage RLS Bypass** — Uses service role client for avatar upload URL generation and deletion to bypass `storage.objects` RLS, with session identity validated first.
- **Middleware Profile Fallback** — Profile resolution queries the user-authenticated client first, falling back to service role only when the profile is not found and a valid `SUPABASE_SECRET_KEY` is present.
- **Locale Scoping & Type Integrity** — Hardens AI legal page publishing and configuration transitions to isolate workflows completely by locale and type, preventing accidental cross-locale state conflicts.

### 🎨 Design System & UI

- **Glassmorphism 2.0** — Delivers premium crystal surfaces (`bg-white/50 backdrop-blur-2xl`), tri-font typography (Space Grotesk, DM Sans, Fragment Mono), and OKLCH color tokens.
- **OpenGraph & Twitter Social Previews** — Configures `public/opengraph.webp` (1200x630) as the default preview image for link sharing across social platforms, messaging apps, and web crawlers.
- **AEO & Structured JSON-LD Data** — Generates `WebSite`, `SoftwareApplication`, `Organization`, and `FAQPage` schema.org markup on the landing page to support rich search snippets and AI answer engine extraction (Perplexity, ChatGPT, Claude, Gemini).
- **AI Crawler Directives (`robots.ts`)** — Configures dedicated robot rules for major AI search bots (`GPTBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `anthropic-ai`, `Google-Extended`, `Applebot-Extended`, `cohere-ai`, `Diffbot`, `Bytespider`), allowing access to public pages, docs, and LLM text files while keeping authenticated routes protected.
- **LLM Knowledge Specifications** — Provides `public/llms.txt` and `public/llms-full.txt` files containing full architectural overviews, adapter interfaces, pricing tiers, and route trees for LLMs and AI agents.
- **Sitemap Expansion** — Expands `app/sitemap.ts` to include `/cookies`, `/docs`, and all core marketing routes with dynamic fallback handling.
- **Lighthouse 100/100 Tuning** — Achieves 100/100 on desktop and mobile audits across Performance, Accessibility, Best Practices, SEO, and Agentic Browsing with zero failed checks.
- **Touch-First Ergonomics** — Enforces strict 44px minimum tap targets, fluid Bento Grid layouts, and iOS safe-area integration for mobile perfection.
- **Dynamic Interactions** — Features animated GlowCards, emoji loaders, spring-physics collapsible navigation, and smart sticky headers using `motion/react`.
- **Super-Admin Dashboard** — Supplies 17 modular management tools for users, billing, support tickets, waitlists, and AI-powered legal document generation, all featuring standardized UI and centralized CSV exports.
- **Internationalization (i18n)** — Maintains 100% key parity across EN, ES, and FR locales with automated regression suite (`locale-parity.test.ts`), localized marketing forms, and transactional emails.
- **Avatar Aspect Ratio** — Global `AvatarImage` uses `object-cover object-center` for automatic 1:1 cropping and normalizes empty `src` to `undefined` to prevent browser warnings.
- **Testimonials Network Optimization** — Eliminates remote dependencies on external random avatar providers, adopting dynamic high-fidelity CSS-native glassmorphic gradients and initials, alongside an explicitly hardened Next.js `allowedPatterns` image configuration.
- **Core Web Vitals Tuning** — Dynamic progressive loading separates marketing page components into Server and Client lazy wrappers (`BelowFoldSections.tsx`) to drastically cut main-thread blocking time.

### 🔐 Security & Authentication

- **Enterprise Authentication** — Supports passkeys, magic links, OAuth (Google/GitHub), and TOTP MFA with step-up verification, secure email verification, PKCE-style server-side verification, and fail-closed middleware enforcement.
- **Supabase Storage Isolation** — Implements user-scoped folder `SELECT` policies for `avatars` and `post-images` buckets (`(storage.foldername(name))[1] = (select auth.uid())::text`) to enable safe quota calculations while preventing directory enumeration.
- **Email Verification Redirect** — Server-side OTP confirmation immediately redirects to `/verified`, eliminating duplicate page renders and client-side flash.
- **OWASP Compliance** — Enforces Row-Level Security (RLS) on all 32 tables, strict CSP nonce policies, SSRF URL sanitization, and cryptographic safety (zero `Math.random()` in server code).
- **Edge Rate Limiting** — Integrates Upstash Redis to provide route-level rate limiting, brute-force bans, and circuit breakers across 56+ public and authenticated API routes.
- **Explicit Drizzle Return Projections** — Replaces bare `.returning()` operations across 17 database write paths with explicit column projections to prevent accidental data leaks such as hashed API keys.
- **Legal API Query Parameter Hardening** — Validates legal document query parameters with Zod enums and removes user input reflection and valid type enumeration from error responses in `/api/legal` and `/api/legal/[type]`.
- **Structured Error Logging** — Replaces unformatted `console.error` calls across 13 server action and super-admin route files with structured logger calls (`log.error`) and Sentry error captures (`captureError`).
- **CSRF Double-Submit Documentation** — Clarifies the deliberate omission of `HttpOnly` on `__csrf_token` in `proxy.ts`, documenting reliance on double-submit header verification and nonce-based Content Security Policy.
- **Error String Internationalization** — Replaces hardcoded English error strings with localized `next-intl` translation keys and adds `tooManyRequests` translations across English, Spanish, and French catalogs.
- **Impersonation Safety** — Enables super-admin user impersonation backed by HMAC-signed cookies, auto-expiry, and instantaneous UI layout synchronization.
- **Defensive Deletion** — Implements fail-closed account deletion to securely cancel all active payment provider subscriptions before wiping user profiles and storage.

### 💳 Payments & Billing

- **Universal Payment Adapter** — Integrates Stripe, Polar, Lemon Squeezy, Dodo, and Creem via a single environment variable with retry-safe webhook idempotency.
- **Complex Billing Models** — Manages subscriptions, usage-based credits, one-time/lifetime purchases, and team seat entitlements natively.
- **Checkout Security** — Creates guest-safe checkout sessions, prevents external return targets via same-origin validation, and safely fulfills digital products via signed tokens.
- **Billing Transparency** — Features a high-fidelity billing dashboard to render tiered resource limits dynamically and manage lifetime access serialization.

### 🧠 AI & Intelligence

- **Universal AI Adapter** — Supports Gemini, OpenAI, Anthropic, and DeepSeek for high-quality chat, intent detection, and structured JSON outputs.
- **Google GenAI 2.5.0 Upgrade** — Integrated `@google/genai` v2.5.0 SDK, designating `gemini-3.5-flash` as primary chat model with robust custom schema mappings for legal page creation.
- **RAG & Knowledge Base** — Deploys a pgvector embedding pipeline (3072-dim) with cosine similarity and a super-admin managed document repository.
- **Embeddings Dimension Protection** — Standardized embedding processes on `gemini-embedding-2` yielding a stable 3072-dimensional vector footprint with explicit runtime boundaries and zero pgvector dimension pollution.
- **Universal AI Voice Adapter** — Supports swappable text-to-speech (TTS) and speech-to-text (STT) services via ElevenLabs and Murf AI with request-time key resolution and integrated SSRF guards for immersive voice conversations in over 29 languages.
- **Autonomous Support** — Includes an AI chat widget with 100+ language support, lazy conversation creation, and seamless escalation to human support queues via Supabase Realtime.

### 🏢 Platform Features

- **Organizations & Multi-Tenancy** — Provides full organization RBAC with owner, admin, and member roles alongside tier-based project management limits and invite systems.
- **Universal Email Adapter** — Wraps SendGrid, Resend, Postmark, and Brevo into zero-code adapters featuring 13 localized transactional React Email templates.
- **Universal Analytics Adapter** — Supports 9 analytics providers (including Mixpanel, PostHog, Plausible) in a consent-gated, CSP-compliant architecture.
- **Affiliate System** — Drives growth via built-in referral tracking with IP hashing, cookie-based attribution, and atomic payout management.

### 🛡️ OWASP Top 10 (2025) — Full Compliance

- ✅ **A01 — Broken Access Control** — Block SSRF via `lib/security/ssrf.ts` with 25+ unit tests
- ✅ **A02 — Security Misconfiguration** — Validate env at build-time; run 9 HTTP header tests
- ✅ **A03 — Supply Chain** — Run `npm run security:audit` in CI; maintain CycloneDX SBOM and Dependabot
- ✅ **A04 — Cryptographic Failures** — `lib/security/crypto.ts` replaces all `Math.random()` in server code
- ✅ **A05 — SSRF** — Audit LLM prompt injection; defense-in-depth via `ssrf.ts`
- ✅ **A06 — Insecure Design** — Maintain STRIDE threat model with 6 abuse case scenarios
- ✅ **A07 — Auth Failures** — Provide password strength meter and universal MFA across all vectors
- ✅ **A08 — Data Integrity** — Use SRI hashes on CDN scripts and verify all `JSON.parse()` calls
- ✅ **A09 — Logging & Alerting** — Maintain append-only `auth_events` with `logAuthEvent()` and brute-force detection
- ✅ **A10 — Exceptional Conditions** — Enforce fail-closed MFA, production fail-closed rate limiting, payment timeout handling, and graceful shutdown

---

## 🏗️ Technical Stack

| Category        | Technology                                              | Version |
| :-------------- | :------------------------------------------------------ | :------ |
| Framework       | Next.js (App Router, RSC)                               | 16+     |
| Language        | TypeScript (Strict Mode)                                | 6+      |
| Styling         | Tailwind CSS                                            | 4+      |
| Components      | shadcn/ui                                               | Latest  |
| Animation       | motion/react (LazyMotion)                               | Latest  |
| Database        | PostgreSQL (Supabase)                                   | Latest  |
| ORM             | Drizzle ORM                                             | Latest  |
| Auth            | Supabase Auth                                           | Latest  |
| Payments        | Stripe / Polar / LS / Dodo / Creem                      | Latest  |
| Analytics       | Universal Adapter (9 providers)                         | Latest  |
| AI              | Universal Adapter (Gemini, OpenAI, Anthropic, DeepSeek) | Latest  |
| Voice           | Universal Adapter (ElevenLabs, Murf AI)                 | Latest  |
| Vector Search   | pgvector                                                | 0.7.x   |
| Embeddings      | `gemini-embedding-2-preview`                            | Latest  |
| Docs            | Fumadocs                                                | Latest  |
| Validation      | Zod                                                     | Latest  |
| Forms           | React Hook Form                                         | Latest  |
| Rate Limiting   | Upstash Redis                                           | Latest  |
| Background Jobs | Upstash QStash + Trigger.dev                            | Latest  |
| Testing         | Vitest (Unit) + Playwright (E2E)                        | Latest  |
| API Docs        | OpenAPI 3.0.3 + Scalar                                  | Latest  |

---

## 🔧 Role Terminology

| Role          | Scope        | DB Value        | Description                            |
| :------------ | :----------- | :-------------- | :------------------------------------- |
| `super-admin` | Platform     | `'super-admin'` | Global owner — distinct from org roles |
| `super-admin` | Organization | Org membership  | Org-level super-admin                  |
| `member`      | Organization | Org membership  | Standard org member                    |
| `owner`       | Organization | Org membership  | Org creator, full ownership            |
| `user`        | Platform     | Default         | Standard authenticated user            |

> ⚠️ Platform `super-admin` uses hyphenated format (`super-admin`, not `super_admin`). All RLS, code, and docs use this consistently.

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:alap@vibe44.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
