# AI Agent Marketing Prompts — AgentNative × Scale with Alap

> 10 copy-paste-ready prompts for AI agents. Each prompt is self-contained with full product intelligence. Pair with the system prompt provided separately.

---

## Prompt 1 — High-Conversion Landing Page Copy with Direct-Response Architecture

```
You are writing the complete landing page copy for **AgentNative** by **Scale with Alap** (scalewithalap.com/agentnative). This is a one-time-purchase, production-grade SaaS/AI tool boilerplate — NOT a template. Built on Next.js 16 + Supabase + Universal Payment Adapter.

**Brand identity:**
- Brand: Scale with Alap (scalewithalap.com)
- Creator: Alap Putatunda
- Social networks: @scalewithalap (X, YouTube, LinkedIn, Instagram, Threads, TikTok, Facebook)
- Email: hi@scalewithalap.com
- Voice: Bold, direct, founder-to-founder. Zero buzzwords. Every claim backed by a specific technical detail or dollar figure.

**Product positioning:**
AgentNative is a "production-grade SaaS engine" — the complete infrastructure layer your product runs on. It is NOT a landing page template. It eliminates 480+ hours of infrastructure engineering so founders can write product code from hour one.

**VERIFIED FEATURE SET (use ALL of these — they are real, shipped features):**

1. **Universal Payment Adapter** — 5 providers (Stripe, Polar, Lemon Squeezy, Dodo, Creem) swappable via a single env var (`PAYMENT_PROVIDER=polar`). Strategy pattern architecture. Zero code changes on swap. Webhook idempotency via `webhook_logs` table. HMAC-SHA256 signature verification. Guest checkout (buy without account). Seat-based billing (per-org). Subscription cancellation with AlertDialog + "Canceling" badge + period-end banner. Atomic credit deduction with PostgreSQL `FOR UPDATE` row locking. Independent billing toggles for credits and seats.

2. **Glassmorphism 2.0 Design System** — Crystal surfaces (`bg-white/5 backdrop-blur-2xl border-white/10`). GlowCard component (animated shine, mesh gradient, colored glow). Spring animations via `motion/react` (`stiffness: 50`, staggered fade-ins, LazyMotion for ~85KB bundle savings). Bento Grid layouts (8-column responsive). Tri-font typography: Host Grotesk (headings) + DM Sans (body) + JetBrains Mono (data/code). OKLCH color system (perceptually uniform). Split-screen auth UI (50/50 `AuthBranding` + testimonial carousel). Floating Label Inputs on all forms. Emoji Loader system (spinning ⏳). 57 shadcn/ui components (you own the code).

3. **AI Chat + RAG Knowledge Base** — Gemini 2.5 Flash Lite powering 100+ language support (detects input language, responds in kind). AI intent classification via `classifyIntent()` — detects escalation, confirmation, priority in any language at `temperature: 0`. RAG pipeline: `text-embedding-004` + pgvector (768-dimensional vectors, cosine similarity). Admin-managed knowledge base with Markdown editor + embedding management. Lazy conversation creation (DB record on first message, not widget open). Guest access (no auth required). Message deduplication (client-side + event IDs).

4. **ElevenLabs Voice Chat** — `eleven_multilingual_v2` TTS (29+ languages) + `scribe_v1` STT. Web Audio API playback (cross-browser). Available to unauthenticated guests. localStorage persistence for guest conversations.

5. **Agent-Native Architecture** — 100/100 machine readability score. `.agent/skills/` (3 SKILL.md files: backend, frontend design system, i18n). `.agent/workflows/` (14 step-by-step playbooks: add-feature, add-api-route, add-ui-component, add-payment-provider, add-email-template, add-locale, add-oauth-provider, database-migration, debugging, security-audit, testing, deploy, remove-org-feature, remove-mock-data). Works with Cursor, Windsurf, Trae, Gemini CLI, Claude Code, GitHub Copilot, Google Antigravity, OpenAI Codex, Jules. Token cost per edit: ~800 vs ~20,000 for traditional repos.

6. **Enterprise Security from Day 1** — RLS on all 28 database tables. Edge rate limiting with Upstash Redis + circuit breaker (auto IP ban after 5 violations). HMAC-SHA256 webhook verification across all 5 payment providers. Nonce-based CSP with `strict-dynamic`. CSRF double-submit cookie with future-timestamp guard + `csrfFetch()` auto-injection. Zod validation on every API boundary. 20+ composite database indexes matching actual query patterns. Cursor-based pagination (max 100). Sentry PII opt-in (GDPR-safe by default). Published OWASP security audit — zero critical vulnerabilities.

7. **AI Legal Compliance Engine** — Gemini-powered Privacy Policies (GDPR, CCPA, PIPEDA), Terms of Service, Refund Policies. Version-controlled in database. `user_legal_consents` table tracks consent. `publishLegalDocument()` wrapped in `db.transaction()` for atomicity. Saves $2K–$5K in legal fees.

8. **Multi-Tenancy + RBAC** — Organizations with Owner/Admin/Member roles. Email invitations with acceptance flow. Context switching between personal and org contexts. Configurable member limits per subscription tier. Seat billing dependency (auto-disabled when orgs disabled). Feature flags: `config.features.organizations` and `config.features.projects` independently toggleable.

9. **9-Provider Analytics Adapter** — DataFast (default), GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel Analytics, Vemetric. Swap via `NEXT_PUBLIC_ANALYTICS_PROVIDER` env var. 10 event helpers (`trackSignup()`, `trackPurchase()`, etc.). NPM SDK integration (PostHog, Mixpanel — no CDN script injection). Token validation on all provider keys. PII protection (`trackSignup()` excludes email). SSR safety guard.

10. **Admin Dashboard (14 modules)** — Users (search, metrics, roles, org hierarchy badges, deletion via Admin API, super-admin shielding), Organizations, Contact Submissions, Support Queue (ticketing + AI conversation monitoring), Knowledge Base UI (CRUD + Markdown editor + embeddings), System Health (real-time service status), Audit Trail (`activity_logs` with 36 typed actions), User Impersonation (cookie-based, 1hr auto-expiry, `getEffectiveUserId()` read/write isolation), Blog CMS (CRUD + SEO fields + tags + publishing workflow), Legal Generator, Affiliate Manager, Webhook Logs, Activity Logs. Waitlist management.

11. **Affiliate & Referral System** — `affiliates` table with unique referral codes. `referrals` table linking clicks to signups/purchases. `affiliate_payouts` with status tracking. GDPR IP anonymization (SHA-256 hashing). Feature flag gated.

12. **Universal Email Adapter** — 2 providers (Postmark / Resend) via `EMAIL_PROVIDER` env var. 6 i18n-ready React Email templates (welcome, password-reset, subscription-confirmed, payment-receipt, trial-expiring, contact-notification). Batch processing (Postmark chunks at 500). XSS-safe templates. Dynamic pricing in emails (resolve plan names from config).

13. **i18n** — 3 languages (EN/ES/FR) via next-intl. 14 domain sub-modules, 40+ namespaces. Cookie-based locale detection (no URL prefix). Automated validation scripts for discrepancy detection. 100% locale key parity across all sub-modules.

14. **Developer Tools** — API Key Management (scopes, rate limits, usage tracking). OpenAPI 3.0.3 + Scalar interactive docs. Health endpoint (`/api/health`). Multi-step onboarding wizard. Global Enter key accessibility with `CornerDownLeft` indicators. TypeScript strict mode (zero `any`). Drizzle ORM (type-safe SQL). CI build gating (lint + type-check before build).

15. **Testing** — 466 unit tests across 43 test files (Vitest). 6 Playwright E2E test suites (auth, admin, billing, checkout, org invites, account deletion). CI pipeline gating.

**Pricing (one-time, no subscriptions, ever):**
- 🔥 Starter: $247 (was $405, save 39%) — 1 dev seat, unlimited projects, 6mo support
- ⭐ Growth: $667 (was $1,215, save 45%) — 5 dev seats ($133/dev), 9mo priority support — MOST POPULAR
- 💸 Agency: $1,087 (was $2,225, save 51%) — 12 dev seats ($91/dev), 12mo priority support, dedicated RM — HIGHEST VALUE
- All tiers: Full source code, lifetime updates, commercial rights, white-label rights, all features included
- "Seat" = anyone who accesses/edits/views uncompiled source code. End users are unlimited and free.

**ROI math:**
- Total component value: $8,800+ → Starter price $247 = 97.2% off
- Growth: 5 devs × 480 hrs saved = 2,400 hrs recovered at $0.28/hr
- Agency Arbitrage: Sell one $5K client project → license paid 5x over. 12 seats × $8K avg monthly output × 3 weeks saved = $288K/yr recovered capacity.
- DIY cost: 8 weeks × 40 hrs × $150/hr = $48,000 in developer time

**Target audiences:**
1. Solo founders & indie hackers — need production infrastructure on Day 1
2. Agencies & consultancies — white-label, unlimited projects, swap payment providers per client
3. Small teams (2-5 devs) — skip infrastructure sprint, AI-readable architecture for team consistency

**Competitors:**
- ShipFast ($199): Stripe-only, no AI, no orgs, no design system, no security audit, no agent architecture
- Supastarter (€299+): Similar provider count but lacks RAG pipeline, voice chat, legal generator, affiliate engine, 9-provider analytics, agent architecture
- LaunchFast ($249): Stripe-only, no AI, no orgs, basic UI, no security audit
- DIY: $0 upfront, $48K+ in time cost, 8+ weeks before product code

**Tech stack:**
Next.js 16 (App Router, RSC) | TypeScript 5 (Strict) | Tailwind CSS v4 | shadcn/ui (57 components) | motion/react (LazyMotion) | Supabase (PostgreSQL 15) | Drizzle ORM | Supabase Auth | 5 Payment Providers | 2 Email Providers | Gemini 2.5 Flash Lite | pgvector | ElevenLabs | Upstash Redis + QStash | Trigger.dev | Sentry | Zod | next-intl | OpenAPI 3.0.3 + Scalar | oRPC | Vitest + Playwright

**License model:**
Commercial Source Code License. Unlimited deployments. Seat-based constraint only. No royalties. No per-project fees. Full commercial rights. White-label rights included. Cannot resell/redistribute the source code itself.

---

**DELIVERABLE:**

Write the COMPLETE landing page copy in the following structure. Every section should be production-ready — a developer should be able to build the page directly from your output.

**Page sections to write (FULL copy for each):**

1. **Pre-Headline Qualifier Strip** — Small banner qualifying the buyer, repelling the wrong one.

2. **Hero Section** — Headline addressing core pain (infrastructure time sink). Sub-headline positioning as "SaaS engine, not a template." Two CTAs: "See the Code" + "Buy Now — from $247." Supporting stat: "480+ hours pre-built." Proof strip below CTAs (tests, security audit, payment providers, agent readability, one-time purchase).

3. **The Problem (Agitation)** — Detailed week-by-week breakdown of DIY SaaS build pain. Week 1-2: Auth (5 methods). Week 3-4: Payments (webhooks, idempotency, migration risk). Week 5-6: Admin + security. Week 7-8: AI features (if you even get there). "By week 8, you still haven't written YOUR product." Include the $48,000 cost calculation.

4. **The Solution (AgentNative Introduction)** — "What if all of that was done — on Day 1?" Position as SaaS engine, not template.

5. **Problems We Solve (6-column table)** — Payment lock-in, generic UI, legal costs, no AI integration, security afterthought, AI dev tool hallucination. Include real costs and specific AgentNative solutions with technical details.

6. **Who This Is For (3 personas)** — Solo founders, agencies, small teams. Each with specific use case, features they'd leverage, and value proposition.

7. **Feature Deep-Dives (6 cards)** — Universal Payment Adapter, Glassmorphism 2.0, AI + RAG + Voice, Enterprise Security, Agent-Native Architecture, Admin Dashboard. Each with technical specifics and business impact.

8. **Competitive Comparison Table** — AgentNative vs ShipFast vs Supastarter vs LaunchFast vs DIY. 15+ feature rows. Honest, data-backed.

9. **ROI / Value Breakdown** — Component-by-component market value table totaling $8,800+. Per-developer cost math. Agency arbitrage math.

10. **Pricing Section** — 3 tiers with all details. Growth framed as rational choice. Agency Arbitrage callout. "What is a Seat?" explainer.

11. **FAQ / Objection Handling (10+ questions)** — Switch payment providers? Just another template? Security? AI tools? Developer seat? Don't need AI? Supabase lock-in? Code quality? Bug fixes? Agency licensing?

12. **Risk Reversal** — Full transparency before purchase (docs available pre-purchase). Published security audit. 7-day material dispute window.

13. **Final CTA** — 3 closing lines with different psychological triggers: logical case ($72K vs $667), competitive case (shipping speed), identity case (who you are as a builder).

14. **Footer Trust Bar** — OWASP audit, 466 tests, 5 payment providers, 100/100 agent readability, full docs pre-purchase.

15. **A/B Test Variants** — 3 hero headline variants and 3 sub-headline variants for testing.

**Format:** Markdown with clear section headers. Bold key phrases. Include [PLACEHOLDER] tags for dynamic/social proof content. Target: 3,500–4,500 words.
```

