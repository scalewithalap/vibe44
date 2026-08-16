# post-editor.tsx

> 64 nodes · cohesion 0.08

## Key Concepts

- **core.ts** (38 connections) — `app/actions/organization/core.ts`
- **isOrganizationsEnabled()** (33 connections) — `lib/config/app.ts`
- **organization.ts** (32 connections) — `app/actions/organization.ts`
- **organization/page.tsx** (27 connections) — `app/(protected)/dashboard/organization/page.tsx`
- **handleActionError()** (22 connections) — `lib/actions/error-handler.ts`
- **organization/settings/page.tsx** (16 connections) — `app/(protected)/dashboard/organization/settings/page.tsx`
- **organization/_shared.ts** (15 connections) — `app/actions/organization/_shared.ts`
- **createInvitation()** (14 connections) — `app/actions/organization/invitations.ts`
- **getOrgMembers()** (13 connections) — `app/actions/organization/members.ts`
- **createOrganization()** (12 connections) — `app/actions/organization/core.ts`
- **getActiveOrgContext()** (12 connections) — `app/actions/organization/core.ts`
- **removeMember()** (12 connections) — `app/actions/organization/members.ts`
- **updateMemberRole()** (12 connections) — `app/actions/organization/members.ts`
- **acceptInvitation()** (11 connections) — `app/actions/organization/invitations.ts`
- **getOrgInvitations()** (11 connections) — `app/actions/organization/invitations.ts`
- **isOrgAdmin()** (10 connections) — `lib/auth/org-auth.ts`
- **isPaidTier()** (10 connections) — `lib/config/pricing.ts`
- **deleteOrganization()** (9 connections) — `app/actions/organization/core.ts`
- **getOrganization()** (9 connections) — `app/actions/organization/core.ts`
- **switchActiveOrganization()** (9 connections) — `app/actions/organization/core.ts`
- **updateOrganization()** (9 connections) — `app/actions/organization/core.ts`
- **revokeInvitation()** (9 connections) — `app/actions/organization/invitations.ts`
- **OrganizationPage()** (9 connections) — `app/(protected)/dashboard/organization/page.tsx`
- **seat-limits.test.ts** (9 connections) — `tests/unit/services/seat-limits.test.ts`
- **getUserOrganizations()** (8 connections) — `app/actions/organization/core.ts`
- *... and 39 more nodes in this community*

## Relationships

- [app.ts](app.ts.md) (43 shared connections)
- [captureError](captureError.md) (31 shared connections)
- [ratelimit/index.ts](ratelimit-index.ts.md) (25 shared connections)
- [ticket-list.tsx](ticket-list.tsx.md) (20 shared connections)
- [lib/config.ts](lib-config.ts.md) (11 shared connections)
- [verifyAdmin](verifyAdmin.md) (9 shared connections)
- [logger.ts](logger.ts.md) (9 shared connections)
- [cn](cn.md) (7 shared connections)
- [dashboard.ts](dashboard.ts.md) (7 shared connections)
- [generatePageMetadata](generatePageMetadata.md) (4 shared connections)
- [sidebar.tsx](sidebar.tsx.md) (2 shared connections)
- [📱 Mobile Responsiveness & Touch Architecture](📱_Mobile_Responsiveness_&_Touch_Architecture.md) (2 shared connections)

## Source Files

- `app/(auth)/invite/[token]/page.tsx`
- `app/(protected)/dashboard/organization/page.tsx`
- `app/(protected)/dashboard/organization/settings/page.tsx`
- `app/actions/billing.ts`
- `app/actions/organization.ts`
- `app/actions/organization/_shared.ts`
- `app/actions/organization/core.ts`
- `app/actions/organization/invitations.ts`
- `app/actions/organization/members.ts`
- `components/dashboard/organization/org-settings-tabs.tsx`
- `components/dashboard/organization/org-switcher.tsx`
- `components/dashboard/organization/organization-dashboard.tsx`
- `lib/actions/error-handler.ts`
- `lib/auth/org-auth.ts`
- `lib/config/app.ts`
- `lib/config/pricing.ts`
- `next/navigation`
- `tests/unit/services/organization.test.ts`
- `tests/unit/services/seat-limits.test.ts`

## Audit Trail

- EXTRACTED: 330 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*