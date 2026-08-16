# pricing-section.tsx

> 24 nodes · cohesion 0.18

## Key Concepts

- **super-admin/impersonation.ts** (45 connections) — `lib/super-admin/impersonation.ts`
- **actions/impersonation.ts** (31 connections) — `app/actions/impersonation.ts`
- **impersonation-cookie.ts** (15 connections) — `lib/super-admin/impersonation-cookie.ts`
- **startImpersonationAction()** (9 connections) — `app/actions/impersonation.ts`
- **stopImpersonationAction()** (9 connections) — `app/actions/impersonation.ts`
- **getImpersonationContext()** (9 connections) — `lib/super-admin/impersonation.ts`
- **verifySignedImpersonationCookieValue()** (7 connections) — `lib/super-admin/impersonation-cookie.ts`
- **getImpersonatedAuthUser()** (5 connections) — `app/actions/impersonation.ts`
- **getImpersonatedUserProfile()** (5 connections) — `app/actions/impersonation.ts`
- **clearImpersonationCookie()** (5 connections) — `lib/super-admin/impersonation.ts`
- **signImpersonationPayload()** (5 connections) — `lib/super-admin/impersonation-cookie.ts`
- **readImpersonationCookie()** (5 connections) — `lib/super-admin/impersonation.ts`
- **setImpersonationCookie()** (5 connections) — `lib/super-admin/impersonation.ts`
- **signEncodedPayload()** (4 connections) — `lib/super-admin/impersonation-cookie.ts`
- **getImpersonationStatusAction()** (3 connections) — `app/actions/impersonation.ts`
- **getSigningSecret()** (3 connections) — `lib/super-admin/impersonation-cookie.ts`
- **IMPERSONATION_COOKIE_NAME** (3 connections) — `lib/super-admin/impersonation-cookie.ts`
- **encodePayload()** (2 connections) — `lib/super-admin/impersonation-cookie.ts`
- **hasRequiredFields()** (2 connections) — `lib/super-admin/impersonation-cookie.ts`
- **IMPERSONATION_MAX_AGE_MS** (2 connections) — `lib/super-admin/impersonation-cookie.ts`
- **ImpersonationCookiePayload** (2 connections) — `lib/super-admin/impersonation-cookie.ts`
- **ImpersonationContext** (2 connections) — `lib/super-admin/impersonation.ts`
- **revalidateImpersonationPayload()** (2 connections) — `lib/super-admin/impersonation.ts`
- **ImpersonatedUserProfile** (1 connections) — `app/actions/impersonation.ts`

## Relationships

- [app.ts](app.ts.md) (19 shared connections)
- [ratelimit/index.ts](ratelimit-index.ts.md) (11 shared connections)
- [captureError](captureError.md) (8 shared connections)
- [AnalyticsAdapter](AnalyticsAdapter.md) (7 shared connections)
- [sidebar.tsx](sidebar.tsx.md) (7 shared connections)
- [📱 Mobile Responsiveness & Touch Architecture](📱_Mobile_Responsiveness_&_Touch_Architecture.md) (5 shared connections)
- [state.ts](state.ts.md) (4 shared connections)
- [csrf-provider.tsx](csrf-provider.tsx.md) (3 shared connections)
- [lib/config.ts](lib-config.ts.md) (3 shared connections)
- [schema.ts](schema.ts.md) (2 shared connections)
- [ticket-list.tsx](ticket-list.tsx.md) (2 shared connections)
- [verifyAdmin](verifyAdmin.md) (2 shared connections)

## Source Files

- `app/actions/impersonation.ts`
- `lib/super-admin/impersonation-cookie.ts`
- `lib/super-admin/impersonation.ts`

## Audit Trail

- EXTRACTED: 131 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*