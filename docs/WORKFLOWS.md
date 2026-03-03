# Workflows

> 14 step-by-step playbooks in `.agent/workflows/` that guide AI coding agents through complex operations. Each workflow is a decision tree — not a tutorial — designed to produce correct output on the first attempt.

## How Workflows Work

Workflows are markdown files in `.agent/workflows/` that AI coding agents read before performing a task. Each workflow:

1. **Loads context** — directs the agent to read specific SKILL.md sections and source files
2. **Defines the procedure** — step-by-step instructions with decision points
3. **Enforces patterns** — references actual code conventions, not abstract guidelines
4. **Includes verification** — a checklist to validate the output

## Workflow Inventory

| Workflow             | File                      | Purpose                                                      |
| :------------------- | :------------------------ | :----------------------------------------------------------- |
| Add Feature          | `add-feature.md`          | Full-stack feature: schema → action → UI → RLS → i18n        |
| Add API Route        | `add-api-route.md`        | oRPC procedure or Route Handler with auth + validation       |
| Add UI Component     | `add-ui-component.md`     | Glassmorphism 2.0 component with motion and accessibility    |
| Add Payment Provider | `add-payment-provider.md` | New provider implementing PaymentProvider interface          |
| Add Email Template   | `add-email-template.md`   | Email template with i18n content across all 3 locales        |
| Add Locale           | `add-locale.md`           | New language with 100% key parity verification               |
| Add OAuth Provider   | `add-oauth-provider.md`   | Supabase OAuth configuration + callback handling             |
| Database Migration   | `database-migration.md`   | Schema change → Drizzle push → RLS policies                  |
| Deploy               | `deploy.md`               | Vercel/Railway deployment with env var checklist             |
| Debugging            | `debugging.md`            | Systematic triage: logs → classify → fix → verify            |
| Security Audit       | `security-audit.md`       | OWASP-aligned audit: auth → RLS → input → webhooks → headers |
| Testing              | `testing.md`              | E2E (Playwright) + Unit (Vitest) test creation               |
| Remove Org Feature   | `remove-org-feature.md`   | Safely disable multi-tenancy without breaking the app        |
| Remove Mock Data     | `remove-mock-data.md`     | Clean up demo data for production launch                     |

## Usage

### With AI Coding Agents

Reference workflows directly in your prompts:

```text
Read .agent/workflows/add-feature.md, then build a [feature name] feature.
```

The workflow tells the agent exactly which files to read, what pattern to follow, and how to verify the output.

### With Slash Commands

If your IDE supports slash commands, each workflow maps to a command:

```
/add-feature       → Build a full-stack feature
/add-api-route     → Create an API endpoint
/add-ui-component  → Build a design system component
/database-migration → Modify the database schema
/deploy            → Deploy to production
/debugging         → Troubleshoot an issue
/security-audit    → Run a security review
/testing           → Write tests
```

## Workflow Structure

Every workflow follows this template:

```markdown
---
description: [What this workflow does]
---

## Pre-Work

Read: [specific SKILL.md sections and source files]

## Steps

1. [Action with specific file paths and patterns]
2. [Decision point: if X, do Y; if Z, do W]
3. ...

## Verification

- [ ] TypeScript compiles: npx tsc --noEmit
- [ ] Lint passes: npm run lint
- [ ] [Feature-specific checks]
```

## Relationship to SKILL.md Files

Workflows reference SKILL.md files for context but don't duplicate them:

| Resource                              | Contains                          | Used For                   |
| :------------------------------------ | :-------------------------------- | :------------------------- |
| `.agent/skills/agentnative-backend/`  | Schema, patterns, security        | Backend context injection  |
| `.agent/skills/agentnative-frontend/` | Design system, components, motion | Frontend context injection |
| `.agent/skills/agentnative-i18n/`     | Namespaces, routing, conventions  | i18n context injection     |
| `.agent/workflows/`                   | Step-by-step procedures           | Task execution playbooks   |

SKILL.md = "what the architecture looks like" | Workflows = "how to change it safely"

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
