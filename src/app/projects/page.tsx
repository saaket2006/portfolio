import { Suspense } from "react";
import { GithubActivity, GithubActivityFallback } from "@/components/github-activity";
import { InternalPageShell } from "@/components/internal-page-shell";
import { ProjectShowcase } from "@/components/project-showcase";

import { readPublished } from "@/lib/cms/content";
import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata("/projects");

export default async function ProjectsPage() {
  const { projects } = await readPublished();
  return (
    <InternalPageShell activeHref="/projects">
      <ProjectShowcase projects={projects} />
      <Suspense fallback={<GithubActivityFallback />}><GithubActivity /></Suspense>
    </InternalPageShell>
  );
}
