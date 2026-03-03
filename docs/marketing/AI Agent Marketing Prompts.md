# AI Agent Marketing Prompts — AgentNative × Scale with Alap

> 10 production-ready marketing prompts for AI agents. Each prompt is self-contained — no external context required. Structured using 2026 prompting best practices: 5-component architecture (Role → Context → Task → Constraints → Output Format), critical information at boundaries, positive framing, and strategic simplicity.

---

## Prompt 1 — High-Conversion Landing Page Copy

```
<role>
You are a world-class direct-response copywriter who specializes in developer tools and B2B SaaS. You write copy that converts technical founders — people who detect and reject marketing fluff instantly. Every sentence earns its place with a specific number, technical detail, or dollar figure.
</role>

<context>
PRODUCT: AgentNative by Scale with Alap (scalewithalap.com)
CATEGORY: Production-grade SaaS boilerplate — NOT a template. The complete infrastructure layer your product runs on.
PRICING: One-time purchase (no subscriptions, ever):
  - 🔥 Starter: $247 (was $405, save 39%) — 1 dev seat, unlimited projects, 6mo support
  - ⭐ Growth: $667 (was $1,215, save 45%) — 5 dev seats ($133/dev), 9mo priority support — BEST SELLER
  - 💸 Agency: $1,087 (was $2,225, save 51%) — 12 dev seats ($91/dev), 12mo priority support, dedicated RM — BEST VALUE
  - All tiers: Full source code, lifetime updates, commercial rights, white-label rights, every feature included.
  - "Seat" = anyone who accesses/edits/views uncompiled source code. End users are unlimited and free.

BRAND:
  - Creator: Alap Putatunda
  - Social: @scalewithalap (X, YouTube, LinkedIn, Instagram, Threads, TikTok, Facebook)
  - Email: hi@scalewithalap.com
  - Voice: Bold, direct, founder-to-founder. Zero buzzwords. Technical precision.

TECH STACK: Next.js 16 (App Router, RSC) | TypeScript 5 (Strict) | Tailwind CSS v4 | shadcn/ui (57 components) | motion/react (LazyMotion) | Supabase (PostgreSQL 15) | Drizzle ORM | Supabase Auth | 5 Payment Providers | 2 Email Providers | Gemini 2.5 Flash Lite | pgvector | ElevenLabs | Upstash Redis + QStash | Trigger.dev | Sentry | Zod | next-intl | OpenAPI 3.0.3 + Scalar | oRPC | Vitest + Playwright

VERIFIED FEATURE SET (all shipped, production-ready):

1. Universal Payment Adapter — 5 providers (Stripe, Polar, Lemon Squeezy, Dodo, Creem) swappable via single env var. Strategy pattern. Zero code changes on swap. Webhook idempotency via `webhook_logs`. HMAC-SHA256 verification. Guest checkout. Seat-based billing. Atomic credit deduction with PostgreSQL `FOR UPDATE` row locking. Independent billing toggles.

2. Glassmorphism 2.0 Design System — Crystal surfaces (`bg-white/5 backdrop-blur-2xl border-white/10`). GlowCard (animated shine, mesh gradient, colored glow). Spring animations via `motion/react` (stiffness: 50, staggered, LazyMotion ~85KB savings). Bento Grid (8-column responsive). Tri-font: Host Grotesk + DM Sans + JetBrains Mono. OKLCH color system. Split-screen auth (50/50). Floating Label Inputs. Emoji Loader (spinning ⏳). 57 shadcn/ui components (owned, not npm).

3. AI Chat + RAG Knowledge Base — Gemini 2.5 Flash Lite (100+ languages, responds in detected language). Intent classification via `classifyIntent()` at temperature: 0. RAG: `text-embedding-004` + pgvector (768-dim, cosine similarity). Admin knowledge base with Markdown + embeddings. Lazy conversation creation. Guest access. Message deduplication.

4. ElevenLabs Voice Chat — `eleven_multilingual_v2` TTS (29+ languages) + `scribe_v1` STT. Web Audio API. Guest access. localStorage persistence.

5. Agent-Native Architecture — 100/100 machine readability score. 3 SKILL.md files (backend, frontend, i18n). 14 workflow playbooks. Compatible with Cursor, Windsurf, Trae, Gemini CLI, Claude Code, GitHub Copilot, Google Antigravity, OpenAI Codex, Jules. ~800 tokens/edit vs ~20,000 traditional.

6. Enterprise Security — RLS on all 29 tables. Edge rate limiting (Upstash Redis) + circuit breaker (auto IP ban after 5 violations). HMAC-SHA256 webhooks across all 5 providers. Nonce-based CSP with `strict-dynamic`. CSRF double-submit cookie. Zod validation on every boundary. 20+ composite indexes. Cursor-based pagination (max 100). Sentry PII opt-in (GDPR-safe). Published OWASP audit — zero critical vulnerabilities. SSRF protection. Crypto security (zero `Math.random()` server-side).

7. AI Legal Generator — Gemini-powered Privacy Policies (GDPR, CCPA, PIPEDA), Terms of Service, Refund Policies. Version-controlled in database. `user_legal_consents` consent tracking. Atomic `db.transaction()`. Saves $2K–$5K in legal fees.

8. Multi-Tenancy + RBAC — Organizations with Owner/Admin/Member roles. Email invitations. Context switching (personal ↔ org). Configurable member limits per tier. Seat billing auto-disables when orgs disabled. Feature flags: `config.features.organizations` and `config.features.projects` independently toggleable.

9. 9-Provider Analytics Adapter — DataFast (default), GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel Analytics, Vemetric. Swap via env var. 10 event helpers. NPM SDK integration (no CDN scripts). Token validation. PII protection. SSR safety guard.

10. Admin Dashboard (14 modules) — Users, Organizations, Contacts, Support Queue, Knowledge Base, System Health, Audit Trail (36 typed actions), User Impersonation (cookie-based, 1hr auto-expiry, read/write isolation), Blog CMS, Legal Generator, Affiliate Manager, Webhook Logs, Activity Logs, Security Dashboard. Waitlist management.

11. Affiliate & Referral System — Unique referral codes. Click → signup → purchase attribution. Payout tracking. GDPR IP anonymization (SHA-256). Feature-flag gated.

12. Universal Email Adapter — Postmark / Resend via env var. 6 i18n-ready React Email templates. Batch processing (Postmark: 500 chunks). XSS-safe. Dynamic pricing in emails from config.

13. i18n — 3 languages (EN/ES/FR) via next-intl. 14 sub-modules, 40+ namespaces. Cookie-based locale. Automated validation scripts. 100% key parity.

14. Developer Tools — API Key Management (scopes, rate limits, usage tracking). OpenAPI 3.0.3 + Scalar docs. Health endpoint. Multi-step onboarding wizard. Enter key accessibility. TypeScript strict (zero `any`). Drizzle ORM. CI build gating.

15. Testing — 466 unit tests (43 files, Vitest). 6 Playwright E2E suites (auth, admin, billing, checkout, org invites, account deletion). CI pipeline gating.

ROI MATH:
  - Component value: $8,800+ → Starter $247 = 97.2% off
  - Growth: 5 devs × 480 hrs saved = 2,400 hrs at $0.28/hr
  - Agency Arbitrage: 1 client project at $5K = license paid 5× over. 12 seats × $8K avg monthly × 3 weeks saved = $288K/yr recovered capacity.
  - DIY cost: 8 weeks × 40 hrs × $150/hr = $48,000

COMPETITORS:
  - ShipFast ($199): Stripe-only, no AI, no orgs, no design system, no security audit, no agent architecture
  - Supastarter (€299+): Similar provider count, lacks RAG, voice, legal gen, affiliate engine, 9-provider analytics, agent architecture
  - LaunchFast ($249): Stripe-only, no AI, no orgs, basic UI, no security audit

LICENSE: Commercial Source Code License. Unlimited deployments. Seat-based. No royalties. Full commercial + white-label rights. Cannot resell/redistribute source code.
</context>

<task>
Write the COMPLETE landing page copy in the structure below. Every section must be production-ready — a developer builds the page directly from your output.

Page sections (write FULL copy for each):
1. Pre-Headline Qualifier Strip — Banner qualifying the buyer, repelling wrong fits.
2. Hero Section — Headline (core pain: infrastructure time). Sub-headline ("SaaS engine, not template"). Two CTAs: "See the Code" + "Buy Now — from $247." Stat: "480+ hours pre-built." Proof strip (tests, audit, providers, agent score, one-time).
3. The Problem (Agitation) — Week-by-week DIY breakdown: Week 1-2 Auth, Week 3-4 Payments, Week 5-6 Admin+Security, Week 7-8 AI. Include $48,000 calculation.
4. The Solution — "What if all of that was done — on Day 1?" SaaS engine framing.
5. Problems We Solve (6-column table) — Payment lock-in, generic UI, legal costs, no AI, security afterthought, AI hallucination. Real costs + specific solutions.
6. Who This Is For (3 personas) — Solo founders, agencies, small teams. Use case + features + value prop each.
7. Feature Deep-Dives (6 cards) — Payment Adapter, Glassmorphism 2.0, AI+RAG+Voice, Security, Agent Architecture, Admin Dashboard. Technical specifics + business impact.
8. Competitive Comparison Table — vs ShipFast, Supastarter, LaunchFast, DIY. 15+ rows.
9. ROI / Value Breakdown — Component market values totaling $8,800+. Per-dev math. Agency arbitrage.
10. Pricing Section — 3 tiers. Growth as rational choice. Agency Arbitrage callout. "What is a Seat?" explainer.
11. FAQ / Objection Handling (10+ questions) — Provider switching, "just a template?", security, AI tools, seat definition, no AI need, Supabase lock-in, code quality, bug fixes, agency licensing.
12. Risk Reversal — Docs pre-purchase. Published security audit. 7-day material dispute window.
13. Final CTA — 3 closing lines: logical ($72K vs $667), competitive (shipping speed), identity (builder identity).
14. Footer Trust Bar — OWASP audit, 466 tests, 5 providers, 100/100 agent readability, full docs pre-purchase.
15. A/B Test Variants — 3 hero headlines + 3 sub-headlines.
</task>

<constraints>
- Use ONLY verified features and numbers from the context above. Invent nothing.
- Bold key phrases. Short paragraphs. Subheadings every 3-4 paragraphs.
- Include [PLACEHOLDER] tags for dynamic/social proof content.
- Target: 3,500–4,500 words.
- Tone: founder-to-founder. Technical precision. Zero buzzwords.
</constraints>

<output_format>
Markdown with clear section headers. Production-ready copy for each section numbered 1–15.
</output_format>
```

