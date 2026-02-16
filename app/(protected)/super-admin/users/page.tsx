/**
 * =============================================================================
 * USERS
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { getUsers } from "@/app/actions/admin";
import { AdminPageShell } from "@/components/super-admin/page-shell";
import { UsersTable } from "@/components/super-admin/users/users-table";
import { getTranslations } from "next-intl/server";

/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const [result, t] = await Promise.all([
    getUsers(),
    getTranslations("SuperAdmin.users"),
  ]);

  if (!result.success) {
    return (
      <AdminPageShell title={t("title")} description={t("description")}>
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive">
          <span>{`${t("fetchError")}: ${result.error}`}</span>
        </div>
      </AdminPageShell>
    );
  }

  return (
    <AdminPageShell title={t("title")} description={t("description")}>
      <UsersTable initialUsers={result.data.users} />
    </AdminPageShell>
  );
}
