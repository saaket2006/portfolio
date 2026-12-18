import type { Metadata } from "next";
import { InternalPageShell } from "@/components/internal-page-shell";
import { ProjectsGrid } from "@/components/projects-grid";

export const metadata: Metadata = {
  title: "Projects",
};

import { readPublished } from "@/lib/cms/content";

export default async function ProjectsPage() {
  const { projects } = await readPublished();
  return (
    <InternalPageShell activeHref="/projects">
      <ProjectsGrid projects={projects} />
    </InternalPageShell>
  );
}