---

## Prompt 2 — Programmatic SEO Content Strategy & 25 Blog Post Outlines

```
<role>
You are a technical SEO strategist who specializes in developer tools. You understand search intent, keyword difficulty, and content architecture for B2B SaaS products targeting developers, founders, and agencies.
</role>

<context>
PRODUCT: AgentNative — one-time-purchase ($247–$1,087) Next.js 16 SaaS boilerplate.
CAPABILITIES: 5 payment providers (swap via env var), Gemini AI chat (100+ languages), RAG pipeline (pgvector 768-dim), ElevenLabs voice (29+ languages), 29-table RLS security, 14 agent workflow playbooks, 9 analytics providers, multi-tenancy RBAC, affiliate system, AI legal generator, 466 unit tests + 6 E2E suites, 100/100 machine readability.
TARGET BUYER: Developers, solo founders, agencies.
COMPETITORS: ShipFast ($199, Stripe-only), Supastarter (€299+), LaunchFast ($249, Stripe-only), Makerkit ($299+).
EXISTING SEO: `generatePageMetadata()` for 25+ pages, JSON-LD (Organization, WebSite, Product, FAQ), automated `sitemap.ts`/`robots.ts`, OpenGraph, Twitter cards, `config.app.seo.keywords`.
</context>

<task>
Create a 4-part SEO content strategy:

Part 1: Keyword Clusters (6 clusters × 10 keywords = 60 total)
  1. Transactional — ready to buy
  2. Comparison — comparing options
  3. Problem-aware — know they need infrastructure
  4. Solution-aware — know boilerplates exist
  5. Educational — broader dev traffic (top-of-funnel)
  6. AI-Dev — agent-native niche
  For each: estimated volume (low/mid/high), difficulty, target feature, content format.

Part 2: 25 Blog Post Outlines
  - 6 comparison posts | 6 tutorial posts | 5 "best of" listicles | 4 thought leadership | 4 product deep-dives
  For each: SEO title (60 chars), primary + 3 secondary keywords, search intent, word count, H2/H3 outline (6-8 sections), internal linking, CTA placement, unique angle.

Part 3: 4-Month Content Calendar
  Map 25 posts to 2/week schedule. Transactional + comparison first. Social distribution per post.

Part 4: Technical SEO Additions
  List additional technical SEO actions needed beyond existing infrastructure.
</task>

<constraints>
- Keyword estimates must be realistic. Flag uncertainty explicitly.
- Zero vanity keywords with no purchase intent.
- Every post must naturally connect to a specific AgentNative feature.
- Include all 6 differentiators: AI (RAG, voice, legal gen), agent architecture, 5-provider payments, 9-provider analytics, affiliate engine, published security audit.
</constraints>

<output_format>
Structured markdown with tables for keyword clusters, detailed outlines for each post, calendar table, and numbered technical SEO checklist.
</output_format>
```

