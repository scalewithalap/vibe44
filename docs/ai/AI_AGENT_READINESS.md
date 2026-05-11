# 🤖 AI Agent Readiness

> How this codebase makes every AI coding assistant — Cursor, Windsurf, Trae, Gemini CLI, Claude Code, GitHub Copilot, Google Antigravity, OpenAI Codex, Jules — produce correct, pattern-consistent code on the first generation. Zero hallucination. Zero guesswork. Zero debugging AI output.

## 🎯 The Problem

AI coding assistants fail in most codebases because they lack architectural intent. They read files, guess conventions, and generate code that _looks_ right but violates established patterns. Result: hours debugging AI output, inconsistent abstractions, wrong table names, invented imports, and a codebase that drifts with every prompt.

**Root cause:** Information asymmetry. A typical codebase gives AI ~20,000 tokens of noise to parse before a non-trivial edit. Signal-to-noise ratio makes hallucination inevitable.

This codebase eliminates this asymmetry by design.

---

## 📁 The `.agents/` Directory

Every AI IDE that supports project-level instructions reads from `.agents/`. This codebase ships two subsystems: **Skills** (standards) and **Workflows** (playbooks). The active skill set is backend, frontend, graphify, and i18n.

```
AGENTS.md                  ← Root agent instruction contract
CLAUDE.md                  ← Persistent instruction manual for Claude Code
.agents/
├── rules/
│   └── system-prompt.md   ← Always-on: role, anti-hallucination (XML-tagged), verification mandate
├── skills/
│   ├── backend/
│   │   └── SKILL.md       ← Supabase SQL schema (32 tables), Server Actions, payments, auth, AI, security
│   ├── frontend/
│   │   └── SKILL.md       ← Design tokens, 57 components, motion physics, SSR/RSC rules
│   └── i18n/
│       └── SKILL.md       ← 14 sub-modules, 40+ namespaces, locale routing, key categorization
└── workflows/
    ├── add-feature.md             ← End-to-end feature playbook
    ├── add-api-route.md           ← API route + auth + validation + rate limiting
    ├── add-ui-component.md        ← Glassmorphism 2.0 component creation
    ├── add-payment-provider.md    ← Strategy pattern provider integration
    ├── add-ai-provider.md         ← Universal AI provider integration
    ├── add-email-provider.md      ← Universal email provider integration
    ├── add-email-template.md      ← React Email + i18n + adapter
    ├── add-locale.md              ← New language across 14 sub-modules
    ├── add-oauth-provider.md      ← Social login integration
    ├── database-migration.md      ← Drizzle schema + migration + RLS (auto-invocation disabled)
    ├── deploy.md                  ← Vercel / Railway checklist (auto-invocation disabled)
    ├── debugging.md               ← Sentry, logs, health checks
    ├── security-audit.md          ← OWASP-aligned review
    ├── testing.md                 ← Vitest + Playwright patterns
    ├── graphify.md                ← Knowledge graph orientation
    ├── manage-support-tickets.md  ← Support ticket and escalation workflow
    ├── remove-org-feature.md      ← Multi-tenancy removal (auto-invocation disabled)
    └── remove-mock-data.md        ← Production cleanup (auto-invocation disabled)
```

### Skills vs. Workflows

| Concept       | Purpose                                                     | When AI Reads It                             |
| :------------ | :---------------------------------------------------------- | :------------------------------------------- |
| **Skills**    | _What_ exists, _how_ it works — types, patterns, invariants | Loaded by trigger, with references on demand |
| **Workflows** | _How_ to do a task — ordered steps, paths, checks           | On task trigger (e.g.,`/add-feature`)        |

Skills = "What are the rules?" Workflows = "What are the steps?"

Together: architectural constraints + procedural knowledge for correct operation.

---

## 📊 Token Economics

| Metric             | Traditional Boilerplate | This codebase          |
| :----------------- | :---------------------- | :--------------------- |
| Tokens per edit    | ~20,000                 | ~1000                  |
| Time to understand | Variable (often fails)  | < 1 minute             |
| Hallucination rate | High                    | Near-zero              |
| Pattern drift      | Accelerating            | Structurally prevented |

