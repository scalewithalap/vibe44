# Claude AI Marketing Prompts — AgentNative × Scale with Alap

> 10 copy-paste-ready prompts loaded with product intelligence extracted from the full documentation suite.

---

## Prompt 1 — Launch Announcement & Go-to-Market Strategy

```
I am launching a product called **AgentNative** under my brand **Scale with Alap** (scalewithalap.com). Launch date: March 9th, 2026.

**What AgentNative is:**
A production-grade Next.js 16 SaaS/AI tool boilerplate — NOT a landing page template. It's a complete SaaS engine — the infrastructure layer your product runs on. One-time purchase, lifetime ownership, unlimited deployments.

**Core differentiators (use ALL of these — they are verified features):**
1. **Universal Payment Adapter** — 5 providers (Stripe, Polar, Lemon Squeezy, Dodo, Creem) swappable via a single env var. Zero code changes. Strategy pattern architecture.
2. **Glassmorphism 2.0 Design System** — Crystal surfaces (`bg-white/5 backdrop-blur-2xl`), tri-font typography (Host Grotesk + DM Sans + JetBrains Mono), OKLCH color system, spring physics animations via `motion/react`, GlowCard components.
3. **AI Chat + RAG Knowledge Base** — Gemini 2.5 Flash Lite powering 100+ language support. `text-embedding-004` + pgvector (768-dim vectors). Admin-managed knowledge base. AI intent classification (`classifyIntent()`) for escalation/priority detection in any language.
4. **ElevenLabs Voice Chat** — `eleven_multilingual_v2` TTS (29+ languages) + `scribe_v1` STT. Web Audio API playback. Works for unauthenticated guests.
5. **Agent-Native Architecture** — 100/100 machine readability score. `.agent/skills/` (3 SKILL.md files) + `.agent/workflows/` (14 playbooks). Works with Cursor, Windsurf, Gemini CLI, Claude Code, GitHub Copilot, etc. Token cost per edit: ~800 vs ~20,000 for traditional repos.
6. **Enterprise Security from Day 1** — RLS on all 28 tables, edge rate limiting with circuit breaker (auto IP ban), HMAC-SHA256 webhook verification, nonce-based CSP with `strict-dynamic`, CSRF double-submit cookie, Zod validation on all boundaries. Passed comprehensive OWASP security audit with zero critical vulnerabilities.
7. **AI Legal Compliance Engine** — Gemini-powered Privacy Policies, Terms of Service, Refund Policies. Version-controlled in DB. Saves $2K–$5K in legal fees.
8. **Multi-Tenancy + RBAC** — Organizations with Owner/Admin/Member roles. Seat-based billing. Email invitations. Context switching.
9. **9-Provider Analytics Adapter** — DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel Analytics, Vemetric. Swap via env var.
10. **Admin Dashboard (14 modules)** — Users, Orgs, Contacts, Knowledge Base, Tickets, AI Conversations, System Health, Blog CMS, Legal Generator, Affiliate Manager, Webhook Logs, Activity Logs. User impersonation with audit trail.

**Pricing (one-time, no subscriptions):**
- Starter: $247 (1 dev seat, unlimited projects)
- Growth: $667 (5 dev seats — BEST SELLER at $133/dev)
- Agency: $1,087 (12 dev seats at $91/dev)

**Target audiences:**
1. Solo founders & indie hackers wanting production infrastructure on Day 1
2. Agencies & consultancies building SaaS for clients (white-label)
3. Small teams (2-5 devs) skipping the "infrastructure sprint"

**Competitors (position against):**
- ShipFast: Stripe-only, no AI, no orgs, no design system, no security audit
- Supastarter: Similar provider count but lacks RAG pipeline, voice chat, legal generator, affiliate engine, 9-provider analytics
- LaunchFast: Stripe-only, no AI, no orgs, basic UI, no security audit

**My distribution channels:** X/Twitter (@scalewithalap), YouTube, LinkedIn, Instagram, Threads, TikTok, Facebook, Email list, Website blog.

**Deliverable:** Create a comprehensive 14-day launch strategy with:
1. A pre-launch hype phase (Days 1–5) with daily content themes
2. A launch week sequence (Days 6–9) with hour-by-hour Day 1 plan
3. A post-launch momentum phase (Days 10–14) with social proof amplification
4. Specific post copy (hook + body + CTA) for each platform, optimized for that platform's algorithm
5. Email sequence (5 emails: teaser, feature reveal, social proof, scarcity, launch day)
6. One viral-worthy "stunt" idea that demonstrates the product's speed or capability

Constraints: No fluff. No generic "build excitement" advice. Every action must map to a specific conversion goal. Include exact character counts for platform limits where applicable.
```

---

## Prompt 2 — High-Converting Landing Page Copy

