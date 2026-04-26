/**
 * =============================================================================
 * ORGANIZATION
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

import {
  getActiveOrgContext,
  getOrganization,
  getOrgMembers,
  getOrgInvitations,
} from "@/app/actions/organization";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/auth/server";
import { OrgSettingsTabs } from "@/components/dashboard/organization/org-settings-tabs";
import { generatePageMetadata } from "@/lib/seo";
import { isOrganizationsEnabled } from "@/lib/config/app";

/**
 * Metadata.
 */
export const metadata = generatePageMetadata({
  title: "Organization Settings",
  description: "Manage your organization settings and members",
  noIndex: true,
});

/**
 * =============================================================================
 * ORGANIZATION SETTINGS PAGE
 * =============================================================================
 *
 * Dashboard for managing organization members, invites, and settings.
 *
 * ARCHITECTURE:
 * - **Context Awareness**: Resolves active organization via `getActiveOrgContext`.
 * - **Role-Based Access**: Conditionally fetches invitations only for admins.
 * - **Tabs Pattern**: Delegates detailed views to `OrgSettingsTabs` component.
 */

export default async function OrganizationSettingsPage() {
  // Feature flag guard — redirect if orgs disabled
  if (!isOrganizationsEnabled()) {
    const { redirect } = await import("next/navigation");
    redirect("/dashboard");
  }

  const contextResult = await getActiveOrgContext();
  const t = await getTranslations("Organization.settings");
  const tCommon = await getTranslations("serverErrors");

  if (!contextResult.success || !contextResult.data?.activeOrg) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-2xl font-bold">{t("noOrgSelected")}</h2>
        <p className="text-muted-foreground mt-2">{t("noOrgDescription")}</p>
      </div>
    );
  }

  const { activeOrg, role } = contextResult.data;
  const isAdmin = role === "admin" || role === "owner";

  const [orgResult, membersResult, invitationsResult] = await Promise.all([
    getOrganization(activeOrg.id),
    getOrgMembers(activeOrg.id),
    isAdmin
      ? getOrgInvitations(activeOrg.id)
      : Promise.resolve({ success: true, data: [] }),
  ]);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!orgResult.success || !orgResult.data) {
    return <div>{tCommon("loadOrgFailed")}</div>;
  }

  return (
    <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:p-8 md:pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">{t("pageTitle")}</h2>
      </div>
      <OrgSettingsTabs
        org={orgResult.data}
        members={membersResult.data || []}
        invitations={invitationsResult.data || []}
        isAdmin={isAdmin}
        userId={user?.id || ""}
      />
    </div>
  );
}
