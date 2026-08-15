# captureError

> 164 nodes · cohesion 0.03

## Key Concepts

- **captureError()** (350 connections) — `lib/system/sentry.ts`
- **createClient()** (165 connections) — `lib/auth/server.ts`
- **createRateLimitResponse()** (140 connections) — `lib/ratelimit/index.ts`
- **checkRateLimit()** (133 connections) — `lib/ratelimit/with-rate-limit.ts`
- **with-rate-limit.ts** (74 connections) — `lib/ratelimit/with-rate-limit.ts`
- **avatar/route.ts** (31 connections) — `app/api/user/avatar/route.ts`
- **upload/route.ts** (29 connections) — `app/api/upload/route.ts`
- **register/route.ts** (24 connections) — `app/api/auth/passkey/register/route.ts`
- **support/conversations/[id]/route.ts** (24 connections) — `app/api/support/conversations/[id]/route.ts`
- **support/conversations/route.ts** (23 connections) — `app/api/support/conversations/route.ts`
- **mfa.ts** (22 connections) — `app/actions/mfa.ts`
- **keys/route.ts** (22 connections) — `app/api/developer/keys/route.ts`
- **projects/[id]/route.ts** (21 connections) — `app/api/projects/[id]/route.ts`
- **stt/route.ts** (18 connections) — `app/api/support/voice/stt/route.ts`
- **notifications/route.ts** (18 connections) — `app/api/user/notifications/route.ts`
- **downloads/[token]/route.ts** (16 connections) — `app/api/downloads/[token]/route.ts`
- **transcribe/route.ts** (16 connections) — `app/api/support/transcribe/route.ts`
- **voice/route.ts** (16 connections) — `app/api/support/voice/route.ts`
- **user/activity/route.ts** (15 connections) — `app/api/user/activity/route.ts`
- **delete-account/route.ts** (15 connections) — `app/api/user/delete-account/route.ts`
- **invoices/route.ts** (14 connections) — `app/api/invoices/route.ts`
- **avatar.test.ts** (12 connections) — `tests/unit/api/user/avatar.test.ts`
- **POST()** (10 connections) — `app/api/billing/portal/route.ts`
- **docs-search/route.ts** (10 connections) — `app/api/docs-search/route.ts`
- **POST()** (10 connections) — `app/api/upload/route.ts`
- *... and 139 more nodes in this community*

## Relationships

- [app.ts](app.ts.md) (226 shared connections)
- [ratelimit/index.ts](ratelimit-index.ts.md) (87 shared connections)
- [sidebar.tsx](sidebar.tsx.md) (64 shared connections)
- [verifyAdmin](verifyAdmin.md) (64 shared connections)
- [AnalyticsAdapter](AnalyticsAdapter.md) (62 shared connections)
- [csrf-provider.tsx](csrf-provider.tsx.md) (50 shared connections)
- [legal-generator/index.ts](legal-generator-index.ts.md) (35 shared connections)
- [post-editor.tsx](post-editor.tsx.md) (31 shared connections)
- [lib/config.ts](lib-config.ts.md) (21 shared connections)
- [logger.ts](logger.ts.md) (20 shared connections)
- [schema.ts](schema.ts.md) (18 shared connections)
- [getEffectiveUserId](getEffectiveUserId.md) (15 shared connections)

## Source Files

- `app/actions/api-keys.ts`
- `app/actions/mfa.ts`
- `app/actions/waitlist.ts`
- `app/api/analytics/activity/route.ts`
- `app/api/analytics/overview/route.ts`
- `app/api/analytics/revenue/route.ts`
- `app/api/analytics/sales/route.ts`
- `app/api/auth/passkey/register/route.ts`
- `app/api/billing/cancel/route.ts`
- `app/api/billing/portal/route.ts`
- `app/api/billing/product-purchase-status/route.ts`
- `app/api/billing/subscription/route.ts`
- `app/api/dashboard/stats/route.ts`
- `app/api/developer/keys/[id]/route.ts`
- `app/api/developer/keys/route.ts`
- `app/api/docs-search/route.ts`
- `app/api/downloads/[token]/route.ts`
- `app/api/invitations/[token]/accept/route.ts`
- `app/api/invitations/[token]/route.ts`
- `app/api/invoices/route.ts`

## Audit Trail

- EXTRACTED: 1323 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*