```
Write the complete landing page copy for **AgentNative** (scalewithalap.com/agentnative). This is a one-time-purchase SaaS boilerplate built on Next.js 16 + Supabase + Universal Payment Adapter.

**Brand voice:** Clinical, direct, engineer-to-engineer. No buzzwords. Back every claim with a specific technical detail or dollar figure.

**Page structure — write FULL copy for each section:**

**1. Hero Section**
- Headline must address the core pain: "You shouldn't spend 3 months building auth, payments, and admin panels before writing a single line of your actual product."
- Sub-headline positions the product as a "production-grade SaaS engine — not a landing page template"
- Two CTAs: "See the Code" (demo) + "Buy Now" (pricing anchor)
- Include the stat: "480+ hours of engineering, pre-built. Ship your SaaS in days, not months."

**2. "Problems We Solve" Section (use this exact data):**
| Problem | Real Cost | AgentNative Solution |
|---|---|---|
| Payment vendor lock-in | 40+ engineering hours for migration | Universal Payment Adapter — 5 providers, swap via env var |
| Generic UI | Users judge in ~50ms (Google research) | Glassmorphism 2.0 — crystal surfaces, spring physics, tri-font stack |
| Legal templates | $2K–$5K legal fees | AI Legal Generator — Gemini-powered, version-controlled |
| No AI integration | 2–4 weeks minimum from scratch | Gemini Chat + RAG + Voice — ready on Day 1 |
| Security afterthought | 43% of attacks target SMBs, avg breach $4.88M | Enterprise security from Day 1 — RLS on 28 tables, edge rate limiting, CSRF, CSP |
| AI dev tool hallucination | Broken code, wrong patterns | Agent-Native Architecture — SKILL.md files + 14 workflow playbooks |

**3. "Who Is This For?" Section — 3 personas:**
- Solo Founders: "Auth, payments, AI chat, admin panel, legal docs, deployment — all pre-wired. Just add your feature and ship."
- Agencies: "Unlimited deployed products. Rebrand via `lib/config.ts` in 5 minutes. Swap payment providers per client."
- Small Teams: "AI-readable architecture docs, 14 workflow playbooks, typed everything."

**4. Feature Deep-Dives (6 cards with technical specifics):**
- Universal Payment Adapter (5 providers, webhook idempotency, guest checkout, seat billing)
- Glassmorphism 2.0 (crystal surfaces, GlowCard, spring animations, Bento grids, OKLCH)
- AI Chat + RAG + Voice (100+ languages, pgvector 768-dim, ElevenLabs TTS/STT, guest access)
- Enterprise Security (28-table RLS, circuit breaker, CSP nonce, HMAC-SHA256, Zod validation)
- Agent-Native Architecture (100/100 readability, 3 SKILLs, 14 workflows, ~800 token cost per edit)
- Admin Dashboard (14 modules, impersonation, blog CMS, legal generator, affiliate manager)

**5. Competitive Comparison Table (use real data):**
Compare AgentNative vs ShipFast vs Supastarter vs LaunchFast vs DIY on: Multi-Payment, AI Chat+RAG, Voice Chat, Design System, Agent Architecture, RLS, Multi-Tenancy, Affiliate System, Legal Generator, Admin Dashboard, E2E Tests, Rate Limiting, Seat Billing.

**6. Pricing Section:**
- Starter: $247 (was $405) — 1 seat, unlimited projects, 6mo support
- Growth: $667 (was $1,215) — 5 seats, $133/dev, 9mo priority support — MOST POPULAR
- Agency: $1,087 (was $2,225) — 12 seats, $91/dev, 12mo priority support, dedicated RM
- Include: "The Agency Arbitrage" callout — "Sell one client project for $5,000 and you've covered the license 5x over."
- Include the ROI math: Total component value $8,800+ → you pay $247 (97.2% off)

**7. FAQ Section — answer these objections:**
- "What if I need to switch payment providers?" → One env var change
- "Is this just another template?" → 28 database tables, 57 UI components, 14 agent workflows, 466 unit tests
- "What about security?" → Full OWASP audit, zero critical vulns, published transparency report
- "Can I use AI tools with this?" → 100/100 machine readability, SKILL.md architecture
- "What's a developer seat?" → Anyone who views/edits source code. End users are unlimited and free.

**8. Final CTA Section:**
- Urgency-driven close with social proof placeholder
- Guarantee/refund policy reference

Output the full copy in markdown with clear section headers. Each section should be production-ready — I should be able to hand this to a developer and they build the page.
```

---

## Prompt 3 — 7-Email Welcome + Nurture Sequence

