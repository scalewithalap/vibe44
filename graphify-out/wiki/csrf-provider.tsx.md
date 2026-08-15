# csrf-provider.tsx

> 58 nodes · cohesion 0.07

## Key Concepts

- **chat/route.ts** (50 connections) — `app/api/support/chat/route.ts`
- **knowledge-base/route.ts** (27 connections) — `app/api/super-admin/knowledge-base/route.ts`
- **createServiceRoleClient()** (25 connections) — `lib/supabase/server.ts`
- **POST()** (23 connections) — `app/api/support/chat/route.ts`
- **conversations.ts** (22 connections) — `lib/ai/conversations.ts`
- **super-admin/conversations/route.ts** (17 connections) — `app/api/super-admin/conversations/route.ts`
- **embeddings.ts** (13 connections) — `lib/ai/embeddings.ts`
- **parsePaginationQuery()** (12 connections) — `lib/validations/query.ts`
- **reply/route.ts** (11 connections) — `app/api/super-admin/conversations/[id]/reply/route.ts`
- **query.ts** (9 connections) — `lib/validations/query.ts`
- **GET()** (8 connections) — `app/api/super-admin/knowledge-base/route.ts`
- **getAIProvider()** (8 connections) — `lib/ai/index.ts`
- **aiConversations** (8 connections) — `lib/db/schema/support.ts`
- **GET()** (7 connections) — `app/api/super-admin/conversations/route.ts`
- **PATCH()** (7 connections) — `app/api/super-admin/knowledge-base/route.ts`
- **POST()** (7 connections) — `app/api/super-admin/knowledge-base/route.ts`
- **updateConversationStatus()** (6 connections) — `lib/ai/conversations.ts`
- **generateEmbedding()** (6 connections) — `lib/ai/embeddings.ts`
- **searchKnowledgeBase()** (6 connections) — `lib/ai/embeddings.ts`
- **getEmbeddingProvider()** (6 connections) — `lib/ai/index.ts`
- **broadcast.ts** (6 connections) — `lib/realtime/broadcast.ts`
- **addMessage()** (5 connections) — `lib/ai/conversations.ts`
- **createConversation()** (4 connections) — `lib/ai/conversations.ts`
- **getConversationForUser()** (4 connections) — `lib/ai/conversations.ts`
- **getOrCreateConversation()** (4 connections) — `lib/ai/conversations.ts`
- *... and 33 more nodes in this community*

## Relationships

- [captureError](captureError.md) (50 shared connections)
- [app.ts](app.ts.md) (28 shared connections)
- [AnalyticsAdapter](AnalyticsAdapter.md) (16 shared connections)
- [ai/index.ts](ai-index.ts.md) (15 shared connections)
- [sidebar.tsx](sidebar.tsx.md) (13 shared connections)
- [schema.ts](schema.ts.md) (7 shared connections)
- [pricing-section.tsx](pricing-section.tsx.md) (3 shared connections)
- [ratelimit/index.ts](ratelimit-index.ts.md) (3 shared connections)
- [lib/config.ts](lib-config.ts.md) (2 shared connections)
- [dashboard.ts](dashboard.ts.md) (2 shared connections)
- [verifyAdmin](verifyAdmin.md) (2 shared connections)
- [Dashboard](Dashboard.md) (2 shared connections)

## Source Files

- `app/api/super-admin/conversations/[id]/reply/route.ts`
- `app/api/super-admin/conversations/route.ts`
- `app/api/super-admin/knowledge-base/route.ts`
- `app/api/support/chat/route.ts`
- `lib/ai/conversations.ts`
- `lib/ai/embeddings.ts`
- `lib/ai/index.ts`
- `lib/db/schema/support.ts`
- `lib/ratelimit/index.ts`
- `lib/ratelimit/with-rate-limit.ts`
- `lib/realtime/broadcast.ts`
- `lib/supabase/server.ts`
- `lib/validations/query.ts`
- `tests/unit/ai/conversations.test.ts`
- `tests/unit/services/ai-embeddings.test.ts`
- `tests/unit/utils/query-params.test.ts`

## Audit Trail

- EXTRACTED: 255 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*