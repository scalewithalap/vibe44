---
description: How to safely remove the organization/multi-tenancy feature from the codebase
---

# Remove Organization Feature

This workflow documents how to fully strip organization code from the codebase. Follow every step in order.

## Prerequisites

- Set `config.features.organizations` to `false` in `lib/config/app.ts` first
- Verify the app builds and works without orgs before deleting code

## Step 1: Disable Feature Flag

In `lib/config/app.ts`, set:

```typescript
features: {
  organizations: false, // Disable orgs — seat billing auto-disables
}
```

> **Note:** `isSeatsEnabled()` auto-returns `false` when organizations are disabled. No separate seat billing toggle is needed.

## Step 2: Remove Navigation

In `components/dashboard/layout/nav-main.tsx`:

- Remove the `Building2` import from lucide-react
- Remove the entire Organization `SidebarMenuItem` block (wrapped in `config.features.organizations &&`)
- Remove the `config` import if no other features use it

## Step 3: Delete Organization Pages

Delete these directories entirely:

```
app/(protected)/dashboard/organization/
app/(protected)/dashboard/settings/organization/
```

## Step 4: Delete Organization Components

Delete the entire directory:

```
rm -rf components/dashboard/organization/
```

This removes:

- `org-switcher.tsx`
- `org-settings-tabs.tsx`
- `organization-dashboard.tsx`
- `team-member-list.tsx`
- `invite-member-dialog.tsx`
- `invite-card.tsx`
- `create-org-dialog.tsx`

## Step 5: Remove Server Actions

Delete `app/actions/organization.ts` entirely (1200+ lines).

## Step 6: Remove Seat Billing References

In `app/actions/billing.ts`:

- Remove the `updateSeats` server action (already guarded by `config.features.organizations`)
- Remove any `updateOrgSeatCount` imports from `lib/payments/db-sync.ts` (already gated behind `config.features.organizations`)

## Step 7: Clean Database Schema

In `lib/db/schema/organizations.ts`, remove these table definitions:

- `organizations`
- `orgMembers`
- `orgInvitations`

In `supabase/schema.sql`, remove the corresponding SQL `CREATE TABLE` statements.

Create a migration to drop the tables:

```sql
DROP TABLE IF EXISTS org_invitations CASCADE;
DROP TABLE IF EXISTS org_members CASCADE;
DROP TABLE IF EXISTS organizations CASCADE;
```

## Step 8: Remove Config References

In `lib/config/app.ts`:

- Remove `organizations` from `features`
- Remove the `isOrganizationsEnabled()` helper function
- Remove or keep `billing.seats` section (inert when orgs disabled — `isSeatsEnabled()` returns `false`)
- Remove `maxMembers` from pricing tier `limits` if no longer needed

## Step 9: Clean Imports

Run a project-wide search for any remaining references:

```bash
grep -r "organization" --include="*.ts" --include="*.tsx" -l
grep -r "orgMembers\|orgInvitations\|org_members" --include="*.ts" -l
```

Fix any broken imports or references found.

## Step 10: Verify

```bash
npm run build
npm run test
```

Both must pass with zero errors.
