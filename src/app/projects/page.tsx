import type { Metadata } from "next";
import { InternalPageShell } from "@/components/internal-page-shell";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <InternalPageShell
      title="Projects"
      subtitle="Curated software and AI engineering work."
      activeHref="/projects"
    >
      <p className="text-sm text-muted-foreground">
        Project showcase and case studies will be populated from approved
        sources in a subsequent phase.
      </p>
    </InternalPageShell>
  );
}
