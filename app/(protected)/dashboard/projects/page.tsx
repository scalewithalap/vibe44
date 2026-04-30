/**
 * =============================================================================
 * PROJECTS PAGE
 * =============================================================================
 *
 * Management interface for user projects.
 *
 * ARCHITECTURE:
 * - **Server Action**: Fetches projects via `getProjects`.
 * - **Client Component**: Renders interactive project list via `ProjectsClient`.
 * - **Dynamic Rendering**: Force-dynamic to ensure real-time data.
 */

import { getProjects } from "@/app/actions/projects";
import { ProjectsClient } from "@/components/dashboard/projects/projects-client";
import { generatePageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getDefaultTierId, getPricingTier } from "@/lib/config/pricing";
import { isProjectsEnabled } from "@/lib/config/app";

/**
 * Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("Dashboard.Projects");
  return generatePageMetadata({
    title: t("title"),
    description: t("description"),
    noIndex: true,
  });
}

/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  // Feature flag guard — redirect if projects disabled
  if (!isProjectsEnabled()) {
    redirect("/dashboard");
  }

  const result = await getProjects();
  const projects = result.success && result.projects ? result.projects : [];

  // Fetch tier-based project limit
  const { id: userId } = await requireUser();
  const effectiveUserId = await getEffectiveUserId(userId);
  const [profile] = await db
    .select({ subscriptionTier: profiles.subscriptionTier })
    .from(profiles)
    .where(eq(profiles.id, effectiveUserId))
    .limit(1);

  const tier = profile?.subscriptionTier || getDefaultTierId();
  const tierConfig = getPricingTier(tier);
  const projectLimit = tierConfig?.limits?.projects ?? 3;

  return (
    <ProjectsClient
      initialProjects={projects}
      projectLimit={projectLimit}
      currentCount={projects.length}
    />
  );
}
