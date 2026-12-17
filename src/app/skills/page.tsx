import type { Metadata } from "next";
import { InternalPageShell } from "@/components/internal-page-shell";

export const metadata: Metadata = {
  title: "Skills",
};

export default function SkillsPage() {
  return (
    <InternalPageShell
      title="Skills"
      subtitle="Technical capabilities, tools, and certifications."
      activeHref="/skills"
    >
      <p className="text-sm text-muted-foreground">
        Technical skills and certifications will be populated in a subsequent
        phase.
      </p>
    </InternalPageShell>
  );
}