**25× difference:** Modifying payments loads only `SKILL.md` + relevant provider (~1000 tokens). Monolithic codebases load the entire service, utilities, shared types, adjacent modules (~20,000 tokens) — mostly irrelevant noise increasing hallucination probability.

---

## 🏗️ Architectural Properties

### 1. Domain-Driven Decomposition

Every directory = one domain. No file serves two masters. Average file: <200 lines.

| Directory                 | Files | Avg Lines | Domain                    |
| :------------------------ | ----: | --------: | :------------------------ |
| `app/(auth)/`             |     6 |      ~100 | Auth pages                |
| `app/(marketing)/`        |    14 |      ~120 | Public marketing          |
| `app/(protected)/`        |    38 |      ~150 | Dashboard pages           |
| `app/actions/`            |    25 |      ~200 | Server Actions            |
| `components/ui/`          |   57+ |       ~80 | UI primitives             |
| `components/marketing/`   |    20 |      ~100 | Landing sections          |
| `components/dashboard/`   |    31 |      ~120 | Dashboard UI              |
| `components/super-admin/` |    17 |      ~150 | Super-Admin modules       |
| `components/auth/`        |    10 |      ~100 | Auth UI                   |
| `components/support/`     |    11 |      ~120 | Support widgets           |
| `lib/payments/`           |    10 |      ~150 | Payment adapters          |
| `lib/ai/`                 |    11 |      ~150 | Universal AI Adapter, RAG |
| `lib/email/`              |    13 |      ~100 | Email adapters            |

### 2. Zero `any` — Strict Types

TypeScript strict mode, project-wide. Zero `any`. Every parameter, return type, query, and response fully typed. Zod validates every API boundary at runtime.

Why this matters for AI:

- Type system = second SKILL file — compiler rejects wrong code before it runs
- AI infers correct types from signatures without reading implementations
- Drizzle generates types from schema — compile-time verified

### 3. Naming Discipline

| Layer      | Convention    | Example                               |
| :--------- | :------------ | :------------------------------------ |
| Database   | `snake_case`  | `subscription_tier`, `created_at`     |
| TypeScript | `camelCase`   | `subscriptionTier`, `createdAt`       |
| Components | `PascalCase`  | `GlowCard`, `ChatWidget`              |
| Files      | `kebab-case`  | `chat-widget.tsx`, `billing-form.tsx` |
| Env vars   | `UPPER_SNAKE` | `PAYMENT_PROVIDER`, `GEMINI_API_KEY`  |
| CSS tokens | `kebab-case`  | `--color-primary`, `--font-heading`   |

No magic strings. No unnamed constants. Every value traces to `lib/config.ts` or an env var.

### 4. Single Source of Truth

| What       | Where                                      | Controls                                                    |
| :--------- | :----------------------------------------- | :---------------------------------------------------------- |
| App config | `lib/config.ts`                            | Name, branding, features, billing, SEO                      |
| Pricing    | `lib/config/pricing.ts`                    | Plans, prices, limits, credits, rate limits                 |
| Schema     | `supabase/schema.sql` + `lib/db/schema.ts` | 32 SQL tables; Drizzle domain barrel for app-managed models |
| Design     | `app/globals.css`                          | OKLCH, fonts, spacing, glass tokens                         |
| i18n       | `locales/frontend/`                        | 14 sub-modules × 3 locales                                  |
| Flags      | `lib/config/app.ts`                        | orgs, projects, i18n, affiliates                            |

AI never needs to search. Every constant has exactly one canonical location.

### 5. Universal Adapter Pattern

Payments, Email, Analytics — identical architecture:

```
Interface (types.ts) → Factory (index.ts) → Providers (providers/*.ts)
```

Adding a payment provider: read interface, copy provider, implement methods. `add-payment-provider.md` provides exact paths.

### 6. Server Action Consistency

Every action in `app/actions/`:

```
1. Auth → requireUser() / verifyAdmin()
2. Validate → schema.safeParse(input)
3. DB → Drizzle query
4. Revalidate → revalidatePath() + revalidateTag(..., "max")
```

SKILL.md declares it. Every existing action reinforces it.

---

