# AI Agent Readiness

> Technical audit of codebase machine-readability for AI agents and LLM-powered development environments.

## Machine Readability Score: 100/100

| Dimension                 | Score   | Implementation                                                           |
| :------------------------ | :------ | :----------------------------------------------------------------------- |
| File Structure Modularity | 100/100 | Domain-driven decomposition,`.agent/workflows/` for task automation      |
| Type Safety Coverage      | 100/100 | Strict TypeScript, Zod on all inputs, zero `any` types                   |
| Documentation Density     | 100/100 | 4-layer comment hierarchy (File Header → Section → Declaration → Inline) |
| Naming Convention Clarity | 100/100 | `snake_case` DB ↔ `camelCase` TS, semantic file names, no magic strings  |
| Single Source of Truth    | 100/100 | `lib/config.ts` drives pricing, branding, feature flags globally         |
| Agent Instruction Surface | 100/100 | `.agent/skills/` (3 SKILLs) + `.agent/workflows/` (14 playbooks)         |

## The `.agent/` Architecture

```
.agent/
├── skills/
│   ├── agentnative-backend/
│   │   └── SKILL.md    ← Backend: schema, Server Actions, payments, auth, AI
│   ├── agentnative-frontend/
│   │   └── SKILL.md    ← Frontend: design system, components, motion, SSR/RSC
│   └── agentnative-i18n/
│       └── SKILL.md    ← i18n: namespace routing, locale architecture
└── workflows/
    ├── add-feature.md           ├── add-api-route.md
    ├── add-payment-provider.md  ├── add-email-template.md
    ├── add-locale.md            ├── add-oauth-provider.md
    ├── add-ui-component.md      ├── database-migration.md
    ├── deploy.md                ├── debugging.md
    ├── security-audit.md        ├── testing.md
    ├── remove-org-feature.md    └── remove-mock-data.md
```

**How it works:** AI IDEs (Google Antigravity, Cursor, Windsurf) read `.agent/skills/*.md` and inject them into the system prompt before any query. Workflow files provide step-by-step playbooks for common tasks.

## Token Efficiency

| Metric               | Traditional Repo | AgentNative              |
| :------------------- | :--------------- | :----------------------- |
| Token cost per edit  | ~20,000          | ~800                     |
| Onboarding time (AI) | N/A (fails)      | < 1 minute               |
| Hallucination risk   | High             | Zero (explicit patterns) |
| Pattern consistency  | Variable         | Enforced by SKILL files  |

**Why:** Domain-driven decomposition means an agent modifying payments loads only `SKILL.md` + `lib/payments/stripe.ts` (~800 tokens) instead of a monolithic service (~20,000 tokens).

## File Decomposition

| Directory                 | Files | Avg. Lines | Purpose                    |
| :------------------------ | ----: | ---------: | :------------------------- |
| `app/(auth)/`             |     6 |       ~100 | Authentication pages       |
| `app/(marketing)/`        |    14 |       ~120 | Public landing pages       |
| `app/(protected)/`        |    38 |       ~150 | Authenticated user pages   |
| `components/auth/`        |     9 |       ~100 | Auth UI & logic            |
| `components/dashboard/`   |    32 |       ~120 | Dashboard feature UI       |
| `components/global/`      |     5 |        ~50 | Cross-layout components    |
| `components/marketing/`   |    22 |       ~100 | Landing page sections      |
| `components/providers/`   |     3 |        ~40 | Global context providers   |
| `components/super-admin/` |    13 |       ~150 | Admin/God-Mode panels      |
| `components/support/`     |    12 |       ~120 | Support ticketing/chat     |
| `components/ui/`          |   57+ |        ~80 | Atomic design primitives   |
| `lib/payments/`           |    10 |       ~150 | Provider-agnostic payments |
| `lib/email/`              |    13 |       ~100 | Email abstraction layer    |
| `lib/ai/`                 |     6 |       ~120 | Gemini, embeddings, RAG    |
| `app/actions/`            |    25 |       ~200 | Server Actions (mutations) |

## Supported AI Tools

| Tool               | Integration | Mechanism                          |
| :----------------- | :---------- | :--------------------------------- |
| Google Antigravity | Full        | Native `.agent/` folder support    |
| Cursor             | Full        | Rules loaded from `.agent/skills/` |
| Windsurf           | Full        | Cascade reads skill files          |
| Claude / ChatGPT   | Partial     | Manual context injection           |
| GitHub Copilot     | Partial     | Context from open files            |

## Built-in AI Features

| Feature            | Implementation                                                           |
| :----------------- | :----------------------------------------------------------------------- |
| RAG Knowledge Base | `text-embedding-004` (768d) → pgvector → cosine similarity               |
| AI Chat            | Gemini `gemini-2.5-flash-lite`, 100+ languages, AI intent classification |
| Voice (TTS/STT)    | ElevenLabs API + Web Audio API, refundable credits                       |
| Credit System      | Free: 100, Starter: 1,000, Pro: 10,000/month                             |

## Agent Readiness Checklist

- [x] `.agent/skills/` with comprehensive SKILL.md files
- [x] `.agent/workflows/` with 14 task automation playbooks
- [x] Modular file structure (avg. < 200 lines/file)
- [x] Strict TypeScript with zero `any` types
- [x] Zod validation on all API boundaries
- [x] Type-safe Drizzle ORM schema (28 tables)
- [x] 4-layer comment hierarchy on all files
- [x] Universal adapters (Payments, Email, Analytics)
- [x] i18n system (next-intl, 3 locales, localized emails)
- [x] i18n validation scripts (codebase key detection + cross-locale parity checks)
- [x] Global keyboard accessibility (Enter key support, CornerDownLeft indicators)
- [x] System-wide emoji loader pattern (spinning ⏳)
- [x] RAG knowledge base with vector embeddings
- [x] Credit-based AI usage with atomic deduction
- [x] Voice interaction (Web Audio API + refundable credits)

See also: [ARCHITECTURE.md](./ARCHITECTURE.md) · [BACKEND.md](./BACKEND.md) · [FRONTEND.md](./FRONTEND.md)

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
