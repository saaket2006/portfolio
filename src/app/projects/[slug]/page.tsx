import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InternalPageShell } from "@/components/internal-page-shell";
import { getProjectBySlug } from "@/data/projects";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  return {
    title: project ? project.title : "Project",
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <InternalPageShell
      title={project.title}
      subtitle={project.summary}
      activeHref="/projects"
    >
      <p className="text-sm text-muted-foreground">
        Project case study details will be expanded in a subsequent phase.
      </p>
    </InternalPageShell>
  );
}
