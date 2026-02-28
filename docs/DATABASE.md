# Database

> Complete database reference. Covers all 28 tables, Drizzle ORM patterns, migrations, SQL functions, and RLS policies.

## Overview

| Property    | Value                                 |
| :---------- | :------------------------------------ |
| Database    | PostgreSQL (Supabase)                 |
| ORM         | Drizzle ORM                           |
| Schema File | `lib/db/schema.ts` (barrel re-export) |
| Tables      | 27                                    |
| PK Strategy | UUID                                  |
| Timestamps  | `timestamptz` (timezone-aware)        |
| String Type | `text` (not `varchar`)                |
| Deletion    | Hard deletes with CASCADE             |

## Schema Reference (28 Tables)

### Core

| Table                      | Purpose                                | Key Columns                                                                                                                 |
| :------------------------- | :------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| `profiles`                 | User profiles (linked to `auth.users`) | `email`, `subscription_tier`, `role`, `credits_used`, `active_org_id`, `experience_level`, `goals` (JSONB), `product_usage` |
| `projects`                 | User projects                          | `user_id`, `title`, `status`                                                                                                |
| `activity_logs`            | User audit trail                       | `action`, `metadata`, `ip_address`                                                                                          |
| `notification_preferences` | Email notification settings            | `marketing_emails`, `security_emails`                                                                                       |

### Billing

| Table           | Purpose                                | Key Columns                                                                               |
| :-------------- | :------------------------------------- | :---------------------------------------------------------------------------------------- |
| `subscriptions` | Active subscriptions (provider-synced) | `provider`, `provider_subscription_id`, `status`                                          |
| `purchases`     | One-time payment records               | `provider`, `tier_granted`, `amount`, `referral_id`                                       |
| `invoices`      | Invoice records for PDF generation     | `invoice_number`, `amount`, `line_items` (JSONB). INSERT: service_role only, admin DELETE |

### Content & Blog

| Table                  | Purpose                      | Key Columns                                     |
| :--------------------- | :--------------------------- | :---------------------------------------------- |
| `posts`                | Blog CMS entries             | `slug`, `content`, `published`, `author_id`     |
| `blog_categories`      | Post categorization          | `name`, `slug`                                  |
| `waitlist`             | Pre-launch email signups     | `email`, `source`                               |
| `contact_submissions`  | Contact form inbox           | `name`, `email`, `subject`, `message`, `status` |
| `generated_legal_docs` | AI-generated legal documents | `type`, `content`, `version`, `is_published`    |

### AI & Support

| Table              | Purpose                  | Key Columns                                    |
| :----------------- | :----------------------- | :--------------------------------------------- |
| `ai_conversations` | Chat threads             | `user_id`, `status`, `message_count`           |
| `ai_messages`      | Individual chat messages | `conversation_id`, `role`, `content`           |
| `support_tickets`  | Support ticket records   | `subject`, `priority`, `status`, `assigned_to` |
| `ticket_replies`   | Ticket thread replies    | `ticket_id`, `content`, `is_internal`          |
| `knowledge_base`   | RAG vector storage       | `title`, `content`, `embedding` (vector 768)   |

### Organizations

| Table             | Purpose                 | Key Columns                                             |
| :---------------- | :---------------------- | :------------------------------------------------------ |
| `organizations`   | Multi-tenant teams      | `name`, `slug`, `owner_id`, `max_members`, `seat_count` |
| `org_members`     | Organization membership | `org_id`, `user_id`, `role` (owner/admin/member)        |
| `org_invitations` | Pending invitations     | `email`, `token`, `status`, `expires_at`                |

### Affiliate System

| Table               | Purpose                   | Key Columns                                   |
| :------------------ | :------------------------ | :-------------------------------------------- |
| `affiliates`        | Affiliate partners        | `code`, `commission_rate`, `total_earnings`   |
| `referrals`         | Click/conversion tracking | `affiliate_id`, `status`, `commission_amount` |
| `affiliate_payouts` | Payout records            | `amount`, `status`, `payment_method`          |

| Table                 | Purpose                           | Key Columns                                             |
| :-------------------- | :-------------------------------- | :------------------------------------------------------ |
| `api_keys`            | Developer API keys                | `key_hash`, `scopes`, `rate_limit`, `usage_count`       |
| `api_usage_logs`      | API request analytics             | `endpoint`, `method`, `status_code`, `response_time_ms` |
| `passkeys`            | WebAuthn credentials              | `credential_id`, `public_key`, `counter`                |
| `webauthn_challenges` | Temporary passkey auth challenges | `challenge`, `user_id`, `expires_at`                    |
| `webhook_logs`        | Webhook idempotency tracking      | `event_id`, `provider`, `status`, `attempts`            |

> **Schema Drift Note:** `blog_categories` and `posts` tables are defined in both Drizzle schema (`lib/db/schema/`) and `supabase/schema.sql` with full RLS policies. `blog_categories` is defined before `posts` to satisfy FK constraints.

## Role Values

The `profiles.role` column uses these values:

