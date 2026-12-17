import type { Metadata } from "next";
import { InternalPageShell } from "@/components/internal-page-shell";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Me",
};

export default function MePage() {
  return (
    <InternalPageShell
      title="Me"
      subtitle="Personal introduction and background."
      activeHref="/me"
    >
      <p className="text-sm text-muted-foreground">
        {profile.name} — {profile.title}. Detailed biography and background
        sections will be populated in a subsequent phase.
      </p>
    </InternalPageShell>
  );
}
