# devDependencies

> 25 nodes · cohesion 0.11

## Key Concepts

- **qstash/route.ts** (28 connections) — `app/api/qstash/route.ts`
- **receiver.ts** (12 connections) — `lib/qstash/receiver.ts`
- **qstash/handlers/trial-expiring.ts** (6 connections) — `lib/qstash/handlers/trial-expiring.ts`
- **POST()** (4 connections) — `app/api/qstash/route.ts`
- **qstash/handlers/cleanup-webauthn.ts** (4 connections) — `lib/qstash/handlers/cleanup-webauthn.ts`
- **qstash/handlers/email-digest.ts** (4 connections) — `lib/qstash/handlers/email-digest.ts`
- **parseVerifiedBody()** (4 connections) — `lib/qstash/receiver.ts`
- **processTask()** (3 connections) — `app/api/qstash/route.ts`
- **getReceiver()** (3 connections) — `lib/qstash/receiver.ts`
- **isReceiverConfigured()** (3 connections) — `lib/qstash/receiver.ts`
- **verifyQStashSignature()** (3 connections) — `lib/qstash/receiver.ts`
- **qstash-signature.test.ts** (3 connections) — `tests/unit/services/qstash-signature.test.ts`
- **handleCleanupWebauthn()** (2 connections) — `lib/qstash/handlers/cleanup-webauthn.ts`
- **handleEmailDigest()** (2 connections) — `lib/qstash/handlers/email-digest.ts`
- **handleTrialExpiring()** (2 connections) — `lib/qstash/handlers/trial-expiring.ts`
- **qstash.test.ts** (2 connections) — `tests/unit/services/qstash.test.ts`
- **dynamic** (1 connections) — `app/api/qstash/route.ts`
- **handlers** (1 connections) — `app/api/qstash/route.ts`
- **TaskHandler** (1 connections) — `app/api/qstash/route.ts`
- **TaskPayload** (1 connections) — `app/api/qstash/route.ts`
- **TaskPayloadSchema** (1 connections) — `app/api/qstash/route.ts`
- **IMPORTANT: This function clones the request before reading the body,** (1 connections) — `lib/qstash/receiver.ts`
- **makeRequest()** (1 connections) — `tests/unit/services/qstash-signature.test.ts`
- **mockVerify** (1 connections) — `tests/unit/services/qstash-signature.test.ts`
- **mockVerify** (1 connections) — `tests/unit/services/qstash.test.ts`

## Relationships

- [app.ts](app.ts.md) (9 shared connections)
- [db-sync.ts](db-sync.ts.md) (8 shared connections)
- [captureError](captureError.md) (5 shared connections)
- [state.ts](state.ts.md) (2 shared connections)
- [lib/config.ts](lib-config.ts.md) (1 shared connections)
- [handleResetUsage](handleResetUsage.md) (1 shared connections)
- [pricing/page.tsx](pricing-page.tsx.md) (1 shared connections)
- [developer.ts](developer.ts.md) (1 shared connections)

## Source Files

- `app/api/qstash/route.ts`
- `lib/qstash/handlers/cleanup-webauthn.ts`
- `lib/qstash/handlers/email-digest.ts`
- `lib/qstash/handlers/trial-expiring.ts`
- `lib/qstash/receiver.ts`
- `tests/unit/services/qstash-signature.test.ts`
- `tests/unit/services/qstash.test.ts`

## Audit Trail

- EXTRACTED: 55 (90%)
- INFERRED: 6 (10%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*