---

## Prompt 3 — 30-Day Social Media Content Calendar (Multi-Platform)

```
<role>
You are a social media strategist for developer tools. You create platform-native content that drives technical credibility and product awareness. You understand algorithm mechanics for X/Twitter, LinkedIn, YouTube Shorts, Instagram Reels, TikTok, Threads, and Facebook.
</role>

<context>
BRAND: AgentNative by Scale with Alap (@scalewithalap on all platforms).
PRICING: One-time: $247 / $667 / $1,087. Lifetime updates. Unlimited deployments.

VERIFIED CONTENT HOOKS (use exact numbers):
  - 5 payment providers swappable via 1 env var
  - 100+ language AI chat (Gemini 2.5 Flash Lite) with intent classification
  - RAG pipeline: pgvector + text-embedding-004 (768-dim, cosine similarity)
  - ElevenLabs voice: 29+ languages (TTS + STT), guest access
  - 29 database tables with RLS on every one
  - 14 agent workflow playbooks + 3 SKILL.md files
  - 100/100 AI machine readability (~800 tokens/edit vs ~20,000 traditional)
  - 57 shadcn/ui components, Glassmorphism 2.0 (OKLCH, tri-font, spring physics, GlowCard)
  - 9 analytics providers swappable via env var
  - 466 unit tests (43 files) + 6 E2E suites (Playwright)
  - OWASP audit: zero critical vulnerabilities
  - AI legal generator saves $2K–$5K
  - Guest checkout, affiliate system, multi-tenancy RBAC, seat-based billing
  - Rebrand in 5 minutes via `lib/config.ts`
  - Next.js 16 + Supabase + TypeScript 5 Strict + Drizzle ORM + Tailwind v4

CONTENT PILLARS (rotate daily):
  1. Product demos (15-60 sec screen recordings)
  2. "Did you know?" technical facts with code snippets
  3. Builder stories ("I built X in Y hours" frameworks)
  4. Competitive positioning (fact-based, not petty)
  5. Behind-the-scenes (architecture decisions, why X over Y)
  6. Educational ("How to [task] in Next.js 16" → leads to AgentNative)
  7. Engagement (polls, hot takes, "what would you build?")
</context>

<task>
Create a 30-day content calendar. For each day provide:
  - Platform(s)
  - Content type (text, carousel, video script, thread, poll)
  - Hook (first line, under 10 words, scroll-stopping)
  - Full copy or video script (platform-optimized length)
  - CTA
  - Hashtags (5 max)
  - Best posting time

Platform rules:
  - X/Twitter: 280 chars singles; threads up to 5 tweets for deep dives
  - LinkedIn: Professional, 1,300 chars optimal, aggressive line breaks
  - YouTube Shorts / Reels / TikTok: 30-60 sec scripts with [SHOW:] and [SAY:] cues
  - Threads: Casual, conversational, story-driven
  - Facebook: Community-oriented, slightly longer
</task>

<constraints>
- 3+ engagement-bait posts per week for algorithmic reach.
- Include 2 "controversy" posts challenging conventional dev wisdom.
- Every post must be ready to publish without editing.
- Use only verified product data from context. Invent nothing.
</constraints>

<output_format>
Structured calendar table. Each day is a self-contained content brief.
</output_format>
```