```
Write a 7-email automated sequence for **AgentNative** (by Scale with Alap). These emails target developers/founders who signed up for the waitlist or downloaded a lead magnet but haven't purchased yet.

**Product context (use these specifics in the emails):**
- One-time purchase SaaS boilerplate: $247 (Starter), $667 (Growth), $1,087 (Agency)
- Next.js 16 + Supabase + 5 payment providers (swap via env var) + Gemini AI Chat with 100+ language support + RAG pipeline + ElevenLabs voice + 28-table RLS security + 14 agent workflow playbooks
- Competitors: ShipFast (Stripe-only, no AI, no orgs), Supastarter (lacks RAG, voice, legal gen, affiliates, 9-provider analytics), LaunchFast (Stripe-only, basic)
- Key differentiator: Agent-Native Architecture (100/100 machine readability for AI coding assistants)

**Sequence structure:**

**Email 1 — Welcome + Positioning (Day 0, immediate)**
- Subject line A/B test options (3 variants)
- Position against "boilerplate fatigue" — most ship a landing page + Stripe integration, then you're on your own
- Introduce the "SaaS engine" framing — the complete infrastructure layer your product runs on
- Single CTA: Watch a 2-minute demo/overview

**Email 2 — The Payment Lock-In Problem (Day 2)**
- Open with a pain story: "You launched on Stripe. 6 months later you need Merchant of Record tax handling. Migration estimate: 40+ hours."
- Introduce the Universal Payment Adapter — 5 providers, one env var
- Include the code snippet: `PAYMENT_PROVIDER=polar # Was "stripe" — done.`
- CTA: See the payment architecture doc

**Email 3 — The AI Moat (Day 4)**
- Frame AI as infrastructure, not a gimmick
- Specifics: Gemini 2.5 Flash Lite (100+ languages), `text-embedding-004` + pgvector (768-dim RAG), ElevenLabs voice (29+ languages), AI intent classification, lazy conversation creation, guest access
- "Building this from scratch = 2-4 weeks minimum. It's included on Day 1."
- CTA: See the AI & Voice docs

**Email 4 — Social Proof / Case Study Framework (Day 7)**
- Template version: "Here's what [persona] could build in their first week"
- 3 scenarios: Solo founder launching a micro-SaaS, Agency white-labeling for a client, Team skipping infrastructure sprint
- Include specific time-saved calculations: 480 hours × $150/hr = $72,000 in equivalent dev time

**Email 5 — Security as a Revenue Enabler (Day 10)**
- Frame: "43% of cyberattacks target small businesses. Your enterprise prospects will ask for a security audit."
- List the security stack: RLS on 28 tables, edge rate limiting + circuit breaker, HMAC-SHA256 webhooks, nonce-based CSP, CSRF double-submit cookie, Zod on all boundaries
- "AgentNative passed a comprehensive OWASP security audit with zero critical vulnerabilities. That's a PDF you can show prospects to close deals."
- CTA: Read the security audit report

**Email 6 — The Math (Day 13)**
- Pure ROI breakdown:
  - Enterprise Auth (RBAC): $500+ equivalent
  - Universal Payment Adapter: $2,000+
  - AI Chat + RAG Pipeline: $1,500+
  - ElevenLabs Voice: $800+
  - Admin Dashboard + CMS: $1,000+
  - Security Audit (OWASP): $3,000+
  - Total: $8,800+ → You pay $247 (97.2% off)
- Growth tier math: 5 devs × 480 hours = 2,400 hours recovered at $0.28/hour
- Agency arbitrage: Sell one $5K client project → license paid 5x over
- CTA: Buy now (direct link to pricing)

**Email 7 — Final Push + Objection Killer (Day 16)**
- Handle the top 3 objections directly:
  1. "I can build this myself" → At $150/hr, the payment adapter alone costs $6,000+ and 40+ hours
  2. "What about updates?" → Lifetime updates included. CHANGELOG shows active development.
  3. "I'm locked into the code structure" → You own the source. 57 shadcn/ui components you can modify. Agent workflows mean your AI assistant already understands the architecture.
- Include urgency mechanism (early-bird pricing, launch discount, or limited bonus)
- CTA: Buy now with tier comparison

**For each email provide:** Subject line (3 A/B options), preview text, full body copy, CTA button text, P.S. line. Keep each email under 400 words. Tone: direct, technical, founder-to-founder — like a CTO explaining to another CTO why this is the rational choice.
```

---

## Prompt 4 — 30-Day Social Media Content Calendar

```
Create a 30-day social media content calendar for **AgentNative** by **Scale with Alap**. I post across: X/Twitter, LinkedIn, YouTube Shorts, Instagram Reels, TikTok, and Threads.

**Product facts to weave into content (all verified — use exact numbers):**
- 5 payment providers swappable via 1 env var
- 100+ language AI chat (Gemini 2.5 Flash Lite)
- RAG pipeline with pgvector (768-dim embeddings)
- ElevenLabs voice chat in 29+ languages
- 28 database tables with RLS policies
- 14 agent workflow playbooks
- 100/100 AI machine readability score
- 57 shadcn/ui components
- 9 analytics providers
- 466 unit tests across 43 test files + 6 E2E test suites
- Glassmorphism 2.0 design system (OKLCH, tri-font, spring physics)
- One-time purchase: $247 / $667 / $1,087
- Enterprise security audit: zero critical vulnerabilities
- AI Legal Generator saves $2K–$5K
- Guest checkout (buy without account)
- Affiliate & referral system built in