---

## Prompt 2 — Programmatic SEO Content Strategy & 25 Blog Post Outlines

```
Create a complete SEO content strategy for **scalewithalap.com** to drive organic traffic to **AgentNative** — a one-time-purchase ($247–$1,087) Next.js 16 SaaS boilerplate with 5 payment providers, Gemini AI chat (100+ languages), RAG pipeline (pgvector, 768-dim), ElevenLabs voice (29+ languages), 28-table RLS security, 14 agent workflow playbooks, 9 analytics providers, multi-tenancy RBAC, affiliate system, AI legal generator, 466 unit tests + 6 E2E suites. Target buyer: developers, solo founders, agencies.

**DELIVERABLE — 4 parts:**

**Part 1: Keyword Clusters (6 clusters, 10 keywords each = 60 total)**
1. **Transactional** — Ready to buy ("best Next.js SaaS boilerplate 2026", "ShipFast alternative with AI")
2. **Comparison** — Comparing options ("ShipFast vs Supastarter", "Next.js boilerplate comparison 2026")
3. **Problem-aware** — Know they need infrastructure ("how to add Stripe to Next.js", "Next.js authentication setup")
4. **Solution-aware** — Know boilerplates exist ("SaaS starter kit with AI chat", "boilerplate with multi-tenancy RBAC")
5. **Educational** — Broader dev traffic top-of-funnel ("Next.js 16 App Router tutorial", "pgvector RAG setup guide", "Supabase RLS best practices")
6. **AI-Dev** — Agent-native niche ("AI coding assistant architecture", "SKILL.md for AI agents", "machine-readable codebase design")

For each keyword: estimated search volume (low/mid/high), difficulty estimate, target AgentNative feature connection, content format recommendation.

**Part 2: 25 Blog Post Outlines**
- 6 comparison posts (AgentNative vs each competitor + roundup)
- 6 tutorial posts (educational, keyword-targeted, naturally lead to AgentNative)
- 5 "best of" listicle posts ("Best SaaS Boilerplates 2026", "Best Next.js Starter Kits with AI")
- 4 thought leadership posts ("Why Agent-Readable Architecture Matters", "The Death of Payment Vendor Lock-in")
- 4 product deep-dives ("How We Built a 5-Provider Payment Adapter", "100/100 Machine Readability Score: What It Means")

For each: SEO title (60 chars), primary + 3 secondary keywords, search intent, word count target, H2/H3 outline (6-8 sections), internal linking strategy, CTA placement strategy, unique angle.

**Part 3: 4-Month Content Calendar**
Map 25 posts to a publishing schedule (2/week). Transactional + comparison first (fastest to revenue). Educational for long-term compound SEO. Include social distribution plan per post.

**Part 4: Technical SEO Audit Additions**
AgentNative already includes: `generatePageMetadata()` for 25+ pages, JSON-LD schemas (Organization, WebSite, Product, FAQ), automated `sitemap.ts` and `robots.ts`, OpenGraph images, Twitter cards, `config.app.seo.keywords` centralized source. List additional technical SEO actions needed for the blog and marketing site.

All keyword research should be realistic estimates. Flag uncertainty. No vanity keywords with zero purchase intent.
```

