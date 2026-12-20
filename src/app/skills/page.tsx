import { InternalPageShell } from "@/components/internal-page-shell";
import { SkillsSection } from "@/components/skills-section";

import { readPublished } from "@/lib/cms/content";
import { projectPath, sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata("/skills");

export default async function SkillsPage() {
  const { projects, skills: skillCategories, certificates: { categories: certificateCategories, items: certifications } } = await readPublished();
  const examples = projects
    .filter(({ slug }) => slug === "nipun-platform" || slug === "nlp-text-classification-categorization")
    .map(({ slug, title }) => ({ href: projectPath(slug), label: title }));
  return (
    <InternalPageShell activeHref="/skills">
      <SkillsSection
        skillCategories={skillCategories}
        certificateCategories={certificateCategories}
        certifications={certifications}
        projectExamples={examples}
      />
    </InternalPageShell>
  );
}
