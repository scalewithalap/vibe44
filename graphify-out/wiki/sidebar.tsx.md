# sidebar.tsx

> 80 nodes · cohesion 0.05

## Key Concepts

- **ratelimit/index.ts** (89 connections) — `lib/ratelimit/index.ts`
- **proxy.ts** (36 connections) — `proxy.ts`
- **contact.ts** (35 connections) — `app/actions/contact.ts`
- **newsletter.ts** (28 connections) — `app/actions/newsletter.ts`
- **getClientIp()** (28 connections) — `lib/utils.ts`
- **isRateLimitingEnabled()** (26 connections) — `lib/ratelimit/index.ts`
- **reset-password/route.ts** (22 connections) — `app/api/auth/reset-password/route.ts`
- **waitlist/route.ts** (21 connections) — `app/api/waitlist/route.ts`
- **proxy()** (20 connections) — `proxy.ts`
- **internal.ts** (17 connections) — `lib/affiliate/internal.ts`
- **track/route.ts** (15 connections) — `app/api/affiliate/track/route.ts`
- **rateLimit()** (15 connections) — `lib/ratelimit/index.ts`
- **api/legal/route.ts** (13 connections) — `app/api/legal/route.ts`
- **edgeRateLimit()** (13 connections) — `lib/ratelimit/index.ts`
- **newsletter-form.tsx** (12 connections) — `components/global/newsletter-form.tsx`
- **POST()** (11 connections) — `app/api/auth/reset-password/route.ts`
- **recordViolation()** (11 connections) — `lib/ratelimit/index.ts`
- **submitContactForm()** (10 connections) — `app/actions/contact.ts`
- **addToWaitlist()** (9 connections) — `app/actions/waitlist.ts`
- **POST()** (9 connections) — `app/api/waitlist/route.ts`
- **ratelimit.test.ts** (9 connections) — `tests/unit/services/ratelimit.test.ts`
- **subscribeToNewsletter()** (8 connections) — `app/actions/newsletter.ts`
- **GET()** (8 connections) — `app/api/affiliate/track/route.ts`
- **rate-limit-check.test.ts** (8 connections) — `tests/unit/services/rate-limit-check.test.ts`
- **updateContactSubmission()** (7 connections) — `app/actions/contact.ts`
- *... and 55 more nodes in this community*

## Relationships

- [captureError](captureError.md) (64 shared connections)
- [app.ts](app.ts.md) (56 shared connections)
- [AnalyticsAdapter](AnalyticsAdapter.md) (21 shared connections)
- [cn](cn.md) (15 shared connections)
- [ticket-list.tsx](ticket-list.tsx.md) (14 shared connections)
- [logger.ts](logger.ts.md) (14 shared connections)
- [schema.ts](schema.ts.md) (13 shared connections)
- [csrf-provider.tsx](csrf-provider.tsx.md) (13 shared connections)
- [lib/config.ts](lib-config.ts.md) (10 shared connections)
- [verifyAdmin](verifyAdmin.md) (9 shared connections)
- [pricing-section.tsx](pricing-section.tsx.md) (7 shared connections)
- [ratelimit/index.ts](ratelimit-index.ts.md) (6 shared connections)

## Source Files

- `@supabase/supabase-js`
- `app/(protected)/super-admin/contacts/[id]/page.tsx`
- `app/actions/contact.ts`
- `app/actions/newsletter.ts`
- `app/actions/waitlist.ts`
- `app/api/affiliate/track/route.ts`
- `app/api/auth/reset-password/route.ts`
- `app/api/legal/route.ts`
- `app/api/waitlist/route.ts`
- `components/auth/forms/waitlist-signup-form.tsx`
- `components/global/newsletter-form.tsx`
- `components/super-admin/contacts/contact-detail-view.tsx`
- `lib/affiliate/internal.ts`
- `lib/auth/middleware.ts`
- `lib/db/schema/marketing.ts`
- `lib/ratelimit/index.ts`
- `lib/security/alerts.ts`
- `lib/utils.ts`
- `lib/validations/index.ts`
- `proxy.ts`

## Audit Trail

- EXTRACTED: 448 (100%)
- INFERRED: 2 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*