/**
 * =============================================================================
 * ORGANIZATION
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import {
  getActiveOrgContext,
  getOrganization,
  getOrgMembers,
  getOrgInvitations,
} from "@/app/actions/organization";
import { createClient } from "@/lib/auth/server";
import { OrgSettingsTabs } from "@/components/organization/org-settings-tabs";
import { config } from "@/lib/config";
import { generatePageMetadata } from "@/lib/seo";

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
  if (!config.features.organizations) {
    const { redirect } = await import("next/navigation");
    redirect("/dashboard");
  }

  const contextResult = await getActiveOrgContext();

  if (!contextResult.success || !contextResult.data?.activeOrg) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-2xl font-bold">No Organization Selected</h2>
        <p className="text-muted-foreground mt-2">
          Please select or create an organization from the sidebar to manage
          settings.
        </p>
      </div>
    );
  }

  const { activeOrg, role } = contextResult.data;
  const isAdmin = role === "admin";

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
    return <div>Failed to load organization details</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">
          Organization Settings
        </h2>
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
