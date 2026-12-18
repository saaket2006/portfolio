import type { Metadata } from "next";
import { InternalPageShell } from "@/components/internal-page-shell";
import { SkillsSection } from "@/components/skills-section";

export const metadata: Metadata = {
  title: "Skills",
};

import { readPublished } from "@/lib/cms/content";

export default async function SkillsPage() {
  const { skills: skillCategories, certificates: { categories: certificateCategories, items: certifications } } = await readPublished();
  return (
    <InternalPageShell activeHref="/skills">
      <SkillsSection
        skillCategories={skillCategories}
        certificateCategories={certificateCategories}
        certifications={certifications}
      />
    </InternalPageShell>
  );
}
