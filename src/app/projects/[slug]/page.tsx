import type { Metadata } from "next";
import { cache } from "react";
import { JsonLd, projectSchema } from "@/components/json-ld";
import { projectMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { InternalPageShell } from "@/components/internal-page-shell";
import { ProjectDetail } from "@/components/project-detail";
import { readPublished } from "@/lib/cms/content";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

const getProject = cache(async (slug: string) => {
  const { projects } = await readPublished();
  const project = projects.find(item => item.slug === slug);
  if (!project) notFound();
  return project;
});

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  return projectMetadata(await getProject((await params).slug));
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const project = await getProject((await params).slug);

  return (
    <InternalPageShell activeHref="/projects">
      <JsonLd graph={projectSchema(project)} />
      <ProjectDetail project={project} />
    </InternalPageShell>
  );
}