**Content pillars (rotate daily):**
1. **Product demo clips** — Screen recordings showing specific features in action (15-60 sec)
2. **"Did you know?" technical facts** — Single-feature deep dives with code snippets
3. **Founder/builder stories** — "I built [X] in [Y] hours using AgentNative" frameworks
4. **Competitive positioning** — Direct comparisons (tasteful, fact-based, not petty)
5. **Behind-the-scenes** — Architecture decisions, why we chose X over Y
6. **Educational content** — "How to [task] in Next.js 16" that naturally leads to AgentNative
7. **Social proof** — Testimonials, download counts, GitHub stars, community size

**For each day provide:**
- Platform(s) to post on
- Content type (text, carousel, video script, thread)
- Hook (first line that stops the scroll — under 10 words)
- Full copy or script (platform-optimized length)
- CTA
- Hashtags (5 max, relevant)
- Best posting time recommendation

**Platform-specific rules:**
- X/Twitter: 280 chars max for single tweets; threads for deep dives (5 tweets max)
- LinkedIn: Professional tone, 1,300 chars optimal, use line breaks aggressively
- YouTube Shorts / Reels / TikTok: 30-60 sec video scripts with visual directions [SHOW: ...] [SAY: ...]
- Threads: Casual, conversational, story-driven

**Engagement strategy:** Include 3 engagement-bait posts (polls, "hot take" opinions, "what would you build?" questions) per week to maintain algorithmic favor.

Output as a structured calendar table with all fields filled.
```

---

## Prompt 5 — Competitive Teardown & Positioning Document

```
Create a comprehensive competitive analysis and positioning document for **AgentNative** vs the top 4 competitors in the SaaS boilerplate/starter kit market.

**Competitors to analyze:**
1. **ShipFast** by Marc Lou — $199 one-time (shipfa.st)
2. **Supastarter** — €299+ (supastarter.dev)
3. **LaunchFast** — $249 (launchfa.st)
4. **DIY from scratch** — $0 upfront, massive time cost

**AgentNative's verified feature matrix (use ALL of these):**

| Feature | AgentNative | Notes |
|---|---|---|
| Payment providers | 5 (Stripe, Polar, LemonSqueezy, Dodo, Creem) | Swappable via env var, strategy pattern |
| AI Chat | Gemini 2.5 Flash Lite, 100+ languages | With intent classification |
| RAG Knowledge Base | pgvector, text-embedding-004, 768-dim | Admin-managed, cosine similarity |
| Voice Chat | ElevenLabs TTS (29+ langs) + STT | Guest access, Web Audio API |
| Design System | Glassmorphism 2.0 | OKLCH, tri-font, spring physics, GlowCard |
| RLS Security | All 28 tables | + edge rate limiting, circuit breaker, CSP |
| Multi-Tenancy | Full RBAC (Owner/Admin/Member) | With seat-based billing |
| Affiliate System | Built-in | Click tracking, conversion attribution, payouts |
| Legal Generator | AI-powered (Gemini) | Privacy, ToS, Refund — version-controlled |
| Admin Dashboard | 14 modules + impersonation | Blog CMS, ticket system, knowledge base |
| Tests | 466 unit tests + 6 E2E suites | CI build gating (lint + type-check before build) |
| Rate Limiting | Edge + Redis + circuit breaker | IP auto-ban after 5 violations |
| Seat Billing | Stripe-native + DB sync | Per-org, auto-disabled when orgs disabled |
| Agent Architecture | 100/100 machine readability | 3 SKILL.md + 14 workflows |
| Analytics | 9 providers via adapter | Swap via env var |
| Email | 2 providers (Postmark/Resend) | 6 i18n-ready React Email templates |
| i18n | 3 languages (EN/ES/FR) | next-intl, cookie-based, validation scripts |
| Security Audit | Published OWASP report | Zero critical vulnerabilities |
| Pricing | $247 / $667 / $1,087 one-time | Unlimited deployments |

**Deliverable — produce ALL of these:**

1. **Feature-by-feature comparison matrix** — Check/cross for every feature across all 5 options (AgentNative, ShipFast, Supastarter, LaunchFast, DIY). Research the competitors' actual feature lists.

2. **Positioning statement** — One paragraph that defines AgentNative's market position. Use the "For [target], who [need], AgentNative is [category] that [key benefit]. Unlike [competitors], AgentNative [differentiator]" framework.

3. **Messaging hierarchy** — Primary message, 3 supporting messages, proof points for each.

4. **Objection-response matrix** — Top 10 objections a prospect might have, with specific data-driven responses using AgentNative's features.