| Value           | Description                                              |
| :-------------- | :------------------------------------------------------- |
| `'user'`        | Default authenticated user                               |
| `'super-admin'` | Platform owner/admin (**hyphenated**, NOT `super_admin`) |

Organization roles (`org_members.role`) are **separate** from platform roles:

| Value      | Description                     |
| :--------- | :------------------------------ |
| `'owner'`  | Organization creator            |
| `'admin'`  | Can manage members and settings |
| `'member'` | Can view and participate        |

## SQL Functions

Two critical functions exist as stored procedures:

### `deduct_credits(user_id, amount, action)`

Atomically deducts AI credits with a `FOR UPDATE` row lock to prevent race conditions.

### `search_knowledge_base(query_embedding, threshold, count)`

Performs cosine similarity search using pgvector's IVFFlat index. Returns the most relevant knowledge base entries for RAG context injection.

## Drizzle ORM Usage

### Client Setup

```typescript
import { db } from "@/lib/db";
import { profiles, projects } from "@/lib/db/schema";
```

### Common Patterns

**Insert:**

```typescript
const [project] = await db
  .insert(projects)
  .values({ userId: user.id, title: "New Project" })
  .returning();
```

**Select with filter:**

```typescript
const userProjects = await db
  .select()
  .from(projects)
  .where(eq(projects.userId, user.id))
  .orderBy(desc(projects.createdAt));
```

**Update:**

```typescript
await db
  .update(profiles)
  .set({ displayName: "New Name" })
  .where(eq(profiles.id, user.id));
```

**Delete:**

```typescript
await db
  .delete(projects)
  .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)));
```

**Join:**

```typescript
const tickets = await db
  .select()
  .from(supportTickets)
  .leftJoin(ticketReplies, eq(ticketReplies.ticketId, supportTickets.id))
  .where(eq(supportTickets.userId, user.id));
```

## Indexing Strategy

The database uses a 3-tier indexing architecture optimized for Supabase RLS performance:

### Partial Index for RLS Admin Checks

Every RLS admin policy uses `EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super-admin')`. A partial index eliminates sequential scans:

```sql
CREATE INDEX idx_profiles_role_super_admin ON profiles(id) WHERE role = 'super-admin';
```

### Composite Indexes

Composite indexes serve common query patterns (user feeds, admin queues, analytics):

| Table              | Index                                                       | Pattern             |
| :----------------- | :---------------------------------------------------------- | :------------------ |
| `activity_logs`    | `(user_id, created_at DESC)`                                | User activity feed  |
| `api_usage_logs`   | `(user_id, created_at DESC)`, `(endpoint, created_at DESC)` | Analytics queries   |
| `invoices`         | `(user_id, invoice_date DESC)`                              | Billing history     |
| `ai_conversations` | `(user_id, status)`, `(user_id, created_at DESC)`           | Conversation lists  |
| `support_tickets`  | `(user_id, status)`, `(status, created_at DESC)`            | Ticket queues       |
| `webhook_logs`     | `(provider, status)`, `(status, created_at DESC)`           | Monitoring/retry    |
| `org_members`      | `(org_id, user_id)`, `(org_id, role)`                       | Membership lookups  |
| `org_invitations`  | `(org_id, status)`                                          | Pending invites     |
| `referrals`        | `(affiliate_id, status)`, `(affiliate_id, clicked_at DESC)` | Conversion tracking |

### Single-Column Indexes

Used only for low-cardinality filters or unique lookup patterns (e.g., `profiles.email`, `profiles.customer_id`, `invoices.status`).

> **Rule:** Never add a single-column index if the column is already the leading column of a composite index — the composite covers it.

## Migrations

### Push Schema Changes (Development)

```bash
npm run db:push
```

This directly applies schema changes to the database. Use this during development for fast iteration.

### Generate Migration Files (Production)

```bash
npm run db:generate
```

This generates SQL migration files that can be reviewed and version-controlled. Use this before deploying to production.

### Visual Database Editor

```bash
npm run db:studio
```

Opens Drizzle Studio — a visual database browser at `https://local.drizzle.studio`.

## Row-Level Security (RLS)

Every table has RLS policies defined in `supabase/schema.sql`. Key patterns:

```sql
-- Users can only read their own data
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING ((select auth.uid()) = id);

-- Users can only update their own data
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING ((select auth.uid()) = id);
```

> **Note:** Always use `(select auth.uid())` (with subquery) instead of `auth.uid()` directly. The subquery is cached and evaluated once per query, not per row.

## Adding a New Table

Follow the [database-migration workflow](../.agent/workflows/database-migration.md):

1. Define the table in the appropriate domain file under `lib/db/schema/` (e.g., `users.ts`, `billing.ts`, `support.ts`), then re-export from `lib/db/schema.ts`
2. Add RLS policies in `supabase/schema.sql`
3. Run `npm run db:push` (dev) or `npm run db:generate` (prod)
4. Add corresponding Server Actions in `app/actions/`
5. Add Zod validation schemas in `lib/validations/`

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
