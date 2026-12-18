import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InternalPageShell } from "@/components/internal-page-shell";
import { ProjectDetail } from "@/components/project-detail";
import { readPublished } from "@/lib/cms/content";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = (await readPublished()).projects.find(item => item.slug === slug);
  return {
    title: project ? project.title : "Project",
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = (await readPublished()).projects.find(item => item.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <InternalPageShell activeHref="/projects">
      <ProjectDetail project={project} />
    </InternalPageShell>
  );
}
