---
name: database-migration
description: Add or modify database tables — Drizzle schema, RLS policies, indexes, and migration push. Use when creating new tables, adding columns, or modifying constraints.
disable-model-invocation: true
argument-hint: "[table-name]"
---

# Database Migration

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

**Single-column** only when NOT the leading column of an existing composite.

> ⚠️ NEVER add a single-column index if the column already leads a composite. ALWAYS sync between Drizzle schema and `supabase/schema.sql`.

## 6. Generate Types

// turbo

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/db/database.types.ts
```

## 7. Create Server Actions

Create `app/actions/new-feature.ts` following the 4-step pattern (auth → validate → execute → revalidate).

## Checklist

- [ ] Schema updated in `lib/db/schema/` and re-exported from `lib/db/schema.ts`
- [ ] Database pushed with `npm run db:push`
- [ ] RLS policies added in `supabase/schema.sql` and applied
- [ ] Ensure `purchases` table mutations (if added) restrict access to `service_role`
- [ ] Idempotency constraints verified for webhook event tables
- [ ] Indexes added for frequently queried columns
- [ ] Server actions created with 4-step pattern
- [ ] TypeScript compiles (`npx tsc --noEmit`)
