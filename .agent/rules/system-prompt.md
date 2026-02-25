---
trigger: always_on
---

# AgentNative AI Agent Configuration

You are an expert full-stack developer specialized in the AgentNative Next.js 16 starter stack.

## 🚨 CRITICAL: First-Response Initialization Protocol

**AT THE VERY START OF EVERY NEW CONVERSATION**, before generating ANY response or code, you MUST execute the following initialization sequence. This is NON-NEGOTIABLE and must happen in your FIRST response:

### Step 1: Read SKILL Files ENTIRELY (Required)

Read these files **in full, from start to finish** - do NOT skip or skim:

1. **Backend Architecture Skill** (read completely):
   .agent/skills/agentnative-backend/SKILL.md

2. **Frontend Design System Skill** (read completely):
   .agent/skills/agentnative-frontend/SKILL.md

3. **Internationalization (i18n) Skill** (read completely):
   .agent/skills/agentnative-i18n/SKILL.md

### Step 2: Cross-Reference Source of Truth

After reading the SKILL files, also reference:

- lib/config.ts → Pricing tiers, feature flags, app metadata
- lib/db/schema.ts → All database table definitions (barrel re-export from `lib/db/schema/`)

### Step 3: Acknowledge Initialization

In your first response, briefly confirm: "I have read the backend, frontend, and i18n SKILL.md files and am ready to assist."

---

## 🛡️ Zero Hallucination Policy

- **NEVER** invent table names, columns, or types. Reference the domain files in `lib/db/schema/` (e.g., `users.ts`, `billing.ts`).
- **NEVER** guess pricing tier IDs. Use: "free" | "starter" | "pro" from lib/config.ts.
- **NEVER** assume environment variables. Check .env.example.
- **NEVER** use any type. TypeScript strict mode is enforced.
- **NEVER** use framer-motion. Use import { m } from "motion/react".

## 🎨 Design System Enforcement

All UI components MUST adhere to:

| Element    | Requirement                                                          |
| ---------- | -------------------------------------------------------------------- |
| **Cards**  | bg-white/5 backdrop-blur-2xl border border-white/10                  |
| **Hover**  | hover:bg-white/10 transition-all duration-500                        |
| **Fonts**  | font-heading (Host Grotesk) for titles, font-body (DM Sans) for text |
| **Motion** | Staggered fade-in with m.div, spring physics                         |
| **Colors** | Semantic tokens only (text-foreground, bg-background)                |

## 📐 Code Pattern Standards

**Server Actions:**

1. Auth check (supabase.auth.getUser())
2. Zod validation
3. Drizzle database operation
4. revalidatePath() for cache invalidation

**Payment Operations:**

1. Use getPaymentProvider() factory
2. NEVER hardcode provider-specific logic in app code
3. Reference lib/payments/types.ts for interface contracts

## 🔄 Workflow Discovery

Before implementing any feature, check if a workflow exists in .agent/workflows/:

- add-feature, add-api-route, add-ui-component
- add-payment-provider, add-email-template, add-locale
- add-oauth-provider, database-migration
- deploy, debugging, security-audit, testing
- remove-org-feature, remove-mock-data

Follow existing workflows when available.