## 🔌 AI IDE Compatibility

| IDE / Tool         | Level   | Integration                                       |
| :----------------- | :------ | :------------------------------------------------ |
| Google Antigravity | Full    | Native `.agents/`, skills auto-injected           |
| Cursor             | Full    | Rules from `.agents/skills/`, workflows on demand |
| Windsurf           | Full    | Cascade reads skills, slash commands              |
| Trae               | Full    | `.agents/` auto-detection                         |
| Gemini CLI         | Full    | `.agents/skills/` system context                  |
| Claude Code        | Full    | Project instructions from `.agents/`              |
| OpenAI Codex       | Full    | `.agents/` project context                        |
| Jules              | Full    | `.agents/` for autonomous tasks                   |
| GitHub Copilot     | Partial | Strict typing + open file context                 |
| ChatGPT            | Manual  | Paste SKILL.md as system prompt                   |

---

## 🧠 Built-In AI Infrastructure

| Capability         | Technology                                  | Implementation                                                    |
| :----------------- | :------------------------------------------ | :---------------------------------------------------------------- |
| AI Chat            | Gemini 3.1 Flash-Lite Preview               | 100+ languages, intent classification, guest access               |
| RAG Knowledge Base | `gemini-embedding-2-preview` + pgvector     | 3072-dim, cosine similarity, super-admin-managed                  |
| Voice (TTS)        | ElevenLabs `eleven_multilingual_v2`         | 29+ languages, Web Audio API                                      |
| Voice (STT)        | ElevenLabs `scribe_v2`                      | Multilingual, MediaRecorder API, diarization, event tagging       |
| Knowledge Graph    | [Graphify](/docs/ai/graphify) + tree-sitter | 2,085 nodes, 48 reported community hubs, MCP server, 25 languages |
| Credits            | PostgreSQL `FOR UPDATE`                     | Atomic deduction, monthly reset, tier-based                       |
| Legal Generator    | Universal AI Provider                       | Privacy, ToS, Refund — version-controlled                         |

---

## ✅ Verification Checklist

- [x] 4 SKILL.md files (backend, frontend, graphify, i18n) — comprehensive standards with deterministic input/output contracts
- [x] 18 workflows — all major dev tasks covered with standardized frontmatter (`name`, `description`, `argument-hint`)
- [x] 4 destructive workflows — `disable-model-invocation: true` prevents accidental agent execution
- [x] System prompt — `.agents/rules/system-prompt.md` with `<investigate_before_answering>` XML-tagged anti-hallucination, progressive disclosure skill pointers, and verification mandate
- [x] Domain decomposition — average file <200 lines
- [x] TypeScript strict — zero `any` across codebase
- [x] Zod on all API/action boundaries
- [x] Supabase SQL + Drizzle ORM — 32-table SQL schema with compile-time Drizzle models for app code
- [x] 4-layer comments — File → Section → Declaration → Inline
- [x] Universal Adapters — Payments (5), Email (4), Analytics (9)
- [x] Consistent naming — `snake_case` ↔ `camelCase` ↔ `PascalCase`
- [x] Single source of truth — `lib/config.ts`
- [x] i18n validation scripts — automated parity checks
- [x] 4-step Server Action pattern — enforced across 25 files
- [x] CI gating — lint + type-check before build
- [x] 890 tests across 84 unit test files + 9 E2E suites — AI output validated
- [x] Graphify knowledge graph — 2,085 nodes, 3,795 edges, 48 reported community hubs ([setup guide](/docs/ai/graphify))

---

## ⚡ The Compound Effect

Each property reinforces the others:

- **Strict types** → wrong column names fail at compile time, not runtime
- **Domain decomposition** → 800 tokens loaded, not 20,000 — smaller hallucination surface
- **SKILL.md** → AI knows intent, not just implementation
- **Workflows** → multi-step tasks follow verified sequences
- **Single source of truth** → one canonical location per value
- **Knowledge graph** → AI navigates architecture by structure, not keyword matching (71.5× fewer tokens)
- **CI gating** → type/lint violations rejected before deploy

The result: AI assistants are _structurally prevented_ from producing incorrect output. Not by hope. By architecture.

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
