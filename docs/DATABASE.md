# Database

> PostgreSQL 15 via Supabase. 28 tables managed by Drizzle ORM. RLS on every table. pgvector for RAG.

## Schema Overview

### Core Domain

| Table                      | Purpose                                  | Key Columns                                                                                     |
| :------------------------- | :--------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `profiles`                 | User identity + subscription state       | `role`, `subscription_tier`, `ai_credits_balance`, `stripe_customer_id`, `onboarding_completed` |
| `activity_logs`            | Audit trail (36 typed action categories) | `user_id`, `action`, `entity_type`, `entity_id`, `metadata`                                     |
| `notification_preferences` | Email opt-in/out settings                | `user_id`, `marketing_emails`, `security_emails`                                                |

### Billing Domain

| Table           | Purpose                              | Key Columns                                                                                           |
| :-------------- | :----------------------------------- | :---------------------------------------------------------------------------------------------------- |
| `subscriptions` | Active subscription records          | `user_id`, `provider_subscription_id`, `status`, `tier`, `current_period_end`, `cancel_at_period_end` |
| `purchases`     | Lifetime + digital product purchases | `user_id`, `product_id`, `provider`, `amount_in_cents`                                                |
| `invoices`      | Payment receipts                     | `user_id`, `amount_in_cents`, `status`, `invoice_url`, `line_items` (JSONB)                           |
| `webhook_logs`  | Event audit + idempotency            | `event_id` (unique per provider), `provider`, `status`, `error_message`, `attempts`                   |

### Content Domain

| Table                 | Purpose                  | Key Columns                                                            |
| :-------------------- | :----------------------- | :--------------------------------------------------------------------- |
| `posts`               | Blog articles            | `slug`, `title`, `content`, `published_at`, `category_id`, `author_id` |
| `blog_categories`     | Blog taxonomy            | `name`, `slug`                                                         |
| `contact_submissions` | Contact form entries     | `name`, `email`, `message`, `status`                                   |
| `waitlist`            | Pre-launch email capture | `email`, `referral_source`                                             |

### AI & Support Domain

| Table                  | Purpose                      | Key Columns                                                            |
| :--------------------- | :--------------------------- | :--------------------------------------------------------------------- |
| `ai_conversations`     | Chat sessions                | `user_id` (nullable for guests), `title`, `language`                   |
| `ai_messages`          | Individual messages          | `conversation_id`, `role`, `content`, `token_count`                    |
| `knowledge_base`       | RAG document store           | `title`, `content`, `embedding` (vector 768), `category`, `source_url` |
| `support_tickets`      | Help desk tickets            | `user_id`, `subject`, `status`, `priority`, `assigned_to`              |
| `ticket_replies`       | Ticket conversation thread   | `ticket_id`, `user_id`, `content`, `is_admin_reply`                    |
| `generated_legal_docs` | AI-generated legal documents | `type`, `content`, `generated_by`                                      |

### Organization Domain

| Table             | Purpose                   | Key Columns                                           |
| :---------------- | :------------------------ | :---------------------------------------------------- |
| `organizations`   | Team/company entities     | `name`, `slug`, `owner_id`, `logo_url`                |
| `org_members`     | Many-to-many users ↔ orgs | `org_id`, `user_id`, `role` (owner/admin/member)      |
| `org_invitations` | Pending team invites      | `org_id`, `email`, `role`, `invited_by`, `expires_at` |

### Developer Tools Domain

| Table            | Purpose                     | Key Columns                                                           |
| :--------------- | :-------------------------- | :-------------------------------------------------------------------- |
| `api_keys`       | API key management          | `user_id`, `key_hash` (SHA-256), `name`, `scopes`, `last_used_at`     |
| `api_usage_logs` | API request tracking        | `api_key_id`, `endpoint`, `method`, `status_code`, `response_time_ms` |
| `projects`       | User/org project management | `user_id`, `org_id`, `name`, `description`, `status`                  |

### Security Domain

| Table                 | Purpose                    | Key Columns                                                        |
| :-------------------- | :------------------------- | :----------------------------------------------------------------- |
| `passkeys`            | WebAuthn credentials       | `user_id`, `credential_id`, `public_key`, `counter`, `device_type` |
| `webauthn_challenges` | Temporary challenges (60s) | `challenge`, `user_id`, `expires_at`                               |
| `user_legal_consents` | GDPR consent tracking      | `user_id`, `document_type`, `version`, `consented_at`              |

### Affiliate Domain

| Table               | Purpose                 | Key Columns                                                |
| :------------------ | :---------------------- | :--------------------------------------------------------- |
| `affiliates`        | Affiliate accounts      | `user_id`, `code`, `commission_rate`, `status`             |
| `referrals`         | Tracked referral visits | `affiliate_id`, `referred_user_id`, `ip_hash`, `converted` |
| `affiliate_payouts` | Commission payments     | `affiliate_id`, `amount_in_cents`, `status`                |

## Drizzle ORM

### Schema Organization

```
lib/db/
├── index.ts              # Drizzle client (drizzle(pool, { schema }))
└── schema/
    ├── index.ts           # Barrel re-export of all domain files
    ├── users.ts           # profiles, activity_logs, notification_preferences
    ├── billing.ts         # subscriptions, purchases, invoices, webhook_logs
    ├── content.ts         # posts, blog_categories, contact_submissions, waitlist
    ├── ai-support.ts      # ai_conversations, ai_messages, knowledge_base, support_tickets, ticket_replies, generated_legal_docs
    ├── organizations.ts   # organizations, org_members, org_invitations
    ├── api-keys.ts        # api_keys, api_usage_logs, projects
    ├── security.ts        # passkeys, webauthn_challenges, user_legal_consents
    └── affiliates.ts      # affiliates, referrals, affiliate_payouts
```