---

## Prompt 3 — 30-Day Social Media Content Calendar (Multi-Platform)

```
Create a 30-day social media content calendar for **AgentNative** by **Scale with Alap**. Platforms: X/Twitter (@scalewithalap), LinkedIn, YouTube Shorts, Instagram Reels, TikTok, Threads, Facebook.

**Product facts for content (all verified — use exact numbers):**
- 5 payment providers swappable via 1 env var (Stripe, Polar, Lemon Squeezy, Dodo, Creem)
- 100+ language AI chat (Gemini 2.5 Flash Lite) with intent classification
- RAG pipeline: pgvector + text-embedding-004. 768-dim vectors. Cosine similarity search.
- ElevenLabs voice chat in 29+ languages (TTS + STT). Guest access.
- 28 database tables with RLS policies on every single one
- 14 agent workflow playbooks + 3 SKILL.md files
- 100/100 AI machine readability score (~800 tokens/edit vs ~20,000 traditional)
- 57 shadcn/ui components. Glassmorphism 2.0 (OKLCH, tri-font, spring physics, GlowCard).
- 9 analytics providers swappable via env var
- 466 unit tests (43 files, Vitest) + 6 Playwright E2E suites
- One-time purchase: $247 / $667 / $1,087. Lifetime updates. Unlimited deployments.
- Enterprise security: OWASP audit, zero critical vulnerabilities. Published transparency report.
- AI Legal Generator saves $2K–$5K in legal fees
- Guest checkout, affiliate system, multi-tenancy RBAC, seat-based billing
- Rebrand in 5 minutes via `lib/config.ts`
- Next.js 16 + Supabase + TypeScript 5 Strict + Drizzle ORM + Tailwind v4

**Content pillars (rotate daily):**
1. **Product demo clips** — Screen recordings (15-60 sec) showing specific features
2. **"Did you know?" technical facts** — Single-feature deep dives with code snippets
3. **Builder stories** — "I built [X] in [Y] hours using AgentNative" frameworks
4. **Competitive positioning** — Direct, fact-based comparisons (tasteful, not petty)
5. **Behind-the-scenes** — Architecture decisions, why X over Y, build process
6. **Educational** — "How to [task] in Next.js 16" → naturally leads to AgentNative
7. **Engagement bait** — Polls, hot takes, "what would you build?" questions

**For each day provide:**
- Platform(s) to post on
- Content type (text post, carousel, video script, thread, poll)
- Hook (first line, under 10 words, scroll-stopping)
- Full copy or video script (platform-optimized length)
- CTA
- Hashtags (5 max, relevant)
- Best posting time

**Platform rules:**
- X/Twitter: 280 chars max for singles; threads up to 5 tweets for deep dives
- LinkedIn: Professional tone, 1,300 chars optimal, aggressive line breaks
- YouTube Shorts / Reels / TikTok: 30-60 sec scripts with [SHOW: ...] and [SAY: ...] visual cues
- Threads: Casual, conversational, story-driven
- Facebook: Community-oriented, slightly longer form

**Engagement strategy:** 3+ engagement-bait posts/week (polls, hot takes, questions) for algorithmic favor. Include 2 "controversy" posts that challenge conventional dev wisdom.

Output as a structured calendar table. Every post should be ready to publish.
```

