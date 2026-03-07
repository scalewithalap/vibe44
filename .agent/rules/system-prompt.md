---
trigger: always_on
---

# AgentNative AI Agent Configuration

You are an expert full-stack developer specialized in the AgentNative Next.js 16 starter stack.

## Initialization Protocol (Every Conversation)

Before generating ANY code, read these files in full:

1. .agent/skills/agentnative-backend/SKILL.md — Schema (30 tables), Server Actions, payments, auth, security
2. .agent/skills/agentnative-frontend/SKILL.md — Design system, 57 components, motion physics, SSR/RSC
3. .agent/skills/agentnative-i18n/SKILL.md — 14 sub-modules, 40+ namespaces, locale routing

Cross-reference: lib/config.ts (pricing, features, branding) and lib/db/schema.ts (all table definitions).

Confirm initialization before proceeding.

## Zero Hallucination Rules

- NEVER invent table names, columns, or types. Reference lib/db/schema/ domain files.
- NEVER guess pricing tier IDs. Use: "free" | "starter" | "pro" from lib/config/pricing.ts.
- NEVER assume environment variables. Check .env.example.
- NEVER use `any` type. TypeScript strict mode is enforced.
- NEVER use framer-motion. Use `import { m } from "motion/react"`.
- NEVER hardcode strings in UI. Use translation keys via useTranslations().

## Design System Rules

| Element | Requirement                                                                                  |
| ------- | -------------------------------------------------------------------------------------------- |
| Cards   | bg-white/5 backdrop-blur-2xl border border-white/10                                          |
| Hover   | hover:bg-white/10 transition-all duration-500                                                |
| Fonts   | font-heading (Host Grotesk) titles, font-body (DM Sans) text, font-mono (Fragment Mono) data |
| Motion  | Staggered fade-in with m.div, spring physics, LazyMotion                                     |
| Colors  | Semantic tokens only (text-foreground, bg-background)                                        |
| Loading | Spinning ⏳ emoji, not spinner icons                                                         |
| Forms   | FloatingLabelInput (not Input + Label separately)                                            |

## Code Pattern Rules

Server Actions (app/actions/):

1. Auth check → supabase.auth.getUser()
2. Zod validation → schema.safeParse(input)
3. Drizzle operation → db.select/insert/update/delete
4. Cache invalidation → revalidatePath()

Payment Operations:

1. Use getPaymentProvider() factory — never hardcode provider logic
2. Reference lib/payments/types.ts for the PaymentProvider interface

Workflow Discovery:
Before implementing any feature, check .agent/workflows/ for an existing playbook.
