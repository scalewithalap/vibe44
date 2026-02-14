---
description: How to safely remove a feature without breaking other features
---

# Remove Feature Workflow

> ⚠️ **CRITICAL**: Always create a backup branch before removing any feature.

## 1. Create Backup Branch

// turbo

```bash
git checkout -b backup/before-remove-[feature-name]
git push origin backup/before-remove-[feature-name]
```

## 2. Impact Analysis

Before deletion, identify ALL dependencies:

### 2.1 Find Direct References

// turbo

```bash
# Search for imports of the feature
npx grep -r "from.*[feature-name]" --include="*.ts" --include="*.tsx"
```

// turbo

```bash
# Search for component usage
npx grep -r "<FeatureName" --include="*.tsx"
```

### 2.2 Check Database Dependencies

```sql
-- In Supabase SQL Editor, check for foreign key constraints
SELECT
  tc.table_name, kcu.column_name, ccu.table_name AS foreign_table_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_name = '[table_name]';
```

### 2.3 Create Dependency Map

Document the impact before proceeding:

| Item Type      | File/Table              | Dependency Type   | Action Required  |
| :------------- | :---------------------- | :---------------- | :--------------- |
| Server Action  | `app/actions/X.ts`      | Direct import     | Delete file      |
| Component      | `components/X/Y.tsx`    | Uses action       | Remove import    |
| Page           | `app/(protected)/X/...` | Route             | Delete folder    |
| Database Table | `lib/db/schema.ts`      | Schema definition | Remove + migrate |
| Navigation     | `sidebar.tsx`           | Nav link          | Remove link      |
| API Route      | `app/api/X/route.ts`    | Endpoint          | Delete folder    |
| Types          | `lib/types/X.ts`        | Type definitions  | Delete file      |
| Config         | `lib/config.ts`         | Feature flag      | Remove entry     |

## 3. Removal Order (Bottom-Up)

**CRITICAL**: Remove in this exact order to prevent broken imports.

### 3.1 Remove UI References First

1. Remove navigation links from `components/dashboard/sidebar.tsx`
2. Remove navigation links from `components/super-admin/nav-admin.tsx` (if admin feature)
3. Remove any feature toggles in `lib/config.ts`

### 3.2 Delete Pages

Delete the page folder:

```
app/(protected)/dashboard/[feature-name]/
app/(protected)/[feature-name]/
app/(protected)/super-admin/[feature-name]/
```

### 3.3 Delete Components

Delete component folder/files:

```
components/[feature-name]/
components/dashboard/[feature-name]/
components/super-admin/[feature-name]/
```

### 3.4 Delete Server Actions

Remove from `app/actions/[feature-name].ts`

### 3.5 Delete API Routes

Delete API folder:

```
app/api/[feature-name]/
```

### 3.6 Remove Database Artifacts (if applicable)

**WARNING**: Database changes are DESTRUCTIVE. Always backup first.

1. **Update Schema** (`lib/db/schema.ts`):
   - Comment out table definition first (don't delete)
   - Remove related indexes
   - Remove relations

2. **Update RLS Policies** (`supabase/schema.sql`):
   - Comment out related policies (don't delete yet)

3. **Push Schema Change**:

// turbo

```bash
npm run db:push
```

4. **Manually Drop Table** (after verifying app works):

```sql
-- In Supabase SQL Editor
DROP TABLE IF EXISTS [table_name] CASCADE;
```

## 4. Clean Up Orphan Code

### 4.1 Remove Unused Types

Check `lib/types/` and schema exports:

// turbo

```bash
npx grep -r "FeatureType" --include="*.ts" --include="*.tsx"
```

### 4.2 Remove Unused Imports

// turbo

```bash
npm run lint -- --fix
```

### 4.3 Verify No Broken Imports

// turbo

```bash
npx tsc --noEmit
```

## 5. Update Documentation

Remove references from:

- [ ] `README.md` (if feature was listed)
- [ ] `docs/TECHNICAL_ARCHITECTURE.md`
- [ ] `CHANGELOG.md` (add removal note)
- [ ] `.agent/skills/agentnative-backend/SKILL.md` (if backend)
- [ ] `.agent/skills/agentnative-frontend/SKILL.md` (if frontend)

## 6. Verification

### 6.1 Type Check

// turbo

```bash
npx tsc --noEmit
```

### 6.2 Lint Check

// turbo

```bash
npm run lint
```

### 6.3 Build Check

// turbo

```bash
npm run build
```

### 6.4 Test Check

// turbo

```bash
npm test
```

### 6.5 E2E Test Check

// turbo

```bash
npm run test:e2e
```

### 6.6 Manual Smoke Test

- [ ] App starts without errors
- [ ] Authentication still works
- [ ] Dashboard loads correctly
- [ ] Billing/payment flows work
- [ ] No console errors in browser

## 7. Commit Strategy

```bash
# Single atomic commit
git add -A
git commit -m "feat: remove [feature-name] feature

- Removed pages: [list]
- Removed components: [list]
- Removed server actions: [list]
- Removed database tables: [list if any]
- Updated navigation and config

BREAKING CHANGE: [feature-name] feature has been removed"
```

## Rollback Procedure

If something breaks:

// turbo

```bash
# Restore from backup branch
git checkout backup/before-remove-[feature-name]
git checkout -b main-restored
git push origin main-restored --force-with-lease
```

For database rollback, use Supabase point-in-time recovery.

---

## Quick Reference: Common Features to Remove

| Feature        | Key Files                                                   |
| :------------- | :---------------------------------------------------------- |
| Projects       | `app/actions/projects.ts`, `components/dashboard/projects/` |
| Analytics      | `app/api/analytics/`, `components/analytics/`               |
| Organization   | `app/actions/organization.ts`, `components/organization/`   |
| API Keys       | `app/actions/api-keys.ts`, `components/dashboard/api-keys/` |
| Affiliate      | `app/actions/affiliate.ts`, `app/(protected)/affiliate/`    |
| Blog/Posts     | `app/actions/admin.ts` (post functions), `app/admin/posts/` |
| Knowledge Base | `app/admin/knowledge-base/`, RAG-related actions            |

---

## Checklist

- [ ] Backup branch created
- [ ] Dependency map documented
- [ ] Navigation links removed
- [ ] Pages deleted
- [ ] Components deleted
- [ ] Server actions deleted
- [ ] API routes deleted
- [ ] Database artifacts removed (if applicable)
- [ ] Unused types/imports cleaned
- [ ] TypeScript compiles
- [ ] Lint passes
- [ ] Build succeeds
- [ ] Tests pass
- [ ] Analytics tracking removed (if feature had custom events)
- [ ] Documentation updated
- [ ] Committed with descriptive message

> 📖 **Reference Docs:** [TECHNICAL_ARCHITECTURE.md](../../docs/TECHNICAL_ARCHITECTURE.md) · [TROUBLESHOOTING_GUIDE.md](../../docs/TROUBLESHOOTING_GUIDE.md)