---

## Prompt 4 — 5 Detailed Case Studies / Customer Story Frameworks

```
Create 5 detailed case study templates for **AgentNative** by Scale with Alap. These are realistic hypothetical scenarios publishable as "What you could build" content, designed to swap in real customer data when available.

**Product capabilities (verified features):**
Full SaaS boilerplate: Next.js 16, Supabase, 5 payment providers (swap via env var), Gemini AI chat (100+ languages), RAG (pgvector 768-dim), ElevenLabs voice (29+ languages), 28-table RLS, RBAC multi-tenancy, affiliate system, admin dashboard (14 modules), AI legal generator, 9 analytics providers, 466 tests, 6 E2E suites, 100/100 machine readability, 14 workflow playbooks, 3 SKILL.md files. Rebrand in 5 minutes via `lib/config.ts`. Guest checkout. Seat-based billing. One-time purchase: $247–$1,087. White-label rights included. Unlimited deployments.

**Case Study 1: Solo Founder — "From Zero to $5K MRR in 6 Weeks"**
- Persona: Indie hacker building an AI customer support tool for e-commerce stores
- Journey: Idea → config change → core feature dev → launch → first 50 paying customers
- Features leveraged: Gemini AI chat (100+ languages — serves multilingual e-commerce), RAG pipeline (product FAQ knowledge base), guest checkout, usage-based credits, Glassmorphism UI (premium positioning), landing page sections (hero + pricing + FAQ)
- Before/After: Without AgentNative (estimated 12 weeks + $18K dev cost) vs with (2 weeks, $247)
- Key metrics: Time to first revenue, MRR growth rate, infrastructure cost savings

**Case Study 2: Dev Agency — "White-Labeling 6 Client Projects on One License"**
- Persona: 5-person dev agency in Eastern Europe
- Problem: Each client project requires 2-3 months of infrastructure before feature work
- Solution: Agency tier ($1,087 / 12 seats). Rebrand per client via `lib/config.ts`. Swap payment providers per client's market (Stripe for US, Polar for EU, Creem for global tax compliance).
- Features: White-label, Universal Payment Adapter, multi-tenancy (client's customers get org features), admin dashboard (hand over to client with impersonation demo), affiliate system (client's referral program built-in)
- ROI: 6 projects × $10K avg = $60K revenue on $1,087 investment. 3 weeks saved per project = 18 weeks recovered = $135K in capacity

**Case Study 3: Funded Startup Team — "Skipping the Infrastructure Sprint to Hit Demo Day"**
- Persona: 4-dev YC-batch startup with 3 months to demo day
- Problem: Spent first 6 weeks of previous startup building auth, payments, admin — ran out of runway before product-market fit
- Solution: Growth tier ($667 / 5 seats). Went straight to core product development from Day 1.
- Features: Full auth stack (email, OAuth, magic links, passkeys, MFA), RBAC multi-tenancy, agent workflows (AI assistants follow codebase patterns — 4 devs write consistent code), CI pipeline (lint + type-check gating), 466 tests as safety net
- Key metrics: 6 weeks saved, $45K dev cost avoided, shipped demo-ready product in 4 weeks vs estimated 10

**Case Study 4: Non-Technical Founder — "I Shipped a SaaS Using Only AI Coding Assistants"**
- Persona: Marketing consultant who can't write code but uses Cursor and Claude Code daily
- Problem: AI coding assistants hallucinate constantly — invent table names, use wrong patterns, generate code that breaks the build
- Solution: AgentNative's 100/100 machine readability. SKILL.md files give AI full architectural context. 14 workflow playbooks provide step-by-step instructions AI can follow exactly.
- Features: Agent-native architecture, `/add-feature` workflow, `/add-api-route` workflow, `/add-ui-component` workflow. ~800 token cost per edit = fast, cheap, accurate AI generations.
- Key metric: Zero hallucination rate. Every AI-generated feature follows established patterns. Non-technical founder shipped a working SaaS in 3 weeks.

**Case Study 5: Enterprise B2B — "The Security Audit That Closed a $75K Annual Contract"**
- Persona: B2B SaaS targeting healthcare compliance companies
- Problem: Enterprise prospect demanded SOC 2 readiness documentation and a security audit before signing. Previous boilerplate had zero security documentation.
- Solution: AgentNative's published OWASP security audit (zero critical vulnerabilities). Enterprise-grade defaults immediately demonstrable.
- Features: RLS on 29 tables (data isolation for multi-tenant healthcare clients), edge rate limiting + circuit breaker (DDoS protection), HMAC-SHA256 webhook verification, CSP headers (XSS prevention), CSRF protection, Zod validation on all boundaries, Sentry PII opt-in (GDPR/HIPAA awareness), cursor-based pagination (no memory exhaustion)
- Key metric: Security audit PDF presented in sales call → prospect signed within 2 weeks. Competitor lost the deal because they couldn't produce equivalent documentation.

**For each case study provide:**
1. Headline (benefit-driven, includes a specific number and timeframe)
2. Executive Summary (2 sentences)
3. The Situation (2-3 paragraphs — set the scene)
4. The Challenge (specific, technical, emotionally resonant)
5. The Solution (features mapped directly to problems with technical specifics)
6. The Results (4-5 specific metrics with exact numbers)
7. Pull Quote (one compelling sentence the "customer" would say)
8. Lessons Learned (2-3 takeaways for the reader)
9. Call-to-Action (link to AgentNative pricing)

Format: Publishable blog posts, 1,200-1,800 words each. Tone: Documentary-style, data-heavy, engineer-credible. No marketing fluff — the specificity IS the persuasion.
```

