/**
 * =============================================================================
 * ORGANIZATION
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

import { OrganizationDashboard } from "@/components/dashboard/organization/organization-dashboard";
import {
  getActiveOrgContext,
  getOrgMembers,
  getOrgInvitations,
} from "@/app/actions/organization";
import { getSubscriptionStatus } from "@/app/actions/billing";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { CreateOrgDialog } from "@/components/dashboard/organization/create-org-dialog";
import { Building2, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { config } from "@/lib/config";
import { generatePageMetadata } from "@/lib/seo";

/**
 * =============================================================================
 * ORGANIZATION PAGE
 * =============================================================================
 *
 * Server Component that fetches organization data and passes it to the dashboard.
 *
 * ARCHITECTURE:
 * - **Server-Side Rendering**: Fetches members and invitations securely on the server.
 * - **Force Dynamic**: Ensures the page is not statically cached.
 */

export const metadata = generatePageMetadata({
  title: "Organization",
  description: "Manage your team members and permissions.",
  noIndex: true,
});

/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

/** Tiers that allow organization creation */
const ALLOWED_ORG_TIERS = ["pro", "agency", "enterprise"];

export default async function OrganizationPage() {
  // Feature flag guard — redirect if orgs disabled
  if (!config.features.organizations) {
    redirect("/dashboard");
  }

  // Get authenticated user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Get active organization
  const orgResult = await getActiveOrgContext();

  if (!orgResult.success || !orgResult.data?.activeOrg) {
    // Check subscription tier to determine if user can create orgs
    const subscription = await getSubscriptionStatus();
    const userTier = subscription?.tier || "free";
    const canCreateOrg = ALLOWED_ORG_TIERS.includes(userTier.toLowerCase());

    // No active organization - show create org prompt (or upgrade prompt)
    const t = await getTranslations("Organization.emptyState");

    return (
      <div className="flex h-[calc(100vh-200px)] w-full flex-col items-center justify-center text-center px-4 py-6 md:p-8">
        <Card className="relative overflow-hidden p-6 rounded-2xl border-white/10 dark:border-white/5 bg-background/50 backdrop-blur-2xl shadow-xl shadow-primary/5 max-w-md w-full">
          {/* Iridescent Shine Overlay */}
          <div className="absolute inset-0 bg-linear-to-br from-white/20 via-transparent to-transparent opacity-30 pointer-events-none dark:from-white/10" />

          <CardContent className="relative z-10 flex flex-col items-center gap-4 p-0">
            <div className="p-4 rounded-2xl bg-primary/10 mb-2 ring-1 ring-primary/20 shadow-lg shadow-primary/5">
              <Building2 className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold font-heading tracking-tight text-foreground">
              {t("title")}
            </h2>
            <p className="text-muted-foreground text-sm">
              {canCreateOrg ? t("description") : t("descriptionPro")}
            </p>
            <div className="w-full">
              {canCreateOrg ? (
                <CreateOrgDialog />
              ) : (
                <Button
                  asChild
                  className="w-full gap-2 shadow-lg shadow-primary/20"
                >
                  <Link href="/billing">
                    <Sparkles className="h-4 w-4" />
                    {t("upgrade")}
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const orgId = orgResult.data.activeOrg.id;

  // Fetch members and invitations in parallel
  const [membersResult, invitationsResult] = await Promise.all([
    getOrgMembers(orgId),
    getOrgInvitations(orgId),
  ]);

  // Transform members data for the dashboard
  const members =
    membersResult.success && membersResult.data
      ? membersResult.data.map((m) => ({
          id: m.id,
          userId: m.userId,
          email: m.email,
          name: m.fullName || null,
          avatarUrl: m.avatarUrl || null,
          role: m.role as "owner" | "admin" | "member",
          joinedAt:
            typeof m.joinedAt === "string"
              ? m.joinedAt
              : (m.joinedAt?.toISOString() ?? new Date().toISOString()),
        }))
      : [];

  // Transform invitations data for the dashboard
  const now = new Date();
  const fallbackExpiresAt = new Date(
    now.getTime() + 7 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const invitations =
    invitationsResult.success && invitationsResult.data
      ? invitationsResult.data.map((inv) => ({
          id: inv.id,
          email: inv.email,
          role: inv.role as "admin" | "member",
          invitedAt: inv.createdAt || new Date().toISOString(),
          expiresAt: inv.expiresAt || fallbackExpiresAt,
        }))
      : [];

  return (
    <OrganizationDashboard
      orgId={orgId}
      orgName={orgResult.data.activeOrg.name}
      currentUserId={user.id}
      members={members}
      invitations={invitations}
    />
  );
}