5. **Sales enablement one-pager** — A single-page document a salesperson (or the founder on a call) could reference to handle any competitive question.

6. **"Why NOT AgentNative" honest assessment** — Where competitors might be a better fit (e.g., if someone only needs Stripe and nothing else, ShipFast is simpler). This builds credibility.

Be thorough, data-driven, and brutally honest. No generic marketing speak. Every claim must be backed by a specific feature or number from the data above.
```

---

## Prompt 6 — Case Study Templates & Customer Story Frameworks

```
Create 5 detailed case study templates for **AgentNative** by Scale with Alap. Since we are pre-launch (no real customers yet), these should be **realistic hypothetical scenarios** that I can either:
(a) publish as "What you could build" content, or
(b) swap in real customer data once I have it.

**Product capabilities to reference (verified features):**
- Full SaaS boilerplate: Next.js 16, Supabase, 5 payment providers, Gemini AI (100+ langs), RAG, ElevenLabs voice, 28-table RLS, RBAC multi-tenancy, affiliate system, admin dashboard (14 modules), AI legal generator, 9 analytics providers, 466 tests
- Rebrand in 5 mins via `lib/config.ts`
- One-time purchase: $247–$1,087
- White-label rights included

**Case Study 1: Solo Founder — "From Idea to $3K MRR in 30 Days"**
- Persona: Indie hacker building an AI writing tool
- Timeline: Idea → MVP → First paying customer
- Features used: Gemini AI chat, guest checkout, usage-based credits, landing page (hero + pricing + FAQ)
- Before/After: Without AgentNative (estimated 3 months) vs with (2 weeks)
- Key metric: Time to first revenue

**Case Study 2: Agency — "White-Labeling 4 Client Projects on One License"**
- Persona: 3-person dev agency
- Problem: Each client project takes 2-3 months of infrastructure work
- Solution: Agency tier ($1,087 / 12 seats), rebrand per client, swap payment provider per client's country
- Features used: White-label, Universal Payment Adapter (Stripe for US client, Polar for EU client), multi-tenancy, admin dashboard
- ROI: 4 projects × $8K avg = $32K revenue on a $1,087 investment

**Case Study 3: SaaS Team — "Skipping the Infrastructure Sprint"**
- Persona: 4-dev team with a funded idea
- Problem: Spent 6 weeks building auth, payments, admin before writing core product
- Solution: Growth tier ($667 / 5 seats), went straight to feature development
- Features used: Supabase Auth + WebAuthn, RBAC, agent workflows (AI assistants follow the codebase patterns)
- Key metric: 6 weeks saved → $45K in dev cost avoided (4 devs × $150/hr × 6 weeks)

**Case Study 4: Non-Technical Founder — "I Shipped a SaaS Using AI Coding Assistants"**
- Persona: Marketer who can't code but uses Cursor/Claude Code
- Problem: AI assistants hallucinate when they lack codebase context
- Solution: AgentNative's 100/100 machine readability + SKILL.md files + 14 workflow playbooks
- Features used: Agent-native architecture, `add-feature.md` workflow, `add-api-route.md` workflow
- Key metric: Zero hallucination, every new feature follows established patterns

**Case Study 5: Enterprise Sales Enablement — "Closing a $50K Contract with the Security Audit"**
- Persona: B2B SaaS targeting enterprise clients
- Problem: Enterprise prospect requires security documentation before signing
- Solution: AgentNative's published OWASP security audit + enterprise-grade defaults
- Features used: RLS on 28 tables, edge rate limiting, circuit breaker, HMAC-SHA256 webhooks, CSP headers, CSRF protection, Zod validation, Sentry PII opt-in for GDPR
- Key metric: Security audit PDF closes deals that competitors lose

**For each case study provide:**
1. Headline (benefit-driven, includes a number)
2. The Situation (2-3 paragraphs)
3. The Challenge (specific, technical)
4. The Solution (features mapped to problems)
5. The Results (3-4 specific metrics with numbers)
6. Pull quote (one sentence the "customer" would say)
7. Call-to-action at the end

Format as publishable blog posts (1,000-1,500 words each). Tone: documentary-style, data-heavy, engineer-credible.
```

---

## Prompt 7 — SEO Content Strategy & 20 Blog Post Outlines

```
Create a complete SEO content strategy for **scalewithalap.com** to drive organic traffic to **AgentNative**.

**Business context:**
- Product: AgentNative — Next.js 16 SaaS boilerplate with 5 payment providers, Gemini AI (100+ languages), RAG pipeline, ElevenLabs voice, 28-table RLS, 14 agent workflows, 9 analytics providers, multi-tenancy RBAC, affiliate system, AI legal generator
- Price: $247–$1,087 one-time purchase
- Target buyer: Developers, solo founders, agencies building SaaS products

**Content strategy deliverable:**