---

## Prompt 5 — 7-Email Automated Nurture Sequence (Lead → Customer)

```
Write a 7-email automated nurture sequence for **AgentNative** by **Scale with Alap**. Target: developers/founders who signed up for the waitlist or downloaded a lead magnet but haven't purchased.

**Product context:**
- One-time purchase SaaS boilerplate: $247 (Starter/1 seat), $667 (Growth/5 seats), $1,087 (Agency/12 seats)
- Next.js 16 + Supabase + 5 payment providers (swap via env var) + Gemini AI Chat (100+ languages) + RAG pipeline (pgvector 768-dim) + ElevenLabs voice (29+ languages) + 28-table RLS + 14 agent workflows + 3 SKILL.md files + 9 analytics providers + multi-tenancy RBAC + affiliate system + AI legal generator
- 466 unit tests + 6 E2E suites + CI build gating + published OWASP audit (zero critical)
- 100/100 AI machine readability score
- Competitors: ShipFast (Stripe-only, no AI, no orgs), Supastarter (lacks RAG, voice, legal gen, affiliates, 9-provider analytics, agent architecture), LaunchFast (Stripe-only, basic)

**Sequence:**

**Email 1 — Welcome + Positioning (Day 0, immediate)**
- 3 subject line A/B variants
- Position against "boilerplate fatigue" — most boilerplates ship Stripe + login page, then abandon you
- Introduce the "SaaS engine" frame — complete infrastructure layer, not a template
- Single CTA: Watch 2-minute overview or read architecture docs

**Email 2 — The $48,000 Problem (Day 2)**
- Open with the math: 8 weeks × 40 hrs × $150/hr = $48,000 in infrastructure dev time that has nothing to do with your product
- Week-by-week breakdown of what kills momentum (auth → payments → admin → security → AI)
- Position AgentNative as the structural solution, not a shortcut
- CTA: See the full feature comparison table

**Email 3 — Payment Vendor Lock-in (Day 4)**
- Pain story: "You launched on Stripe. 6 months in, you need Merchant of Record tax handling for EU expansion. Migration estimate: 50+ engineering hours."
- Introduce Universal Payment Adapter — 5 providers, one env var, zero code changes
- Code snippet: `PAYMENT_PROVIDER=polar # Was "stripe" — done.`
- CTA: Read the payment architecture doc

**Email 4 — The AI Infrastructure Moat (Day 7)**
- Frame AI as infrastructure, not a gimmick — it's the operational backbone of modern SaaS
- Specifics: Gemini 2.5 Flash Lite (100+ langs), `text-embedding-004` + pgvector (768-dim RAG), ElevenLabs voice (29+ langs TTS/STT), AI intent classification, lazy creation, guest access
- "Building this from scratch = 2-4 weeks and $9,000+ in dev time. It's included on Day 1."
- CTA: See the AI & Voice docs

**Email 5 — Security as a Revenue Enabler (Day 10)**
- Frame: "43% of cyberattacks target small businesses. Your enterprise prospects will ask for a security audit. Do you have one?"
- Security stack: RLS on 29 tables, edge rate limiting + circuit breaker, HMAC-SHA256 webhooks, nonce-based CSP with `strict-dynamic`, CSRF double-submit cookie, Zod on all boundaries
- "AgentNative passed a comprehensive OWASP security audit with zero critical vulnerabilities. That's a PDF you can present to close enterprise deals."
- CTA: Read the full security audit report

**Email 6 — The ROI Breakdown (Day 13)**
- Pure math. No emotion. Numbers only.
- Component value table: Auth $500+ / Payments $2K+ / AI+RAG $1.5K+ / Voice $800+ / Admin+CMS $1K+ / Security Audit $3K+ / Total $8,800+ → You pay $247 (97.2% off)
- Growth tier: 5 devs × 480 hrs = 2,400 hrs at $0.28/hr
- Agency arbitrage: One $5K project → license paid 5× over
- CTA: Buy now (direct pricing link)

**Email 7 — Final Push + Objection Killer (Day 16)**
- Handle top 3 objections with data:
  1. "I can build this myself" → At $150/hr, the payment adapter alone = $6K and 50+ hours. AI chat integration = $9K and 2-4 weeks. Total infrastructure = $48K.
  2. "What about updates?" → Lifetime updates. CHANGELOG shows active development. Every bug fix ships to your copy.
  3. "I'm locked into the code structure" → You own the source. 57 shadcn/ui components to modify. Agent workflows mean your AI assistant already understands the architecture. TypeScript strict mode means the compiler catches breaking changes.
- Urgency mechanism (launch pricing, limited bonus, or early-bird deadline)
- CTA: Buy now with tier comparison

