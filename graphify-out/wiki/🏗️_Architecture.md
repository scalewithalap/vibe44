# 🏗️ Architecture

> 17 nodes · cohesion 0.14

## Key Concepts

- **rpc/server.ts** (24 connections) — `lib/rpc/server.ts`
- **routers/health.ts** (12 connections) — `lib/rpc/routers/health.ts`
- **routers/super-admin.ts** (10 connections) — `lib/rpc/routers/super-admin.ts`
- **superAdminProcedure** (3 connections) — `lib/rpc/server.ts`
- **details** (2 connections) — `lib/rpc/routers/health.ts`
- **get** (2 connections) — `lib/rpc/routers/health.ts`
- **superAdminRouter** (2 connections) — `lib/rpc/routers/super-admin.ts`
- **publicProcedure** (2 connections) — `lib/rpc/server.ts`
- **DependencyStatusSchema** (1 connections) — `lib/rpc/routers/health.ts`
- **DetailedHealthResponseSchema** (1 connections) — `lib/rpc/routers/health.ts`
- **PublicHealthResponseSchema** (1 connections) — `lib/rpc/routers/health.ts`
- **listUsers** (1 connections) — `lib/rpc/routers/super-admin.ts`
- **ListUsersInputSchema** (1 connections) — `lib/rpc/routers/super-admin.ts`
- **AuthenticatedUser** (1 connections) — `lib/rpc/server.ts`
- **base** (1 connections) — `lib/rpc/server.ts`
- **BaseContext** (1 connections) — `lib/rpc/server.ts`
- **superAdminMiddleware** (1 connections) — `lib/rpc/server.ts`

## Relationships

- [🤖 AI Agent Readiness](🤖_AI_Agent_Readiness.md) (7 shared connections)
- [app.ts](app.ts.md) (6 shared connections)
- [rpc/server.ts](rpc-server.ts.md) (4 shared connections)
- [schema.ts](schema.ts.md) (3 shared connections)
- [AnalyticsAdapter](AnalyticsAdapter.md) (3 shared connections)
- [verifyAdmin](verifyAdmin.md) (2 shared connections)
- [lib/config.ts](lib-config.ts.md) (1 shared connections)
- [pricing-section.tsx](pricing-section.tsx.md) (1 shared connections)
- [ratelimit/index.ts](ratelimit-index.ts.md) (1 shared connections)

## Source Files

- `lib/rpc/routers/health.ts`
- `lib/rpc/routers/super-admin.ts`
- `lib/rpc/server.ts`

## Audit Trail

- EXTRACTED: 47 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*