**Part 1: Keyword Clusters**
Create 5 keyword clusters with 10 keywords each (50 total), organized by search intent:
1. **Transactional** — People ready to buy a boilerplate ("best Next.js SaaS boilerplate 2026", "ShipFast alternative")
2. **Comparison** — People comparing options ("ShipFast vs Supastarter", "Next.js boilerplate comparison")
3. **Problem-aware** — People who know they need infrastructure ("how to add Stripe to Next.js", "Next.js authentication setup")
4. **Solution-aware** — People who know boilerplates exist ("SaaS starter kit with AI", "boilerplate with multi-tenancy")
5. **Educational** — Broader dev topics driving top-of-funnel traffic ("Next.js 16 App Router guide", "pgvector RAG tutorial")

For each keyword: estimated search volume range (low/mid/high), difficulty estimate, and which AgentNative feature it naturally connects to.

**Part 2: 20 Blog Post Outlines**
For each post provide:
- Title (SEO-optimized, includes primary keyword)
- Primary keyword + 3 secondary keywords
- Search intent (informational/commercial/transactional)
- Word count target
- Outline (H2/H3 structure, 5-8 sections)
- Internal linking opportunities (to other posts and to the AgentNative landing/pricing page)
- CTA placement strategy (where to naturally mention AgentNative without being salesy)
- Unique angle (what makes this post better than existing results)

**Blog posts should cover these categories:**
- 5 comparison posts (AgentNative vs competitors)
- 5 tutorial posts (educational, keyword-targeted, naturally lead to AgentNative)
- 5 "best of" listicle posts (e.g., "Best SaaS Boilerplates in 2026")
- 3 thought leadership posts (e.g., "Why Agent-Readable Architecture is the Future of Dev Tooling")
- 2 product deep-dives (e.g., "How We Built a 5-Provider Payment Adapter with Zero Vendor Lock-in")

**Part 3: Content Calendar**
Map the 20 posts to a 3-month publishing schedule (2 posts/week). Prioritize transactional and comparison content first (fastest to revenue), then fill with educational content for long-term SEO.

**Part 4: Technical SEO Checklist**
AgentNative already includes `generatePageMetadata()` for all 25+ pages, JSON-LD schemas (Organization, WebSite, Product, FAQ), automated `sitemap.ts` and `robots.ts`, and OpenGraph images. List any additional technical SEO actions needed for the marketing blog.

All keyword research should be realistic estimates based on your knowledge of SaaS/dev tool search patterns. Flag any keywords where you're uncertain about volume.
```

---

## Prompt 8 — YouTube Video Scripts (5 Videos)

```
Write 5 complete YouTube video scripts for the **Scale with Alap** channel to promote **AgentNative**. Each video should be 5-8 minutes and optimized for YouTube's algorithm (high retention, pattern interrupts, strong hooks).

**Channel positioning:** Technical founder sharing systems, tools, and strategies for building scalable SaaS businesses using AI.

**Video 1: "I Built a Full SaaS in 48 Hours (Here's How)"**
- Format: Speed-build documentary
- Hook (first 5 seconds): "This is a fully functional SaaS with payments, AI chat, admin dashboard, and enterprise security. I built it in 48 hours. Here's every step."
- Structure: Show the journey from `git clone` → `npm install` → rebrand in `lib/config.ts` → choose payment provider → deploy → first test transaction
- Key moments to highlight: Payment provider swap (one env var), AI chat working in multiple languages, admin dashboard impersonation feature, security audit PDF
- CTA: Link to AgentNative in description + pinned comment

**Video 2: "5 Payment Providers, 1 Line of Code — How We Eliminated Vendor Lock-in"**
- Format: Technical deep-dive
- Hook: "The average SaaS changes payment providers at least once in 3 years. With a traditional setup, that's 40+ hours of migration. Watch me do it in 10 seconds."
- Demo: Show the `PAYMENT_PROVIDER` env var swap, explain the Strategy Pattern architecture, show webhook handler for each provider
- Include the business case: Merchant of Record tax handling (Polar, LemonSqueezy, Dodo, Creem) vs handling taxes yourself (Stripe)
- CTA: Link to the payment architecture documentation

**Video 3: "Why AI Coding Assistants Keep Breaking Your Code (And How to Fix It)"**
- Format: Educational / thought leadership
- Hook: "Your AI coding assistant is hallucinating because it doesn't understand your architecture. Here's the fix."
- Problem: AI tools read random files, guess table names, invent patterns
- Solution: Show the `.agent/skills/` directory, explain SKILL.md concept, demo an AI assistant reading the SKILL file and generating correct code
- Stats: 100/100 machine readability score, ~800 token cost per edit vs ~20,000 for traditional repos
- Broader insight: Agent-native architecture is becoming a competitive advantage for dev teams
- CTA: Link to AI_AGENT_READINESS.md