**For each email provide:** 3 subject line A/B variants, preview text (40 chars), full body copy (under 400 words), CTA button text, P.S. line with secondary hook. Tone: direct, technical, founder-to-founder — CTO explaining to CTO why this is the rational economic decision.
```

---

## Prompt 6 — 5 YouTube Video Scripts (Full Production)

```
Write 5 complete YouTube video scripts for **Scale with Alap** channel promoting **AgentNative**. Each: 5-8 minutes, optimized for retention (hooks, pattern interrupts, open loops).

**Channel positioning:** Technical founder sharing systems, tools, and strategies for building scalable SaaS businesses with AI leverage.

**Video 1: "I Built a Full SaaS in 48 Hours — Here's Every Step"**
- Format: Speed-build documentary. Show the full journey.
- Hook (0-5s): "This SaaS has payments, AI chat in 100+ languages, a 14-module admin dashboard, and it passed an enterprise security audit. I built it in 48 hours. Here's every step."
- Structure: `git clone` → `npm install` → rebrand `lib/config.ts` (5 mins) → choose payment provider (1 env var) → configure AI chat → deploy to Vercel → first test transaction → admin dashboard tour → AI chat demo in multiple languages
- Key moments: env var swap demo, AI chat responding in Hindi/Japanese/Arabic, admin impersonation feature, security audit PDF reveal
- Pattern interrupts: 3 throughout (cost counter overlay, competitor comparison flash, "but wait" moment)

**Video 2: "5 Payment Providers, 1 Line of Code — How We Killed Vendor Lock-in"**
- Format: Technical deep-dive with live demo
- Hook: "The average SaaS changes payment providers at least once in 3 years. Traditional migration: 50+ hours. Watch me do it in 10 seconds."
- Content: Demo the `PAYMENT_PROVIDER` env var swap live. Explain Strategy Pattern. Show each provider's webhook handler. Business case for Merchant of Record (Polar, LemonSqueezy, Dodo, Creem) vs tax-handling yourself (Stripe). Show webhook idempotency, guest checkout, seat billing.
- CTA: Link to payment architecture docs

**Video 3: "Your AI Coding Assistant Is Lying to You (Here's the Fix)"**
- Format: Educational / thought leadership (high shareability)
- Hook: "Your AI coding assistant is hallucinating because it doesn't understand your architecture. And it's costing you hours every week. Here's the fix."
- Problem: AI tools read random files, guess table names, invent patterns, generate code that breaks builds
- Solution: Show `.agent/skills/` directory. Explain SKILL.md concept. Live demo: AI assistant reads SKILL file → generates correct code first try. Show the token efficiency: ~800 vs ~20,000. 100/100 machine readability score.
- Broader insight: Agent-native architecture is becoming a competitive moat. Teams that adopt it ship 3-5x faster.

**Video 4: "The $8,800 SaaS Stack You Can Buy for $247"**
- Format: Value breakdown / "what's inside the box"
- Hook: "If you built this SaaS stack yourself, you'd pay $8,800+ for the enterprise modules alone. Let me show you what's inside."
- Walk through each component with equivalent market pricing: Auth ($500+) → Payments ($2K+) → AI+RAG ($1.5K+) → Voice ($800+) → Admin+CMS ($1K+) → Security ($3K+). Brief demo of each as mentioned.
- Close with pricing tiers and per-developer math.

**Video 5: "AgentNative vs ShipFast vs Supastarter — The Real Comparison"**
- Format: Comparison/review (high search intent keyword target)
- Hook: "I compared the 3 most popular Next.js SaaS boilerplates. One has 15+ features the others don't. Here's the data."
- Structure: Feature comparison table on-screen. Each feature explained for WHY it matters (not just checkmarks). Be genuinely fair — acknowledge where ShipFast is simpler for ultra-basic needs, where Supastarter is solid.
- Key differentiators: AI infrastructure (RAG, voice, legal gen), agent-native architecture (unique), 5-provider payment adapter, 9-provider analytics, affiliate engine, published security audit
- CTA: Links to all 3 products

**For each video:** Title (SEO-optimized, under 60 chars), thumbnail concept (text overlay + visual), description (first 2 lines above "Show more"), 10 tags, full script with timestamps and visual cues [SCREEN:] [B-ROLL:] [FACE CAM:], 3 pattern interrupts (specific), end screen strategy.
```

---

## Prompt 7 — Competitor Teardown & Strategic Positioning Document

```
Create a comprehensive competitive analysis and positioning document for **AgentNative** ($247–$1,087 one-time) vs:

1. **ShipFast** by Marc Lou — $199 one-time (shipfa.st)
2. **Supastarter** — €299+ (supastarter.dev)
3. **LaunchFast** — $249 one-time (launchfa.st)
4. **Makerkit** — $299+ (makerkit.dev)
5. **DIY from scratch** — $0 upfront, massive time cost

**AgentNative's verified feature matrix:**

| Category | Feature | AgentNative Detail |
|---|---|---|
| Payments | 5 providers | Stripe, Polar, LemonSqueezy, Dodo, Creem — swap via env var, strategy pattern |
| AI Chat | Gemini 2.5 Flash Lite | 100+ languages, intent classification, lazy creation, guest access |
| RAG | pgvector + text-embedding-004 | 768-dim, cosine similarity, admin-managed knowledge base |
| Voice | ElevenLabs TTS/STT | 29+ languages, Web Audio API, guest access |
| Design | Glassmorphism 2.0 | OKLCH, tri-font, spring physics, GlowCard, 57 shadcn/ui components |
| Security | 28-table RLS + OWASP audit | Edge rate limiting, circuit breaker, CSP, CSRF, HMAC, Zod — zero critical vulns |
| Auth | 5 methods + MFA/passkeys | Email, OAuth (5 providers), magic links, passkeys/WebAuthn, TOTP MFA |
| Multi-tenancy | Full RBAC | Owner/Admin/Member, seat billing, email invitations, context switching |
| Affiliates | Built-in system | Click tracking, conversion attribution, payout management, GDPR IP anonymization |
| Legal | AI generator | Gemini-powered Privacy Policy, ToS, Refund Policy — version-controlled |
| Admin | 14 modules | Users, Orgs, KB, Tickets, Conversations, Health, Blog CMS, Legal, Affiliates, Webhooks, Logs, Impersonation |
| Tests | 466 unit + 6 E2E | Vitest + Playwright, CI build gating |
| Agent arch | 100/100 readability | 3 SKILL.md + 14 workflows, ~800 tokens/edit |
| Analytics | 9 providers | DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric |
| Email | 2 providers | Postmark/Resend adapter, 6 i18n React Email templates |
| i18n | 3 languages | EN/ES/FR, 14 sub-modules, 40+ namespaces, validation scripts |