### Usage Patterns

```typescript
import { db } from "@/lib/db";
import { profiles, subscriptions } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";

// Select with filter
const user = await db
  .select()
  .from(profiles)
  .where(eq(profiles.id, userId))
  .limit(1);

// Join
const userWithSub = await db
  .select()
  .from(profiles)
  .leftJoin(subscriptions, eq(profiles.id, subscriptions.userId))
  .where(eq(profiles.id, userId));

// Insert
const [newProject] = await db
  .insert(projects)
  .values({ name: "My Project", userId: user.id })
  .returning();

// Update with ownership
await db
  .update(projects)
  .set({ name: "Updated" })
  .where(
    and(
      eq(projects.id, projectId),
      eq(projects.userId, user.id), // Ownership gate
    ),
  );

// Delete with ownership
await db
  .delete(projects)
  .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)));
```

### Design Conventions

| Convention                 | Rationale                                                   |
| :------------------------- | :---------------------------------------------------------- |
| UUID primary keys          | Globally unique, no sequential enumeration                  |
| `timestamptz` for dates    | Timezone-aware, no UTC conversion bugs                      |
| `text` not `varchar`       | PostgreSQL treats them identically, avoids arbitrary limits |
| Hard deletes + CASCADE     | Simpler model; `activity_logs` preserves history            |
| JSONB for metadata         | Flexible extension (goals, product_usage, line_items)       |
| Indexes inside `pgTable()` | Drizzle #5064: standalone indexes crash Turbopack builds    |

## SQL Functions

### deduct_credits

Atomic credit deduction with `FOR UPDATE` row locking:

```sql
CREATE OR REPLACE FUNCTION deduct_credits(p_user_id UUID, p_cost INTEGER)
RETURNS INTEGER AS $$
DECLARE
  current_balance INTEGER;
BEGIN
  SELECT ai_credits_balance INTO current_balance
  FROM profiles WHERE id = p_user_id FOR UPDATE;

  IF current_balance < p_cost THEN
    RAISE EXCEPTION 'Insufficient credits';
  END IF;

  UPDATE profiles SET ai_credits_balance = ai_credits_balance - p_cost
  WHERE id = p_user_id;

  RETURN current_balance - p_cost;
END;
$$ LANGUAGE plpgsql;
```

### search_knowledge_base

pgvector cosine similarity search for RAG:

```sql
CREATE OR REPLACE FUNCTION search_knowledge_base(
  query_embedding vector(768),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 5
)
RETURNS TABLE (id UUID, title TEXT, content TEXT, similarity float) AS $$
BEGIN
  RETURN QUERY
  SELECT kb.id, kb.title, kb.content,
    1 - (kb.embedding <=> query_embedding) AS similarity
  FROM knowledge_base kb
  WHERE 1 - (kb.embedding <=> query_embedding) > match_threshold
  ORDER BY kb.embedding <=> query_embedding
  LIMIT match_count;
END;
$$ LANGUAGE plpgsql;
```

## Indexing Strategy

### Composite Indexes (Multi-Column)

```sql
-- API usage: filter by key + time range
CREATE INDEX idx_api_usage_logs_key_created ON api_usage_logs(api_key_id, created_at);

-- Referrals: affiliate lookup + date range
CREATE INDEX idx_referrals_affiliate_created ON referrals(affiliate_id, created_at);

-- Org members: lookup by org + user
CREATE INDEX idx_org_members_org_user ON org_members(org_id, user_id);
```

### Partial Indexes (Conditional)

```sql
-- Only index active subscriptions (skip cancelled/expired)
CREATE INDEX idx_subscriptions_active ON subscriptions(user_id)
  WHERE status IN ('active', 'trialing');

-- Only index published blog posts
CREATE INDEX idx_posts_published ON posts(published_at)
  WHERE published_at IS NOT NULL;

-- Only index pending invitations
CREATE INDEX idx_org_invitations_pending ON org_invitations(email)
  WHERE accepted_at IS NULL AND expires_at > NOW();
```

### RLS-Optimized Indexes

```sql
-- Admin check: profiles role lookup (used in every RLS admin policy)
CREATE INDEX idx_profiles_role ON profiles(id, role);
```

### Vector Index

```sql
-- pgvector cosine similarity
CREATE INDEX idx_knowledge_base_embedding ON knowledge_base
  USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
```

## Row-Level Security (RLS)

All policies are defined in `supabase/schema.sql` and applied via the Supabase SQL Editor.

```sql
-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Users read own data
CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  USING ((select auth.uid()) = user_id);

-- Users create own data
CREATE POLICY "Users can create projects"
  ON projects FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

-- Users update own data
CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  USING ((select auth.uid()) = user_id);

-- Admin override
CREATE POLICY "Admins can view all projects"
  ON projects FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super-admin')
  );
```

**Performance:** Use `(select auth.uid())` (subquery) — cached once per query, not evaluated per row.

## Migration Commands

```bash
npm run db:push      # Push schema changes directly to Supabase (development)
npm run db:generate  # Generate migration SQL files (production deployments)
npm run db:studio    # Open Drizzle Studio (visual database editor at localhost:4983)
```

### Production Migrations

1. Make schema changes in `lib/db/schema/` domain files
2. `npm run db:generate` → creates versioned SQL in `drizzle/` directory
3. Review generated SQL
4. Apply to production via Supabase Dashboard → SQL Editor or CI pipeline

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