**Video 4: "The $8,800 SaaS Stack You Can Buy for $247"**
- Format: Value breakdown
- Hook: "If you built this SaaS stack yourself, you'd pay $8,800+ for the enterprise modules alone. I'll show you what's inside."
- Walk through each component with equivalent market pricing:
  - Enterprise Auth (RBAC): $500+
  - Universal Payment Adapter: $2,000+
  - AI Chat + RAG: $1,500+
  - ElevenLabs Voice: $800+
  - Admin Dashboard + CMS: $1,000+
  - Security Audit (OWASP): $3,000+
- Show each feature briefly as you mention it
- End with the pricing tiers and the per-developer cost math
- CTA: Buy link + discount code if applicable

**Video 5: "AgentNative vs ShipFast vs Supastarter — Honest Comparison"**
- Format: Comparison review
- Hook: "I compared the 3 most popular Next.js SaaS boilerplates. One of them has 15+ features the others don't. Here's the breakdown."
- Structure: Go through a feature comparison table on screen. For each feature, explain WHY it matters (not just check/cross)
- Be genuinely fair: Mention where ShipFast is simpler (good for ultra-basic needs) and where Supastarter is solid
- Key differentiators to emphasize: AI infrastructure (RAG, voice, legal gen), agent-native architecture, 5-provider payment adapter, 9-provider analytics, affiliate engine
- CTA: Link to all 3 products with affiliate links where applicable

**For each video provide:**
1. Title (SEO-optimized, under 60 chars)
2. Thumbnail concept (text overlay + visual description)
3. Description (first 2 lines visible before "Show more" — include keywords)
4. Tags (10 tags)
5. Full script with timestamps and visual cues [SCREEN: ...] [B-ROLL: ...] [FACE CAM: ...]
6. 3 pattern interrupts per video (to maintain retention)
7. End screen strategy (next video suggestion)
```

---

## Prompt 9 — Affiliate Program Marketing Kit

```
AgentNative includes a **built-in affiliate and referral system** with click tracking, conversion attribution, and payout management. I want to recruit affiliates to promote AgentNative.

**Affiliate program details:**
- Commission: [I need your recommendation — suggest 3 commission models with pros/cons for a $247–$1,087 one-time purchase product]
- Cookie duration: [Recommend optimal duration]
- Payout method: [Recommend]
- Built-in tracking: `affiliates` table with unique referral codes, `referrals` table linking clicks to signups/purchases, `affiliate_payouts` with status tracking, dashboard for affiliates to view performance metrics

**Product details for affiliate context:**
- One-time purchase, not subscription (affects commission model)
- 3 tiers: Starter ($247), Growth ($667), Agency ($1,087)
- Target audience: developers, founders, agencies
- Key selling points affiliates should use: 5 payment providers, AI chat in 100+ languages, enterprise security audit, agent-native architecture, one-time purchase with lifetime updates

**Deliverable — create a complete affiliate marketing kit:**

**1. Affiliate Program Landing Page Copy**
- Headline + sub-headline
- Commission structure explanation
- "Why promote AgentNative?" section (earnings potential with math: "10 Growth tier sales = $X/month")
- How it works (3 steps)
- FAQ (8 questions)
- Application CTA

**2. Affiliate Onboarding Email Sequence (3 emails)**
- Welcome + setup instructions
- Top-performing promotion strategies
- First-month check-in + optimization tips

