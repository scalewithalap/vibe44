# AI Agent Readiness

> Technical audit of codebase machine-readability for AI agents and LLM-powered development environments.

## Machine Readability Score: 100/100

| Dimension                 | Score   | Implementation                                                               |
| :------------------------ | :------ | :--------------------------------------------------------------------------- |
| File Structure Modularity | 100/100 | Domain-driven decomposition,`.agent/workflows/` for task automation        |
| Type Safety Coverage      | 100/100 | Strict TypeScript, Zod on all inputs, zero `any` types                     |
| Documentation Density     | 100/100 | 4-layer comment hierarchy (File Header → Section → Declaration → Inline)  |
| Naming Convention Clarity | 100/100 | `snake_case` DB ↔ `camelCase` TS, semantic file names, no magic strings |
| Single Source of Truth    | 100/100 | `lib/config.ts` drives pricing, branding, feature flags globally           |
| Agent Instruction Surface | 100/100 | `.agent/skills/` (2 SKILLs) + `.agent/workflows/` (13 playbooks)         |

## The `.agent/` Architecture

```
.agent/
├── skills/
│   ├── agentnative-backend/
│   │   └── SKILL.md    ← Backend: schema, Server Actions, payments, auth, AI
│   └── agentnative-frontend/
│       └── SKILL.md    ← Frontend: design system, components, motion, SSR/RSC
└── workflows/
    ├── add-feature.md           ├── add-api-route.md
    ├── add-payment-provider.md  ├── add-email-template.md
    ├── add-locale.md            ├── add-oauth-provider.md
    ├── add-ui-component.md      ├── database-migration.md
    ├── deploy.md                ├── debugging.md
    ├── security-audit.md        ├── testing.md
    └── remove-org-feature.md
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
| `components/ui/`        |   53+ |        ~80 | Atomic design primitives   |
| `components/dashboard/` |    17 |       ~120 | Feature composites         |
| `components/marketing/` |    19 |       ~100 | Landing page sections      |
| `lib/payments/`         |     6 |       ~150 | Provider-agnostic payments |
| `lib/email/`            |    10 |       ~100 | Email abstraction layer    |
| `lib/ai/`               |     6 |       ~120 | Gemini, embeddings, RAG    |
| `app/actions/`          |    14 |       ~200 | Server Actions (mutations) |

## Supported AI Tools

| Tool               | Integration | Mechanism                            |
| :----------------- | :---------- | :----------------------------------- |
| Google Antigravity | Full        | Native `.agent/` folder support    |
| Cursor             | Full        | Rules loaded from `.agent/skills/` |
| Windsurf           | Full        | Cascade reads skill files            |
| Claude / ChatGPT   | Partial     | Manual context injection             |
| GitHub Copilot     | Partial     | Context from open files              |

## Built-in AI Features

| Feature            | Implementation                                                 |
| :----------------- | :------------------------------------------------------------- |
| RAG Knowledge Base | `text-embedding-004` (768d) → pgvector → cosine similarity |
| AI Chat            | Gemini `gemini-2.5-flash-lite`, multi-turn, lazy creation    |
| Voice (TTS/STT)    | ElevenLabs API + Web Audio API, refundable credits             |
| Credit System      | Free: 100, Starter: 1,000, Pro: 10,000/month                   |

## Agent Readiness Checklist

- [X] `.agent/skills/` with comprehensive SKILL.md files
- [X] `.agent/workflows/` with 13 task automation playbooks
- [X] Modular file structure (avg. < 200 lines/file)
- [X] Strict TypeScript with zero `any` types
- [X] Zod validation on all API boundaries
- [X] Type-safe Drizzle ORM schema (27 tables)
- [X] 4-layer comment hierarchy on all files
- [X] Universal adapters (Payments, Email, Analytics)
- [X] i18n system (next-intl, 3 locales, localized emails)
- [X] RAG knowledge base with vector embeddings
- [X] Credit-based AI usage with atomic deduction
- [X] Voice interaction (Web Audio API + refundable credits)

See also: [ARCHITECTURE.md](./ARCHITECTURE.md) · [BACKEND.md](./BACKEND.md) · [FRONTEND.md](./FRONTEND.md)