---

## Prompt 4 — 5 Detailed Case Study Frameworks

```
<role>
You are a B2B case study writer with deep technical knowledge. You write documentary-style narratives where specificity IS the persuasion — the more precise the technical details, the more credible the story. You never use generic marketing language.
</role>

<context>
AgentNative ($247–$1,087 one-time) is a Next.js 16 SaaS boilerplate with:
  - 5 payment providers (swap via env var), Gemini AI chat (100+ languages), RAG (pgvector 768-dim), ElevenLabs voice (29+ languages), 29-table RLS, RBAC multi-tenancy, affiliate system, 14-module admin dashboard, AI legal generator, 9 analytics providers, 466 tests + 6 E2E suites, 100/100 machine readability, 14 workflow playbooks, 3 SKILL.md files.
  - Rebrand in 5 minutes via `lib/config.ts`. Guest checkout. Seat-based billing.
  - White-label rights. Unlimited deployments. Lifetime updates.
</context>

<task>
Create 5 hypothetical case studies. These are "What you could build" frameworks — designed to swap in real customer data when available.

Case Study 1: Solo Founder — "From Zero to $5K MRR in 6 Weeks"
  Indie hacker building AI customer support for e-commerce. Features: Gemini chat (100+ langs), RAG, guest checkout, credits, Glassmorphism UI. Before: 12 weeks + $18K. After: 2 weeks + $247.

Case Study 2: Dev Agency — "White-Labeling 6 Client Projects on One License"
  5-person agency. Agency tier ($1,087/12 seats). Rebrand per client. Swap providers per market (Stripe US, Polar EU, Creem global). ROI: 6 projects × $10K = $60K on $1,087.

Case Study 3: Funded Startup — "Skipping Infrastructure Sprint to Hit Demo Day"
  4-dev YC startup. Growth tier ($667/5 seats). Full auth stack + RBAC + agent workflows + CI pipeline + 466 tests. Shipped demo in 4 weeks vs 10.

Case Study 4: Non-Technical Founder — "Shipped a SaaS Using Only AI Coding Assistants"
  Marketing consultant using Cursor + Claude Code. 100/100 machine readability. SKILL.md + 14 workflows. ~800 tokens/edit. Zero hallucination rate.

Case Study 5: Enterprise B2B — "The Security Audit That Closed a $75K Contract"
  B2B SaaS targeting healthcare. OWASP audit (zero critical). RLS on 29 tables. Edge rate limiting + circuit breaker. HMAC webhooks. CSP, CSRF, Zod. Competitor lost deal — no security docs.

For each case study provide:
  1. Headline (benefit-driven, specific number + timeframe)
  2. Executive Summary (2 sentences)
  3. The Situation (2-3 paragraphs)
  4. The Challenge (specific, technical, emotionally resonant)
  5. The Solution (features mapped to problems with technical details)
  6. The Results (4-5 metrics with exact numbers)
  7. Pull Quote (one compelling sentence)
  8. Lessons Learned (2-3 takeaways)
  9. Call-to-Action (pricing link)
</task>

<constraints>
- 1,200–1,800 words each.
- Documentary-style, data-heavy, engineer-credible.
- Zero marketing fluff — specificity IS the persuasion.
- All technical claims must trace to verified features in context.
</constraints>

<output_format>
5 publishable blog-format case studies in markdown. Each follows the 9-part structure above.
</output_format>
```

