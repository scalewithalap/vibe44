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

/**
 * Metadata.
 */
export const metadata = generatePageMetadata({
  title: "Projects",
  description: "Manage your ongoing projects.",
  noIndex: true,
});

/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const result = await getProjects();
  const projects = result.success && result.projects ? result.projects : [];

  return <ProjectsClient initialProjects={projects} />;
}
