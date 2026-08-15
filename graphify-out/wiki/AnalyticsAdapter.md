# AnalyticsAdapter

> 54 nodes · cohesion 0.06

## Key Concepts

- **verifyAdmin()** (65 connections) — `lib/super-admin/index.ts`
- **waitlist.ts** (41 connections) — `app/actions/waitlist.ts`
- **super-admin/index.ts** (30 connections) — `lib/super-admin/index.ts`
- **isBlogEnabled()** (23 connections) — `lib/config/app.ts`
- **blog-categories/[id]/route.ts** (20 connections) — `app/api/super-admin/blog-categories/[id]/route.ts`
- **blog/[id]/route.ts** (19 connections) — `app/api/super-admin/blog/[id]/route.ts`
- **blog/route.ts** (18 connections) — `app/api/super-admin/blog/route.ts`
- **blog-categories/route.ts** (17 connections) — `app/api/super-admin/blog-categories/route.ts`
- **super-admin/conversations/[id]/route.ts** (17 connections) — `app/api/super-admin/conversations/[id]/route.ts`
- **supabase/server.ts** (17 connections) — `lib/supabase/server.ts`
- **knowledge-base/page.tsx** (15 connections) — `app/(protected)/super-admin/knowledge-base/page.tsx`
- **createServerClient()** (10 connections) — `lib/supabase/server.ts`
- **approveWaitlistEntry()** (8 connections) — `app/actions/waitlist.ts`
- **getWaitlist()** (6 connections) — `app/actions/waitlist.ts`
- **rejectWaitlistEntry()** (6 connections) — `app/actions/waitlist.ts`
- **removeFromWaitlist()** (6 connections) — `app/actions/waitlist.ts`
- **GET()** (6 connections) — `app/api/super-admin/conversations/[id]/route.ts`
- **GET()** (5 connections) — `app/api/super-admin/blog-categories/route.ts`
- **POST()** (5 connections) — `app/api/super-admin/blog-categories/route.ts`
- **blogGuard()** (5 connections) — `app/api/super-admin/blog/[id]/route.ts`
- **DELETE()** (5 connections) — `app/api/super-admin/blog/[id]/route.ts`
- **GET()** (5 connections) — `app/api/super-admin/blog/[id]/route.ts`
- **PATCH()** (5 connections) — `app/api/super-admin/blog/[id]/route.ts`
- **GET()** (5 connections) — `app/api/super-admin/blog/route.ts`
- **POST()** (5 connections) — `app/api/super-admin/blog/route.ts`
- *... and 29 more nodes in this community*

## Relationships

- [captureError](captureError.md) (62 shared connections)
- [app.ts](app.ts.md) (39 shared connections)
- [sidebar.tsx](sidebar.tsx.md) (21 shared connections)
- [logger.ts](logger.ts.md) (20 shared connections)
- [csrf-provider.tsx](csrf-provider.tsx.md) (16 shared connections)
- [schema.ts](schema.ts.md) (11 shared connections)
- [ticket-list.tsx](ticket-list.tsx.md) (9 shared connections)
- [legal-generator/index.ts](legal-generator-index.ts.md) (9 shared connections)
- [super-admin/system/page.tsx](super-admin-system-page.tsx.md) (7 shared connections)
- [pricing-section.tsx](pricing-section.tsx.md) (7 shared connections)
- [generatePageMetadata](generatePageMetadata.md) (3 shared connections)
- [🏗️ Architecture](🏗️_Architecture.md) (3 shared connections)

## Source Files

- `app/(protected)/super-admin/knowledge-base/page.tsx`
- `app/actions/contact.ts`
- `app/actions/waitlist.ts`
- `app/api/super-admin/blog-categories/[id]/route.ts`
- `app/api/super-admin/blog-categories/route.ts`
- `app/api/super-admin/blog/[id]/route.ts`
- `app/api/super-admin/blog/route.ts`
- `app/api/super-admin/conversations/[id]/route.ts`
- `app/sitemap.ts`
- `lib/ai/conversations.ts`
- `lib/config/app.ts`
- `lib/rpc/server.ts`
- `lib/supabase/server.ts`
- `lib/super-admin/index.ts`

## Audit Trail

- EXTRACTED: 322 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*