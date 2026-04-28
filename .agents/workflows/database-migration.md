---
name: database-migration
description: Use when creating or changing database tables, columns, constraints, Drizzle schema, indexes, SQL functions, or RLS policies.
disable-model-invocation: true
argument-hint: "[table-name]"
---

# Database Migration

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 850+ test definitions across 75+ unit test files.

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

> 📖 **Reference:** [docs/architecture/DATABASE.md](../../docs/architecture/DATABASE.md) · [docs/security/SECURITY_AUDIT.md](../../docs/security/SECURITY_AUDIT.md) (RLS patterns)

## 1. Update Schema

Edit the appropriate domain file in `lib/db/schema/`. For new domains, create a file and re-export from `lib/db/schema.ts`:

```typescript
export const newTable = pgTable("new_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

## 2. Push to Database

// turbo

```bash
npm run db:push
```

## 3. Add RLS Policies

Edit `supabase/schema.sql`:

```sql
ALTER TABLE new_table ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own records"
ON new_table FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own records"
ON new_table FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);
```

## 4. Apply RLS

Execute policies in Supabase Dashboard → SQL Editor.

## 5. Add Indexes

Follow the 3-tier strategy:

**Composite** (common query patterns):

```typescript
export const newTableUserIdCreatedAtIdx = index(
  "new_table_user_id_created_at_idx",
).on(newTable.userId, newTable.createdAt);
```

**Partial** (RLS admin checks):

```sql
CREATE INDEX IF NOT EXISTS idx_new_table_role_filter
  ON new_table(id) WHERE status = 'active';
```

**Partial unique** (idempotency):

```sql
CREATE UNIQUE INDEX IF NOT EXISTS webhook_logs_provider_event_id_unique
  ON webhook_logs(provider, event_id)
  WHERE event_id IS NOT NULL;
```

Payment provider resource IDs are also partial unique idempotency anchors:

```sql
CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_provider_subscription_id_unique
  ON subscriptions(provider, provider_subscription_id)
  WHERE provider_subscription_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS purchases_provider_payment_id_unique
  ON purchases(provider, provider_payment_id)
  WHERE provider_payment_id IS NOT NULL;
```

**Single-column** only when NOT the leading column of an existing composite.

> ⚠️ NEVER add a single-column index if the column already leads a composite. ALWAYS sync between Drizzle schema and `supabase/schema.sql`.

## 6. Generate Types

// turbo

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/db/database.types.ts
```

## 7. Create Server Actions

Create `app/actions/new-feature.ts` following the 4-step pattern (auth -> validate -> execute -> revalidate). Mutations call `revalidatePath()` and `revalidateTag(TAG, "max")` after the Drizzle write.

## Checklist

- [ ] Schema updated in `lib/db/schema/` and re-exported from `lib/db/schema.ts`
- [ ] Database pushed with `npm run db:push`
- [ ] RLS policies added in `supabase/schema.sql` and applied
- [ ] Ensure `purchases` table mutations (if added) restrict access to `service_role`
- [ ] Idempotency constraints verified for webhook event tables, including the partial `(provider, event_id)` unique index where `event_id IS NOT NULL`
- [ ] Payment provider resource uniqueness verified for `(provider, provider_subscription_id)` and `(provider, provider_payment_id)` when those IDs are present
- [ ] Indexes added for frequently queried columns
- [ ] Server actions created with 4-step pattern and cache revalidation
- [ ] TypeScript compiles (`npm run type-check`)