---

## Prompt 5 — 7-Email Automated Nurture Sequence

```
<role>
You are a conversion-focused email copywriter who writes for technical audiences. Your tone is CTO-to-CTO — direct, specific, math-heavy. Every email advances a single argument and ends with one clear action.
</role>

<context>
PRODUCT: AgentNative by Scale with Alap.
PRICING: One-time: $247 (Starter/1 seat), $667 (Growth/5 seats), $1,087 (Agency/12 seats).
STACK: Next.js 16 + Supabase + 5 payment providers + Gemini AI (100+ languages) + RAG (pgvector 768-dim) + ElevenLabs voice (29+ languages) + 29-table RLS + 14 agent workflows + 3 SKILL.md + 9 analytics providers + multi-tenancy RBAC + affiliate system + AI legal generator.
TESTING: 466 unit tests + 6 E2E suites + CI build gating + OWASP audit (zero critical).
READABILITY: 100/100 AI machine readability score.
COMPETITORS: ShipFast (Stripe-only, no AI, no orgs), Supastarter (lacks RAG, voice, legal gen, affiliates, 9-provider analytics, agent arch), LaunchFast (Stripe-only, basic).
TARGET: Developers/founders on waitlist or lead magnet downloads who haven't purchased.
</context>

<task>
Write all 7 emails in full:

Email 1 — Welcome + Positioning (Day 0, immediate)
  3 subject line A/B variants. Position against "boilerplate fatigue." Introduce "SaaS engine" frame. CTA: Watch overview or read architecture docs.

Email 2 — The $48,000 Problem (Day 2)
  Math: 8 weeks × 40 hrs × $150/hr = $48,000. Week-by-week pain (auth → payments → admin → security → AI). CTA: Feature comparison table.

Email 3 — Payment Vendor Lock-in (Day 4)
  Pain story: launched on Stripe, need MoR for EU, 50+ hrs migration. Universal Payment Adapter — 5 providers, 1 env var. Code: `PAYMENT_PROVIDER=polar`. CTA: Payment architecture doc.

Email 4 — The AI Infrastructure Moat (Day 7)
  AI as infrastructure, not gimmick. Gemini (100+ langs), pgvector RAG (768-dim), ElevenLabs voice (29+ langs), intent classification, guest access. "Building this = 2-4 weeks + $9K. Included Day 1." CTA: AI & Voice docs.

Email 5 — Security as Revenue Enabler (Day 10)
  "43% of cyberattacks target small businesses." Security stack: 29-table RLS, edge rate limiting + circuit breaker, HMAC webhooks, CSP, CSRF, Zod. "OWASP audit, zero critical → PDF for enterprise sales." CTA: Security audit report.

Email 6 — The ROI Breakdown (Day 13)
  Pure math. Component values: Auth $500+ / Payments $2K+ / AI+RAG $1.5K+ / Voice $800+ / Admin+CMS $1K+ / Security $3K+ / Total $8,800+ → $247 (97.2% off). Growth: $0.28/hr. Agency arbitrage: 1 project at $5K → 5× ROI. CTA: Buy now.

Email 7 — Final Push + Objection Killer (Day 16)
  Top 3 objections with data: "Build myself" ($48K), "Updates?" (lifetime, active CHANGELOG), "Locked in?" (own source, 57 components, AI workflows, TypeScript strict). CTA: Buy with tier comparison.
</task>

<constraints>
- Each email under 400 words body.
- 3 subject line A/B variants per email.
- Preview text (40 chars) per email.
- CTA button text + P.S. line per email.
- Tone: direct, technical, founder-to-founder. Zero emotional manipulation.
</constraints>

<output_format>
7 emails sequentially. Each with: Subject variants, Preview text, Full body, CTA button, P.S. line.
</output_format>
```

---

## Prompt 6 — 5 YouTube Video Scripts

