---
description: How to add or modify database tables and run migrations
---

# Database Migration Workflow

## 1. Update Schema

Edit the appropriate domain file under `lib/db/schema/` (e.g., `users.ts`, `billing.ts`, `support.ts`). If adding a new domain, create a new file and re-export from `lib/db/schema.ts`:

```typescript
export const newTable = pgTable("new_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  // Add columns following snake_case convention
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

Edit `supabase/schema.sql` and add policies:

```sql
-- Enable RLS
ALTER TABLE new_table ENABLE ROW LEVEL SECURITY;

-- SELECT policy
CREATE POLICY "Users can view own records"
ON new_table FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

-- INSERT policy
CREATE POLICY "Users can insert own records"
ON new_table FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);
```

## 4. Apply RLS via Supabase Dashboard

1. Go to SQL Editor in Supabase Dashboard
2. Paste the RLS policies
3. Execute

## 5. Add Database Indexes

Follow the 3-tier indexing strategy:

**Composite indexes** for common query patterns (user feeds, admin queues):

```typescript
// In the domain file (e.g., lib/db/schema/projects.ts)
export const newTableUserIdCreatedAtIdx = index(
  "new_table_user_id_created_at_idx",
).on(newTable.userId, newTable.createdAt);
```

**Partial indexes** for RLS admin check patterns:

```sql
-- Add to supabase/schema.sql alongside RLS policies
CREATE INDEX IF NOT EXISTS idx_new_table_role_filter
  ON new_table(id) WHERE status = 'active';
```

**Single-column indexes** only when the column is NOT the leading column of an existing composite:

```typescript
export const newTableStatusIdx = index("new_table_status_idx").on(
  newTable.status,
);
```

> ⚠️ **Rule:** Never add a single-column index if the column is already the leading column of a composite index — the composite covers it. Always sync index definitions between Drizzle schema (`lib/db/schema/`) and `supabase/schema.sql`.

## 6. Generate Types

// turbo

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/db/database.types.ts
```

## 7. Create Server Actions

Create `app/actions/new-feature.ts` with CRUD operations.

## Checklist

- [ ] Schema updated in `lib/db/schema/` domain file and re-exported from `lib/db/schema.ts`
- [ ] Database pushed with `npm run db:push`
- [ ] RLS policies added in `supabase/schema.sql`
- [ ] RLS applied in Supabase Dashboard
- [ ] Indexes added for frequently queried columns
- [ ] Server actions created with 4-step pattern
- [ ] TypeScript compiles (`npx tsc --noEmit`)

> 📖 **Reference Docs:** [TECHNICAL_ARCHITECTURE.md](../../docs/TECHNICAL_ARCHITECTURE.md) (schema overview) · [SECURITY_AUDIT.md](../../docs/SECURITY_AUDIT.md) (RLS policy patterns)
