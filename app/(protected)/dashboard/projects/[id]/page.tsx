import { getProject } from "@/app/actions/projects";
import { notFound } from "next/navigation";
import { ProjectDetailClient } from "@/components/dashboard/projects/project-detail-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage(props: PageProps) {
  const { id } = await props.params;
  const res = await getProject(id);
  
  if (!res.success || !res.project) {
    notFound();
  }

  return <ProjectDetailClient project={res.project} />;
}
