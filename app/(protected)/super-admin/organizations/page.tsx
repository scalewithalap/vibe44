/**
 * =============================================================================
 * ORGANIZATIONS
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { getOrganizations } from "@/app/actions/admin";
import { AdminPageShell } from "@/components/super-admin/page-shell";
import { OrganizationsTable } from "./organizations-table";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";

/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

export default async function AdminOrganizationsPage() {
  const [result, t] = await Promise.all([
    getOrganizations(),
    getTranslations("SuperAdmin.organizations"),
  ]);

  if (!result.success) {
    return (
      <AdminPageShell title={t("title")} description={t("description")}>
        <Card className="border-destructive/50 bg-destructive/10 backdrop-blur-xl">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <span>{`Failed to fetch organizations: ${result.error}`}</span>
            </div>
          </CardContent>
        </Card>
      </AdminPageShell>
    );
  }

  return (
    <AdminPageShell
      title={t("title")}
      description={t("descriptionWithCount", {
        count: result.data.organizations.length,
      })}
    >
      <OrganizationsTable initialOrgs={result.data.organizations} />
    </AdminPageShell>
  );
}
