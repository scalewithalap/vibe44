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

import { Metadata } from "next";
import { getProjects } from "@/app/actions/projects";
import { ProjectsClient } from "@/components/dashboard/projects/projects-client";

export const metadata: Metadata = {
  title: "Projects",
  description: "Manage your ongoing projects.",
};

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const result = await getProjects();
  const projects = result.success && result.projects ? result.projects : [];

  return <ProjectsClient initialProjects={projects} />;
}
