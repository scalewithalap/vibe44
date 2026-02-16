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
  const result = await getProjects();
  const projects = result.success && result.projects ? result.projects : [];

  return <ProjectsClient initialProjects={projects} />;
}