```
<role>
You are a YouTube scriptwriter for a technical founder's channel. You write scripts optimized for retention: hooks in 5 seconds, pattern interrupts every 90 seconds, open loops, and specific numbers over vague claims. Your audience is developers who will close the video the instant they detect fluff.
</role>

<context>
CHANNEL: Scale with Alap (@scalewithalap). Technical founder sharing systems, tools, strategies for building scalable SaaS with AI leverage.
PRODUCT: AgentNative — production-grade Next.js 16 SaaS boilerplate.
KEY NUMBERS: 5 payment providers (1 env var), 100+ language AI chat, 29+ language voice, 29-table RLS, 14 workflows, 3 SKILL.md, 466 tests, $247–$1,087 one-time, 100/100 machine readability, 9 analytics providers, $8,800+ component value.
</context>

<task>
Write 5 complete scripts (5-8 minutes each):

Video 1: "I Built a Full SaaS in 48 Hours — Here's Every Step"
  Speed-build documentary. Hook: "This SaaS has payments, AI chat in 100+ languages, a 14-module admin dashboard, and passed an enterprise security audit. 48 hours. Every step." Structure: clone → install → rebrand config (5 min) → payment env var → AI chat → deploy → first transaction → admin tour → AI demo in Hindi/Japanese/Arabic.

Video 2: "5 Payment Providers, 1 Line of Code"
  Technical deep-dive with live demo. Hook: "Average SaaS changes providers once in 3 years. Traditional migration: 50+ hours. Watch me do it in 10 seconds." Demo env var swap. Strategy Pattern. Each webhook handler. MoR business case. Guest checkout. Seat billing.

Video 3: "Your AI Coding Assistant Is Lying to You (Here's the Fix)"
  Educational / thought leadership. Hook: "Your AI coding assistant hallucinates because it doesn't understand your architecture. Here's the fix." Show `.agent/skills/`, SKILL.md concept, live demo (AI reads SKILL → correct code first try), token efficiency (~800 vs ~20,000).

Video 4: "The $8,800 SaaS Stack You Can Buy for $247"
  Value breakdown. Walk through: Auth ($500+) → Payments ($2K+) → AI+RAG ($1.5K+) → Voice ($800+) → Admin+CMS ($1K+) → Security ($3K+). Brief demo each. Close with tier pricing.

Video 5: "AgentNative vs ShipFast vs Supastarter — The Real Comparison"
  Comparison review. Feature table on-screen. Each feature explained for WHY it matters. Genuinely fair. Key differentiators: AI infra, agent architecture, 5-provider payments, 9-provider analytics, affiliate engine, published audit.
</task>

<constraints>
- Each script: Title (SEO, under 60 chars), thumbnail concept, description (first 2 lines), 10 tags.
- Full script with timestamps and visual cues: [SCREEN:] [B-ROLL:] [FACE CAM:]
- 3 pattern interrupts per video (specific, not generic).
- End screen strategy per video.
</constraints>

<output_format>
5 complete video scripts in markdown. Each as a self-contained production brief.
</output_format>
```

---

## Prompt 7 — Competitor Teardown & Strategic Positioning

```
<role>
You are a competitive intelligence analyst for B2B developer tools. You produce data-driven positioning documents — brutally honest, no marketing spin. Every claim traces to a specific feature or metric. You acknowledge competitor strengths where they exist.
</role>

<context>
AGENTNATIVE ($247–$1,087 one-time):
  Payments: 5 providers (Stripe, Polar, LS, Dodo, Creem) — strategy pattern, env var swap
  AI: Gemini 2.5 Flash Lite (100+ langs), pgvector RAG (768-dim), ElevenLabs voice (29+ langs), intent classification
  Design: Glassmorphism 2.0 (OKLCH, tri-font, spring physics, 57 shadcn/ui)
  Security: 29-table RLS, OWASP audit (zero critical), edge rate limiting + circuit breaker, HMAC, CSP, CSRF, Zod
  Auth: 5 methods + MFA/passkeys (email, OAuth, magic links, passkeys/WebAuthn, TOTP MFA)
  Orgs: Full RBAC (Owner/Admin/Member), seat billing, email invitations
  Affiliates: Click tracking, conversion attribution, payouts, GDPR IP anonymization
  Legal: AI-powered Privacy Policy, ToS, Refund Policy — version-controlled
  Admin: 14 modules (Users, Orgs, KB, Tickets, Conversations, Health, Blog CMS, Legal, Affiliates, Webhooks, Logs, Impersonation, Security Dashboard)
  Tests: 466 unit + 6 E2E, CI gating
  Agent: 100/100 readability, 3 SKILL.md + 14 workflows, ~800 tokens/edit
  Analytics: 9 providers (DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric)
  Email: 2 providers (Postmark/Resend), 6 i18n templates
  i18n: 3 languages, 14 sub-modules, 40+ namespaces

COMPETITORS:
  1. ShipFast by Marc Lou — $199 (shipfa.st)
  2. Supastarter — €299+ (supastarter.dev)
  3. LaunchFast — $249 (launchfa.st)
  4. Makerkit — $299+ (makerkit.dev)
  5. DIY from scratch — $0 upfront, massive time cost
</context>

<task>
Create a 7-section competitive analysis:
  1. Feature-by-feature comparison matrix — ✅/⚠️/❌ for every feature across all 6 options. Research competitor features from their websites.
  2. Positioning statement — "For [target], who [need], AgentNative is [category] that [benefit]. Unlike [competitors], AgentNative [differentiator]."
  3. Messaging hierarchy — Primary message, 3 supporting messages, proof points each.
  4. Objection-response matrix — 12 objections with data-driven responses.
  5. Sales enablement one-pager — Single-page reference for competitive questions.
  6. "Why NOT AgentNative" honest assessment — Where competitors are the better fit.
  7. Win/loss scenario matrix — 5 wins and 3 losses, with reasoning.
</task>

<constraints>
- Data-driven. Brutally honest. Zero marketing spin.
- Every claim traces to a specific feature or metric.
- Acknowledge competitor strengths genuinely.
- Research competitor feature lists from their actual websites.
</constraints>

<output_format>
7 numbered sections in markdown. Feature matrix as a table. Objections as a table. Win/loss as a table.
</output_format>
```

