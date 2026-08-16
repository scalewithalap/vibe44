# app.ts

> 128 nodes · cohesion 0.05

## Key Concepts

- **logger.ts** (127 connections) — `lib/system/logger.ts`
- **log** (127 connections) — `lib/system/logger.ts`
- **sentry.ts** (117 connections) — `lib/system/sentry.ts`
- **db/index.ts** (109 connections) — `lib/db/index.ts`
- **db** (96 connections) — `lib/db/drizzle.ts`
- **profiles** (68 connections) — `lib/db/schema/users.ts`
- **auth/server.ts** (62 connections) — `lib/auth/server.ts`
- **invitations.ts** (41 connections) — `app/actions/organization/invitations.ts`
- **activity/index.ts** (39 connections) — `lib/activity/index.ts`
- **account-deletion.ts** (30 connections) — `lib/services/account-deletion.ts`
- **members.ts** (29 connections) — `app/actions/organization/members.ts`
- **transactions.ts** (29 connections) — `app/actions/super-admin/transactions.ts`
- **portal/route.ts** (29 connections) — `app/api/billing/portal/route.ts`
- **actions/user.ts** (27 connections) — `app/actions/user.ts`
- **jobs/handlers/email-digest.ts** (26 connections) — `lib/jobs/handlers/email-digest.ts`
- **super-admin/users.ts** (24 connections) — `app/actions/super-admin/users.ts`
- **cancel/route.ts** (24 connections) — `app/api/billing/cancel/route.ts`
- **projects/route.ts** (24 connections) — `app/api/projects/route.ts`
- **downloads/index.ts** (24 connections) — `lib/downloads/index.ts`
- **support-tickets/route.ts** (23 connections) — `app/api/super-admin/support-tickets/route.ts`
- **jobs/handlers/trial-expiring.ts** (23 connections) — `lib/jobs/handlers/trial-expiring.ts`
- **profile/route.ts** (22 connections) — `app/api/user/profile/route.ts`
- **jobs/handlers/subscription-reminder.ts** (22 connections) — `lib/jobs/handlers/subscription-reminder.ts`
- **subscription/route.ts** (21 connections) — `app/api/billing/subscription/route.ts`
- **keys/[id]/route.ts** (21 connections) — `app/api/developer/keys/[id]/route.ts`
- *... and 103 more nodes in this community*

## Relationships

- [captureError](captureError.md) (226 shared connections)
- [schema.ts](schema.ts.md) (99 shared connections)
- [ratelimit/index.ts](ratelimit-index.ts.md) (78 shared connections)
- [sidebar.tsx](sidebar.tsx.md) (56 shared connections)
- [getEffectiveUserId](getEffectiveUserId.md) (51 shared connections)
- [verifyAdmin](verifyAdmin.md) (47 shared connections)
- [post-editor.tsx](post-editor.tsx.md) (43 shared connections)
- [AnalyticsAdapter](AnalyticsAdapter.md) (39 shared connections)
- [lib/config.ts](lib-config.ts.md) (34 shared connections)
- [csrf-provider.tsx](csrf-provider.tsx.md) (28 shared connections)
- [logger.ts](logger.ts.md) (27 shared connections)
- [developer.ts](developer.ts.md) (24 shared connections)

## Source Files

- `app/(protected)/super-admin/blog/[id]/page.tsx`
- `app/(protected)/super-admin/page.tsx`
- `app/actions/organization/invitations.ts`
- `app/actions/organization/members.ts`
- `app/actions/super-admin/organizations.ts`
- `app/actions/super-admin/transactions.ts`
- `app/actions/super-admin/users.ts`
- `app/actions/user.ts`
- `app/api/analytics/activity/route.ts`
- `app/api/analytics/overview/route.ts`
- `app/api/analytics/revenue/route.ts`
- `app/api/analytics/sales/route.ts`
- `app/api/billing/cancel/route.ts`
- `app/api/billing/portal/route.ts`
- `app/api/billing/product-purchase-status/route.ts`
- `app/api/billing/subscription/route.ts`
- `app/api/dashboard/stats/route.ts`
- `app/api/developer/keys/[id]/route.ts`
- `app/api/projects/route.ts`
- `app/api/super-admin/support-tickets/[id]/route.ts`

## Audit Trail

- EXTRACTED: 1390 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*