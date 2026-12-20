import { InternalPageShell } from "@/components/internal-page-shell";
import { ProjectsGrid } from "@/components/projects-grid";

import { readPublished } from "@/lib/cms/content";
import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata("/projects");

export default async function ProjectsPage() {
  const { projects } = await readPublished();
  return (
    <InternalPageShell activeHref="/projects">
      <ProjectsGrid projects={projects} showSkillsLink />
    </InternalPageShell>
  );
}
