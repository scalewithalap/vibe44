# rpc/server.ts

> 17 nodes · cohesion 0.18

## Key Concepts

- **system/health.ts** (23 connections) — `lib/system/health.ts`
- **getSystemHealth()** (10 connections) — `lib/system/health.ts`
- **health/route.ts** (7 connections) — `app/api/health/route.ts`
- **checkBackgroundJobs()** (3 connections) — `lib/system/health.ts`
- **checkPaymentProvider()** (3 connections) — `lib/system/health.ts`
- **HealthStatus** (3 connections) — `lib/system/health.ts`
- **GET()** (2 connections) — `app/api/health/route.ts`
- **PublicHealthResponse** (2 connections) — `app/api/health/route.ts`
- **checkDatabase()** (2 connections) — `lib/system/health.ts`
- **checkRedis()** (2 connections) — `lib/system/health.ts`
- **uptime-formatted.test.ts** (2 connections) — `tests/unit/services/uptime-formatted.test.ts`
- **getFormattedUptime()** (2 connections) — `tests/unit/services/uptime-formatted.test.ts`
- **dynamic** (1 connections) — `app/api/health/route.ts`
- **DependencyStatus** (1 connections) — `lib/system/health.ts`
- **getUptimeFormatted()** (1 connections) — `lib/system/health.ts`
- **serverStartTime** (1 connections) — `lib/system/health.ts`
- **SystemHealth** (1 connections) — `lib/system/health.ts`

## Relationships

- [developer.ts](developer.ts.md) (4 shared connections)
- [🏗️ Architecture](🏗️_Architecture.md) (4 shared connections)
- [💬 AI Chat](💬_AI_Chat.md) (3 shared connections)
- [app.ts](app.ts.md) (2 shared connections)
- [knowledge-base.test.ts](knowledge-base.test.ts.md) (1 shared connections)
- [interpolate](interpolate.md) (1 shared connections)
- [payment-provider-health.test.ts](payment-provider-health.test.ts.md) (1 shared connections)

## Source Files

- `app/api/health/route.ts`
- `lib/system/health.ts`
- `tests/unit/services/uptime-formatted.test.ts`

## Audit Trail

- EXTRACTED: 41 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*