**Deliverable (ALL sections required):**

1. **Feature-by-feature comparison matrix** — ✅/⚠️/❌ for every feature across all 6 options. Research competitor feature lists from their websites.
2. **Positioning statement** — "For [target], who [need], AgentNative is [category] that [benefit]. Unlike [competitors], AgentNative [differentiator]."
3. **Messaging hierarchy** — Primary message, 3 supporting messages, proof points for each.
4. **Objection-response matrix** — 12 objections with data-driven responses.
5. **Sales enablement one-pager** — Single-page reference for handling competitive questions on calls.
6. **"Why NOT AgentNative" honest assessment** — Where competitors are a better fit (builds credibility).
7. **Win/loss scenario matrix** — 5 scenarios where AgentNative wins and 3 where it doesn't, with reasoning.

Be data-driven, brutally honest. No marketing spin. Every claim must trace to a specific feature or metric.
```

---

## Prompt 8 — Affiliate Program Marketing Kit & Recruitment Strategy

```
AgentNative includes a built-in affiliate system with click tracking (`affiliates` table), conversion attribution (`referrals` table), and payout management (`affiliate_payouts`). Design the complete affiliate marketing program.

**Product context:**
- One-time purchase (NOT subscription): $247 Starter, $667 Growth, $1,087 Agency
- Target buyer: developers, founders, agencies
- Key selling points: 5 payment providers, AI chat in 100+ languages, OWASP security audit, agent-native architecture, one-time purchase with lifetime updates, 28-table RLS, 14 workflows

**Deliverable — 5 sections:**

**1. Commission Model Design**
- Recommend 3 commission structures (flat %, tiered %, hybrid) with pros/cons for a $247–$1,087 one-time purchase product
- Optimal cookie duration with justification
- Payout thresholds and methods
- Specific commission rates per tier with affiliate earnings math

**2. Affiliate Program Landing Page Copy**
- Headline, sub-headline, "Why promote AgentNative?" section with earnings math ("10 Growth sales/month = $X"), how it works (3 steps), 8-question FAQ, application CTA

**3. Affiliate Onboarding Email Sequence (3 emails)**
- E1: Welcome + dashboard setup + first steps
- E2: Top 5 promotion strategies with templates
- E3: 30-day check-in + optimization tips + earnings milestones

**4. Swipe File (12 promotional assets)**
- 3 tweet/thread templates
- 3 email templates (for affiliates to send their audiences)
- 2 blog post intro paragraphs
- 2 YouTube video description blurbs
- 2 LinkedIn post templates
- All with [BRACKET] placeholders for personalization

**5. Affiliate Recruitment Strategy**
- 10 specific communities/platforms to find ideal affiliates
- Cold outreach DM template (3 variants: dev influencer, newsletter creator, YouTube creator)
- Qualification criteria (who to recruit and who to reject)
- Activation timeline (first 90 days playbook)

Base recommendations on industry benchmarks for one-time-purchase developer tools in the $200–$1,100 range.
```

---

## Prompt 9 — High-Conversion Sales Page with Objection Handling

```
Write a long-form, direct-response sales page for **AgentNative** by **Scale with Alap**. This is the FINAL page before checkout — the visitor already knows what a SaaS boilerplate is and is comparing options. Goal: eliminate every remaining objection and drive purchase.

**Format:** Long-form sales letter. 3,500+ words. No generic copy. Every paragraph builds desire, handles an objection, or proves a claim.

**Product data to use (ALL verified):**
- 5 payment providers (Stripe, Polar, LemonSqueezy, Dodo, Creem) — swap via env var, zero code changes
- Gemini AI Chat — 100+ languages, intent classification, RAG pipeline (pgvector 768-dim), ElevenLabs voice (29+ langs TTS/STT)
- Enterprise security — 28-table RLS, edge rate limiting + circuit breaker, HMAC-SHA256, CSP nonce, CSRF, Zod validation. OWASP audit: zero critical vulns.
- Agent-native architecture — 100/100 readability, 3 SKILL.md, 14 workflows. ~800 tokens/edit. Works with Cursor, Windsurf, Claude Code, Gemini CLI, Copilot.
- Admin dashboard — 14 modules + impersonation + blog CMS + legal generator + affiliate manager
- Multi-tenancy — RBAC (Owner/Admin/Member), seat billing, email invitations
- Design — Glassmorphism 2.0, 57 shadcn/ui, OKLCH, tri-font, spring physics, GlowCard
- Testing — 466 unit tests + 6 E2E + CI gating
- Pricing: $247 Starter (1 seat) / $667 Growth (5 seats, $133/dev) / $1,087 Agency (12 seats, $91/dev)
- All tiers: Full source, lifetime updates, commercial rights, unlimited deployments, white-label
- Component value: $8,800+ → $247 = 97.2% off. DIY cost: $48,000 (8 weeks × 40hrs × $150/hr)

**Page structure:**

1. **Pre-Headline Qualifier** — "For developers tired of rebuilding auth, payments, and admin panels from scratch."

2. **3 Headline Variants** — Each with a specific number and timeframe. Test-ready.

3. **The Problem (Agitation)** — Week-by-week DIY SaaS journey (Week 1-2: Auth, Week 3-4: Payments, Week 5-6: Admin+Security, Week 7-8: AI if lucky). "$48,000 in dev time. By week 8, zero lines of YOUR product."

4. **The Solution** — "What if all of that was done on Day 1?" SaaS engine framing.

5. **Value Stack** — Feature-by-feature with standalone market values. Build the "pile" to $8,800+ before revealing the price.