**3. Swipe File (10 pieces of promotional copy)**
- 3 tweet/thread templates
- 3 email templates (for affiliates to send to their lists)
- 2 blog post intro paragraphs
- 2 YouTube video description blurbs
Each piece should be customizable (with [BRACKET] placeholders for the affiliate's personal touch).

**4. Affiliate Resource Kit List**
- Banner ad specs (sizes, copy, CTA text)
- Product screenshots to request/provide
- Comparison chart graphic
- Key stats one-sheet (all the numbers from the product)

**5. Affiliate Recruitment Strategy**
- Where to find ideal affiliates (specific communities, platforms, influencer types)
- Outreach email template (cold DM to potential affiliate)
- Who NOT to recruit (avoid brand damage)

Be specific about commission percentages, cookie durations, and payout thresholds. Base recommendations on industry standards for one-time-purchase developer tools in the $200–$1,100 price range.
```

---

## Prompt 10 — High-Conversion Sales Page with Objection Handling

```
Write a long-form sales page for **AgentNative** by **Scale with Alap**. This is the final page before checkout — the visitor already knows what a SaaS boilerplate is and is comparing options. The goal is to eliminate every remaining objection and drive the purchase.

**Format:** Long-form direct-response sales letter. No generic copy. Every paragraph must either build desire, handle an objection, or prove a claim.

**Page structure:**

**1. Pre-Headline / Qualifier**
"For developers and founders who are tired of rebuilding auth, payments, and admin panels from scratch — every single time."

**2. Main Headline**
Test 3 headline options. Each must include a specific number and a timeframe.

**3. The Problem (Agitation)**
Paint the specific pain of the DYI SaaS journey:
- Week 1-2: Auth (email, OAuth, magic links, passkeys, MFA — that's 5 auth methods to implement)
- Week 3-4: Payments (Stripe integration, webhooks, subscription management, cancellation, invoicing)
- Week 5-6: Admin panel, user management, security hardening
- Week 7-8: AI features (if you even get to them)
- "By week 8, you still haven't written a single line of YOUR product."
- Quote the real cost: 8 weeks × 40 hrs × $150/hr = $48,000 in dev time

**4. The Solution (AgentNative Introduction)**
- "What if all of that was done — on Day 1?"
- Brief product description positioning it as a "SaaS engine" — the complete infrastructure layer — not a "template"

**5. Feature Stack (build the "pile" of value)**
Present each feature cluster with its standalone market value:

| Feature | What It Does | Standalone Value |
|---|---|---|
| Universal Payment Adapter | 5 providers (Stripe, Polar, LemonSqueezy, Dodo, Creem), swap via env var, webhook idempotency, guest checkout, seat billing | $2,000+ |
| Enterprise Auth | Email/password, magic links, OAuth (5 providers), passkeys/WebAuthn, MFA/TOTP, RBAC, user impersonation | $500+ |
| Gemini AI Chat + RAG | 100+ language support, intent classification, pgvector embeddings (768-dim), admin knowledge base, lazy creation, guest access | $1,500+ |
| ElevenLabs Voice | TTS in 29+ languages (`eleven_multilingual_v2`), STT (`scribe_v1`), Web Audio API, no auth required | $800+ |
| Glassmorphism 2.0 Design | Crystal surfaces, GlowCard, spring animations, Bento grids, OKLCH, tri-font (Host Grotesk + DM Sans + JetBrains Mono), 57 shadcn/ui components | $1,000+ |
| Admin Dashboard | 14 modules: Users, Orgs, Contacts, Knowledge Base, Tickets, Conversations, Health, Blog CMS, Legal, Affiliates, Webhooks, Activity Logs. Cookie-based impersonation with 1hr auto-expiry. | $1,000+ |
| Enterprise Security | RLS on 28 tables, edge rate limit + circuit breaker (5 violations → IP ban), HMAC-SHA256 webhooks, CSP nonce + strict-dynamic, CSRF double-submit cookie, Zod on all boundaries. Zero critical vulns. | $3,000+ |
| Agent-Native Architecture | 100/100 machine readability, 3 SKILL.md files, 14 workflow playbooks. AI assistants produce correct code on first try. ~800 tokens/edit vs ~20,000. | Priceless (competitive moat) |
| Total standalone value | | **$10,800+** |

**6. Proof Stack**
- 466 unit tests + 6 E2E suites passing
- Published OWASP security audit (zero critical)
- 28 database tables with full RLS
- 14 agent workflow playbooks
- 3 languages (EN/ES/FR) with automated parity validation
- CI pipeline: lint + type-check must pass before build
- Active development (show CHANGELOG depth)

**7. "Who This Is NOT For" Section**
Build credibility by disqualifying bad-fit buyers:
- "If you only need a landing page + Stripe checkout, this is overkill. Use ShipFast for $199."
- "If you want a no-code builder, this requires Next.js/TypeScript knowledge."
- "If you need to customize every pixel from scratch, this has opinions (Glassmorphism 2.0, shadcn/ui)."

**8. Objection Crusher (FAQ format, 12 questions)**
Handle EVERY possible objection with data:
- "Will it work with my specific use case?"
- "What if a payment provider changes their API?"
- "How hard is it to customize?"
- "What about vendor lock-in on Supabase?"
- "Is the code quality actually good?"
- "What does 'Agent-Native' actually mean in practice?"
- "Do I need all 5 payment providers?"
- "What's the learning curve?"
- "What if I don't need AI features?"
- "How does licensing work for agencies?"
- "What support do I get?"
- "What if I find a bug?"

**9. Pricing Section with Framing**
Present all 3 tiers. Frame the Growth tier as the rational choice. Include the "Agency Arbitrage" math.

**10. Risk Reversal**
Suggest an appropriate guarantee or trial mechanism for a source-code product (you can't really do a refund once they've seen the code). Propose creative alternatives.

**11. Final CTA**
3 closing lines, each with a different psychological trigger (logic, fear of missing out, identity).

Write the COMPLETE page copy — 3,000+ words minimum. Every sentence should earn its place. Dense, specific, no filler. Format for a web page (short paragraphs, subheadings every 3-4 paragraphs, bold key phrases).
```

---

> **Usage:** Copy-paste any prompt directly into Claude. Each prompt is self-contained with all the product data Claude needs — no context switching required. The system prompt you've already set up will handle the response tone and format.