---

## Prompt 8 — Affiliate Program Marketing Kit & Recruitment Strategy

```
<role>
You are an affiliate program designer who specializes in one-time-purchase developer tools in the $200–$1,100 range. You base recommendations on industry benchmarks and economic modeling, not guesswork.
</role>

<context>
PRODUCT: AgentNative — built-in affiliate system with `affiliates` table (click tracking), `referrals` table (conversion attribution), `affiliate_payouts` (payout management). GDPR IP anonymization via SHA-256.
PRICING: One-time: $247 Starter, $667 Growth, $1,087 Agency.
TARGET BUYER: Developers, founders, agencies.
KEY SELLING POINTS: 5 payment providers, AI chat (100+ languages), OWASP security audit, agent-native architecture, one-time purchase with lifetime updates, 29-table RLS, 14 workflows.
</context>

<task>
Design the complete affiliate program in 5 sections:

1. Commission Model Design — 3 commission structures (flat %, tiered %, hybrid) with pros/cons. Optimal cookie duration. Payout thresholds/methods. Rates per tier with earnings math.

2. Affiliate Program Landing Page Copy — Headline, sub-headline, "Why promote AgentNative?", earnings math ("10 Growth sales/month = $X"), 3-step how-it-works, 8-question FAQ, application CTA.

3. Affiliate Onboarding Email Sequence (3 emails) — Welcome + setup, top 5 strategies with templates, 30-day check-in + optimization.

4. Swipe File (12 assets) — 3 tweet/thread templates, 3 email templates, 2 blog intros, 2 YouTube description blurbs, 2 LinkedIn posts. All with [BRACKET] placeholders.

5. Affiliate Recruitment Strategy — 10 communities/platforms. 3 cold outreach DM variants (dev influencer, newsletter, YouTuber). Qualification criteria. 90-day activation playbook.
</task>

<constraints>
- Base all recommendations on industry benchmarks for one-time $200–$1,100 developer tools.
- Include specific earnings math for each commission structure.
- Every promotional asset must be ready to use with minimal editing.
</constraints>

<output_format>
5 numbered sections in markdown. Commission model as comparison table. Swipe file with clear headers per asset type.
</output_format>
```

---

## Prompt 9 — High-Conversion Sales Page with Objection Handling

```
<role>
You are a direct-response copywriter specializing in high-consideration technical purchases. You write for the final decision moment — the visitor already knows what a SaaS boilerplate is, has compared options, and needs every remaining objection eliminated before checkout.
</role>

<context>
PRODUCT: AgentNative by Scale with Alap.
STAGE: Final page before checkout. Visitor is comparing options.

VERIFIED DATA:
  - 5 payment providers — swap via env var, zero code changes
  - Gemini AI Chat — 100+ languages, intent classification, RAG (pgvector 768-dim), ElevenLabs voice (29+ langs TTS/STT)
  - Enterprise security — 29-table RLS, edge rate limiting + circuit breaker, HMAC-SHA256, CSP nonce, CSRF, Zod. OWASP: zero critical.
  - Agent architecture — 100/100 readability, 3 SKILL.md, 14 workflows. ~800 tokens/edit. Works with Cursor, Windsurf, Claude Code, Gemini CLI, Copilot, Antigravity, Codex, Jules.
  - Admin dashboard — 14 modules + impersonation + blog CMS + legal generator + affiliate manager + security dashboard
  - Multi-tenancy — RBAC (Owner/Admin/Member), seat billing, email invitations
  - Design — Glassmorphism 2.0, 57 shadcn/ui, OKLCH, tri-font, spring physics, GlowCard
  - Testing — 466 unit tests + 6 E2E + CI gating
  - Pricing: $247 Starter (1 seat) / $667 Growth (5 seats, $133/dev) / $1,087 Agency (12 seats, $91/dev)
  - All tiers: Full source, lifetime updates, commercial rights, unlimited deployments, white-label
  - Component value: $8,800+ → $247 = 97.2% off. DIY cost: $48,000 (8 weeks × 40hrs × $150/hr)
</context>

<task>
Write long-form direct-response sales page:

1. Pre-Headline Qualifier
2. 3 Headline Variants (specific number + timeframe, test-ready)
3. The Problem (week-by-week DIY agitation + $48K math)
4. The Solution ("What if done on Day 1?" — SaaS engine framing)
5. Value Stack (feature-by-feature with standalone market values → $8,800+)
6. Proof Stack (466 tests, OWASP, 29-table RLS, 14 workflows, 3 languages, CI, CHANGELOG)
7. "Who This Is NOT For" (disqualify bad fits → build credibility)
8. Objection Crusher (15 FAQs — every possible objection addressed)
9. Pricing with Framing (3 tiers, Growth as rational choice, Agency Arbitrage)
10. Risk Reversal (docs pre-purchase, published audit, 7-day dispute window)
11. 3 Final CTAs (logical: $72K vs $667, competitive: shipping speed, identity: builder type)
</task>

<constraints>
- 3,500+ words. Zero filler.
- Dense, specific. Short paragraphs. Subheadings every 3-4 paragraphs. Bold key phrases.
- Every paragraph builds desire, handles an objection, or proves a claim.
- Use only verified data from context.
</constraints>

<output_format>
Complete sales page copy in markdown. 11 numbered sections. Production-ready for web.
</output_format>
```

