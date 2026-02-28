# Workflows

> 14 agent workflows for common development tasks. Each workflow is a step-by-step guide located in `.agent/workflows/`.

## Workflow Reference

| Workflow             | File                      | Purpose                             |
| :------------------- | :------------------------ | :---------------------------------- |
| Add Feature          | `add-feature.md`          | End-to-end feature scaffolding      |
| Add API Route        | `add-api-route.md`        | New API route with validation       |
| Add UI Component     | `add-ui-component.md`     | Component following design system   |
| Add Payment Provider | `add-payment-provider.md` | New provider for Universal Adapter  |
| Add Email Template   | `add-email-template.md`   | New email with i18n content         |
| Add Locale           | `add-locale.md`           | New language with 100% key parity   |
| Add OAuth Provider   | `add-oauth-provider.md`   | Social login (Google, GitHub, etc.) |
| Database Migration   | `database-migration.md`   | Schema changes + RLS policies       |
| Deploy               | `deploy.md`               | Production deployment checklist     |
| Debugging            | `debugging.md`            | Troubleshooting common issues       |
| Security Audit       | `security-audit.md`       | Security review checklist           |
| Testing              | `testing.md`              | Unit + E2E test creation            |
| Remove Org Feature   | `remove-org-feature.md`   | Remove multi-tenancy cleanly        |
| Remove Mock Data     | `remove-mock-data.md`     | Remove demo data for production     |

## Using Workflows

Workflows are designed for AI agents (like GitHub Copilot, Cursor, or Antigravity) to follow step-by-step. They can also be followed manually.

### With AI Agents

Use the slash command in your AI coding assistant:

```
/add-feature
/database-migration
/deploy
```

### Manually

Read the workflow file in `.agent/workflows/` and follow each step.

## Workflow Summaries

### Add Feature (`add-feature.md`)

1. Define feature scope and data model.
2. Add database tables (Drizzle schema + RLS).
3. Create Server Actions with validation.
4. Build UI components with Glass 2.0.
5. Add translations (all 3 locales).
6. Add tests (unit + E2E).
7. Update documentation.

### Add API Route (`add-api-route.md`)

1. Create route file in `app/api/{name}/route.ts`.
2. Add auth check (if protected).
3. Add Zod validation on request body.
4. Implement rate limiting.
5. Add CSRF exemption if needed.
6. Add to oRPC router (if applicable).

### Add UI Component (`add-ui-component.md`)

1. Create component in `components/{area}/`.
2. Apply Glass 2.0 surface system.
3. Use `font-heading` / `font-body` typography.
4. Add `m.div` spring animations.
5. Use semantic color tokens.
6. Add `aria-label` on icon buttons.
7. Add Enter key support on dialogs/modals with `CornerDownLeft` indicator.
8. Use spinning `⏳` emoji for loading states.
9. Add translation keys (no hardcoded strings).
10. Test dark mode + mobile responsive.

### Database Migration (`database-migration.md`)

1. Define table in the appropriate `lib/db/schema/` domain file (e.g., `users.ts`, `billing.ts`).
2. Add RLS policies in `supabase/schema.sql`.
3. Run `npm run db:push` (dev) or `npm run db:generate` (prod).
4. Create Server Actions for CRUD.
5. Add Zod validation schemas.

### Add Payment Provider (`add-payment-provider.md`)

1. Create `lib/payments/providers/{name}.ts`.
2. Implement `PaymentProvider` interface.
3. Register in factory (`lib/payments/index.ts`).
4. Create webhook route (`app/api/webhooks/{name}/route.ts`).
5. Add env vars to `.env.example`.
6. Add product ID mappings.

### Add Email Template (`add-email-template.md`)

1. Define content in `locales/emails/{lang}.ts` (all 3 languages).
2. Create render function in `lib/email/templates.ts`.
3. Trigger from Server Action or background task.

### Add Locale (`add-locale.md`)

1. Create `{lang}.ts` in each sub-module of `locales/frontend/`.
2. Create root aggregator `locales/frontend/{lang}.ts`.
3. Add to `i18n/routing.ts` and `middleware.ts`.
4. Verify 100% key parity with existing locales.
5. Run `npx tsx scripts/find-missing-translations.ts` to confirm zero discrepancies.

### Add OAuth Provider (`add-oauth-provider.md`)

1. Enable provider in Supabase Dashboard → Auth → Providers.
2. Add to `lib/config/app.ts` social auth config.
3. Update `components/auth/social-buttons.tsx`.
4. Add translations to locale files.

### Deploy (`deploy.md`)

1. Push to main branch.
2. Verify environment variables in Vercel/Railway.
3. Run post-deploy checklist (auth, payments, webhooks, email).

### Debugging (`debugging.md`)

Common patterns:

- **Build errors:** Check `npm run type-check` output.
- **Auth issues:** Verify Supabase URL + keys, check RLS policies.
- **Payment webhooks:** Check `webhook_logs` table, verify webhook secret.
- **Email not sending:** Verify API key, check provider logs.

### Security Audit (`security-audit.md`)

1. Auth check on every Server Action.
2. Zod validation on all inputs.
3. Ownership verification before mutations.
4. RLS policies on all tables.
5. Rate limiting on public endpoints.
6. Generic error messages (no stack traces).
7. CSRF protection on mutating endpoints.

### Testing (`testing.md`)

**Unit Tests (Vitest):**

```bash
npm run test
```

**E2E Tests (Playwright):**

```bash
npm run test:e2e
```

Priority test targets: Auth flow, checkout, dashboard data loading, AI chat.

### Remove Org Feature (`remove-org-feature.md`)

Cleanly removes multi-tenancy if you don't need it:

1. Remove org-related tables from schema.
2. Remove org components and pages.
3. Remove org Server Actions.
4. Update middleware (remove org context).
5. Clean locale files.

### Remove Mock Data (`remove-mock-data.md`)

Removes all demo/mock data when your database has real data:

1. Set `USE_MOCK_DATA = false` in `lib/constants/mock-data.ts`.
2. Delete `lib/constants/mock-data.ts` if no longer needed.
3. Remove mock data imports from all 6 consumer files.
4. Verify dashboard displays empty states or real data.
5. Run `npm run type-check` to confirm no broken imports.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
