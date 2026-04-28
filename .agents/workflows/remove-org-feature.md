---
name: remove-org-feature
description: Use only when explicitly asked to remove the organization or multi-tenancy feature from the codebase.
disable-model-invocation: true
---

# Remove Organization Feature

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 850+ test definitions across 75+ unit test files.

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

> 📖 **Reference:** [docs/architecture/BACKEND.md](../../docs/architecture/BACKEND.md) · [docs/architecture/DATABASE.md](../../docs/architecture/DATABASE.md)

Follow every step in order. Verify build after each major deletion.

## Prerequisites

- Set the `organizations` source flag to `false` in `lib/config/app.ts` first; application code must continue using `isOrganizationsEnabled()`
- Confirm app builds and works without orgs before deleting code

## Step 1: Disable Feature Flag

```typescript
// lib/config/app.ts
features: {
  organizations: false, // seat billing auto-disables
}
```

> `isSeatsEnabled()` auto-returns `false` when orgs disabled. No separate toggle needed.

## Step 2: Remove Navigation

In `components/dashboard/layout/nav-main.tsx`:

- Remove `Building2` import from lucide-react
- Delete Organization `SidebarMenuItem` (wrapped in `isOrganizationsEnabled()`)
- Remove `config` import if unused

## Step 3: Delete Organization Pages

```bash
rm -rf app/(protected)/dashboard/organization/
rm -rf app/(protected)/dashboard/settings/organization/
```

## Step 4: Delete Organization Components

```bash
rm -rf components/dashboard/organization/
```

Removes: `org-switcher`, `org-settings-tabs`, `organization-dashboard`, `team-member-list`, `invite-member-dialog`, `invite-card`, `create-org-dialog`

## Step 5: Delete Server Actions

```bash
rm app/actions/organization.ts
```

## Step 6: Remove Seat Billing References

In `app/actions/billing.ts`:

- Delete `updateSeats` server action
- Remove `updateOrgSeatCount` imports from `lib/payments/db-sync.ts`

## Step 7: Clean Database Schema

In `lib/db/schema/organizations.ts`, remove: `organizations`, `orgMembers`, `orgInvitations`

In `supabase/schema.sql`, remove corresponding `CREATE TABLE` statements.

Migration to drop:

```sql
DROP TABLE IF EXISTS org_invitations CASCADE;
DROP TABLE IF EXISTS org_members CASCADE;
DROP TABLE IF EXISTS organizations CASCADE;
```

## Step 8: Remove Config References

In `lib/config/app.ts`:

- Remove `organizations` from `features`
- Remove `isOrganizationsEnabled()` helper
- Remove `maxMembers` from pricing tier `limits` if no longer needed

## Step 9: Clean Imports

```bash
grep -r "organization" --include="*.ts" --include="*.tsx" -l
grep -r "orgMembers\|orgInvitations\|org_members" --include="*.ts" -l
```

Fix all broken references.

## Step 10: Verify

// turbo

```bash
npm run build
npm run test
```

Both MUST pass with zero errors.