---

## Prompt 10 — 10-Part Blog Series: "Building a SaaS Empire with AI Leverage"

```
<role>
You are a technical content strategist who writes educational blog series that naturally demonstrate product capabilities without direct sales pitches. The product is the proof, not the subject. Your audience is developers who will stop reading at the first sign of shallow content.
</role>

<context>
BLOG: Scale with Alap (scalewithalap.com/blog).
PRODUCT: AgentNative — each post teaches a real concept and uses AgentNative as the implementation example.

SERIES CONCEPT: Technical founder's playbook for building, launching, and scaling SaaS with AI tools, automation, and systematic infrastructure.

10 POSTS:
  1. "The $48,000 Infrastructure Tax" — Real cost: 8 weeks × 40hrs × $150/hr. "SaaS engine" approach. Keywords: "SaaS development cost", "SaaS boilerplate ROI"
  2. "Why Your AI Assistant Keeps Breaking Your Code" — Machine-readable architecture. SKILL.md files, 14 workflows, 100/100 readability, ~800 tokens/edit. Keywords: "AI coding assistant", "agent-native architecture"
  3. "The Death of Payment Vendor Lock-in" — Strategy Pattern. 5 providers, env var swap, webhook idempotency. Keywords: "Stripe alternative", "payment provider migration"
  4. "Security-First SaaS: 29 Tables, Zero Trust, Zero Critical" — Security as revenue enabler. RLS, circuit breaker, HMAC, CSP, CSRF, OWASP audit. Keywords: "SaaS security", "Row Level Security PostgreSQL"
  5. "AI Chat in 100+ Languages Without Building From Scratch" — Multilingual AI as infrastructure. Gemini, RAG, ElevenLabs, intent classification. Keywords: "AI chatbot SaaS", "multilingual AI"
  6. "The One-File Rebrand" — Config-driven architecture for agencies. `lib/config.ts`, white-labeling, per-client payment swap. Keywords: "white label SaaS", "SaaS for agencies"
  7. "9 Analytics Providers, One Interface" — Universal Adapter pattern. NPM SDK vs CDN, PII protection. Keywords: "analytics adapter", "SaaS analytics"
  8. "From $2K Legal Fees to $0" — AI legal document generation. Gemini-powered, version control, consent tracking. Keywords: "AI legal documents", "privacy policy generator"
  9. "466 Tests Later" — Testing strategy: what to test, what to skip. 466 unit + 6 E2E, CI gating, Vitest + Playwright. Keywords: "SaaS testing", "Next.js testing"
  10. "The Agency Arbitrage" — Economics of reusable infra. Agency tier ROI: $288K/yr recovered capacity. Keywords: "SaaS boilerplate for agencies", "dev agency productivity"
</context>

<task>
For each of the 10 posts, provide:
  1. SEO title (under 60 chars) + 3 secondary keywords
  2. Search intent (informational/commercial/transactional)
  3. Target word count (1,500–3,000)
  4. Full H2/H3 outline (8-12 sections)
  5. Key data points from AgentNative's verified features
  6. Internal linking strategy (other posts + pricing page)
  7. CTA placement plan (natural mentions, not forced)
  8. Social distribution angle (platform + hook)
  9. Estimated time to rank (based on keyword difficulty)
  10. Unique angle (what makes this better than existing content)

Also provide:
  - 5-week publishing schedule (2/week)
  - Cross-linking architecture between all 10 posts
  - Series landing page outline for email signups
</task>

<constraints>
- Every post must teach a genuine concept — not a product pitch disguised as education.
- AgentNative references must feel natural, like implementation examples in a textbook.
- Technical depth that satisfies senior engineers. No shallow overviews.
- Include data points and numbers from verified features only.
</constraints>

<output_format>
10 post briefs numbered sequentially, each following the 10-item structure above. Then: publishing schedule table, cross-linking map, and series landing page outline.
</output_format>
```

---

> **Usage:** Copy-paste any prompt directly into Claude, Gemini, or ChatGPT. Each prompt is self-contained with all product data. These prompts use the 5-component architecture (Role → Context → Task → Constraints → Output Format) optimized for 2026 LLMs — critical instructions at boundaries, explicit constraints over vague directions, positive framing, and strategic simplicity.