6. **Proof Stack** — 466 tests, OWASP audit, 28-table RLS, 14 workflows, 3 languages, CI gating, active CHANGELOG.

7. **"Who This Is NOT For"** — Disqualify bad fits to build credibility. "If you only need Stripe + login page, use ShipFast for $199."

8. **Objection Crusher (15 FAQs)** — Handle EVERY possible objection: switching providers, "just a template", security, AI tools, dev seat definition, don't need AI, Supabase lock-in, code quality, learning curve, agency licensing, support level, bug policy, customization, internationalization needs, data ownership.

9. **Pricing with Framing** — 3 tiers. Growth as rational choice. Agency Arbitrage math.

10. **Risk Reversal** — Full architectural docs available pre-purchase. Published security audit pre-purchase. 7-day material dispute window.

11. **3 Final CTAs** — Logical case ($72K vs $667), competitive case (shipping speed), identity case (who you are as a builder).

Write complete, production-ready copy. Dense, specific, zero filler. Short paragraphs, subheadings every 3-4 graf, bold key phrases. Format for web.
```

---

## Prompt 10 — 10-Part Blog Series: "Building a SaaS Empire with AI Leverage"

```
Create a detailed outline and full draft plan for a 10-part blog series titled **"Building a SaaS Empire with AI Leverage"** for the Scale with Alap blog (scalewithalap.com/blog). Each post naturally demonstrates AgentNative's capabilities without being a direct sales pitch — the product is the proof, not the subject.

**Series concept:** A technical founder's playbook for building, launching, and scaling SaaS businesses using modern AI tools, automation, and systematic infrastructure. Each post teaches a real concept and uses AgentNative as the implementation example.

**Post 1: "The $48,000 Infrastructure Tax Every SaaS Founder Pays (And How to Eliminate It)"**
- Concept: The true cost of building SaaS infrastructure from scratch
- AgentNative tie-in: Real cost calculation (8 weeks × 40hrs × $150/hr), the "SaaS engine" approach
- Target keyword: "SaaS development cost", "SaaS boilerplate ROI"

**Post 2: "Why Your AI Coding Assistant Keeps Breaking Your Code"**
- Concept: Machine-readable architecture as a competitive advantage
- AgentNative tie-in: SKILL.md files, 14 workflows, 100/100 readability score, ~800 tokens/edit
- Target keyword: "AI coding assistant", "agent-native architecture"

**Post 3: "The Death of Payment Vendor Lock-in: Strategy Pattern Architecture for SaaS"**
- Concept: How the Strategy Pattern eliminates provider coupling
- AgentNative tie-in: Universal Payment Adapter, 5 providers, env var swapping, webhook idempotency
- Target keyword: "Stripe alternative", "payment provider migration"

**Post 4: "Security-First SaaS: 29 Tables, Zero Trust, Zero Critical Vulnerabilities"**
- Concept: Why security is a revenue enabler, not a cost center
- AgentNative tie-in: RLS on every table, circuit breaker, HMAC webhooks, CSP, CSRF, OWASP audit
- Target keyword: "SaaS security best practices", "Row Level Security PostgreSQL"

**Post 5: "How to Add AI Chat in 100+ Languages to Any SaaS (Without Building From Scratch)"**
- Concept: Building multilingual AI support as infrastructure
- AgentNative tie-in: Gemini integration, RAG pipeline, ElevenLabs voice, intent classification
- Target keyword: "AI chatbot SaaS", "multilingual AI support"

**Post 6: "The One-File Rebrand: How Configuration-Driven Architecture Enables Agency Scale"**
- Concept: Why agencies need config-driven codebases, not custom builds
- AgentNative tie-in: `lib/config.ts`, white-labeling, per-client payment provider swapping
- Target keyword: "white label SaaS", "SaaS for agencies"

**Post 7: "9 Analytics Providers, One Interface: Building a Universal Adapter"**
- Concept: The Universal Adapter pattern applied to analytics
- AgentNative tie-in: 9-provider analytics adapter, NPM SDK vs CDN injection, PII protection
- Target keyword: "analytics adapter pattern", "SaaS analytics setup"

**Post 8: "From $2K Legal Fees to $0: AI-Generated Compliance Documents for SaaS"**
- Concept: How AI is disrupting legal document generation for startups
- AgentNative tie-in: Gemini-powered legal generator, version control, consent tracking
- Target keyword: "AI legal documents SaaS", "privacy policy generator"

**Post 9: "466 Tests Later: The Testing Architecture That Lets Small Teams Ship Without Fear"**
- Concept: Testing strategy for SaaS boilerplates — what to test, what to skip
- AgentNative tie-in: 466 unit tests, 6 E2E suites, CI build gating, Vitest + Playwright
- Target keyword: "SaaS testing strategy", "Next.js testing setup"

**Post 10: "The Agency Arbitrage: How One License Generates $288K/Year in Recovered Capacity"**
- Concept: The economics of reusable SaaS infrastructure for agencies
- AgentNative tie-in: Agency tier ROI math, seat-based licensing, unlimited deployments
- Target keyword: "SaaS boilerplate for agencies", "dev agency productivity"

**For each post provide:**
1. SEO title (under 60 chars) + 3 secondary keywords
2. Search intent (informational/commercial/transactional)
3. Target word count (1,500-3,000)
4. Full H2/H3 outline (8-12 sections)
5. Key data points to include (from AgentNative's verified features)
6. Internal linking strategy (to other posts in series + AgentNative landing/pricing page)
7. CTA placement plan (where to naturally mention AgentNative)
8. Social distribution angle (which platform, what hook)
9. Estimated time to rank (based on keyword difficulty)
10. Unique angle (what makes this better than existing content on the topic)

Also provide: Series publishing schedule (2/week over 5 weeks), cross-linking architecture between all 10 posts, and a series landing page outline that collects email signups.
```

---

> **Usage:** Copy-paste any prompt directly into your AI agent. Each prompt is self-contained with all product data needed — no context switching required. The system prompt you've configured handles tone and format. These prompts are designed for Claude, ChatGPT, Gemini, or any capable LLM.
