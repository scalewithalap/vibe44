# Database Schema Reference (32 tables)

> **Source of truth**: `supabase/schema.sql` defines the full 32-table SQL schema; `lib/db/schema/` domain files (barrel: `lib/db/schema.ts`) define the Drizzle-managed application tables. All tables use UUID PKs, timestamptz, text over varchar. Hard deletes with CASCADE where explicitly declared.

| Table                      | Purpose                       | Key Columns                                                           |
| :------------------------- | :---------------------------- | :-------------------------------------------------------------------- |
| `profiles`                 | Users (links to auth.users)   | `email`, `subscription_tier`, `role`, `credits_used`, `active_org_id` |
| `subscriptions`            | Payment provider sync         | `provider`, `provider_subscription_id`, `status`                      |
| `purchases`                | One-time payment audit trail  | `provider`, `provider_payment_id`, `tier_granted`, `amount`, `status`, `product_id`, `referral_id` |
| `invoices`                 | Billing records for PDF       | `invoice_number`, `amount`, `line_items` (JSONB)                      |
| `projects`                 | User projects                 | `user_id`, `title`, `status`                                          |
| `api_keys`                 | Developer API keys            | `key_hash`, `scopes`, `rate_limit`, `usage_count`                     |
| `activity_logs`            | User audit trail              | `action`, `metadata`, `ip_address`                                    |
| `notification_preferences` | Email settings                | `marketing_emails`, `security_emails`                                 |
| `posts`                    | Blog CMS                      | `slug`, `content`, `published`, `author_id`                           |
| `blog_categories`          | Post categorization           | `name`, `slug`                                                        |
| `waitlist_subscribers`     | Pre-launch signups            | `email`, `source`                                                     |
| `contact_submissions`      | Contact form inbox            | `name`, `email`, `subject`, `message`, `status`                       |
| `newsletter_subscribers`   | Email newsletter signups      | `email`, `source`, `status`, `unsubscribed_at`                        |
| `generated_legal_docs`     | AI legal documents            | `type`, `locale`, `version`, `content`, `is_published`; legal types are versioned by `type + locale + version` |
| `ai_conversations`         | Chat threads                  | `user_id`, `status`, `message_count`; authenticated routes verify owner |
| `ai_messages`              | Chat messages                 | `conversation_id`, `role`, `content`                                  |
| `support_tickets`          | Support tickets               | `subject`, `priority`, `status`, `assigned_to`                        |
| `ticket_replies`           | Ticket threads                | `ticket_id`, `content`, `is_internal`                                 |
| `organizations`            | Multi-tenant teams            | `name`, `slug`, `owner_id`, `max_members`, `seat_count`               |
| `org_members`              | Organization membership       | `org_id`, `user_id`, `role` (owner/admin/member)                      |
| `org_invitations`          | Pending invites               | `email`, `token`, `status`, `expires_at`                              |
| `affiliates`               | Affiliate partners            | `code`, `commission_rate`, `total_earnings`, `payout_method`, `payout_email` |
| `referrals`                | Click/conversion tracking     | `affiliate_id`, `referred_user_id`, `status`, `commission_amount`, hashed `ip_address` / `user_agent` |
| `affiliate_payouts`        | Payout records                | `amount`, `status`, `payment_method`; admin completion updates `pending` rows only |
| `api_usage_logs`           | API request analytics         | `endpoint`, `method`, `status_code`, `response_time_ms`               |
| `webhook_logs`             | Webhook idempotency           | `event_id`, `provider`, `status`, `attempts`                          |
| `tier_credits`             | Credit limit mirror           | `tier_id`, `credits_limit`                                            |
| `knowledge_base`           | RAG vector storage            | `title`, `content`, `embedding` (vector 3072)                         |
| `passkeys`                 | WebAuthn credentials          | `credential_id`, `public_key`, `counter`                              |
| `webauthn_challenges`      | Challenge tokens (60s expiry) | `challenge`, `expires_at`                                             |
| `auth_events`              | Retained security event log   | `event_type`, `user_id`, `ip_address`, `severity`, `metadata`         |
| `user_legal_consents`      | GDPR consent tracking         | `user_id`, `document_type`, `version`, `consented_at`                 |

`activity_logs` are user-scoped and can cascade with profile deletion.
Privacy-minimized audit facts that must survive deletion, including
`account_deleted`, belong in `auth_events`.

## Critical SQL Functions

- `deduct_credits()` — Atomic `FOR UPDATE` lock, tier validation, activity logging, `service_role` only
- `search_knowledge_base()` — pgvector cosine similarity search
- `cleanup_expired_webauthn_challenges()` — Hourly cron cleanup

## Role Values

- `'user'` (default)
- `'super-admin'` (platform owner, hyphenated — NOT `super_admin`)

## Indexing Strategy

3-tier architecture:

- **Partial index** for RLS admin checks
- **Partial unique index** `webhook_logs_provider_event_id_unique` on `(provider, event_id)` where `event_id IS NOT NULL`
- **Provider resource unique indexes** on `(provider, provider_subscription_id)` and `(provider, provider_payment_id)` where the provider ID is present
- **20+ composite indexes** for common query patterns
- **Single-column only** where NOT leading a composite — NEVER add redundant single-column indexes

> 📖 **Deep Dive:** [docs/architecture/DATABASE.md](../../../docs/architecture/DATABASE.md)
