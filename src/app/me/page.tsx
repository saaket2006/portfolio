import type { Metadata } from "next";
import { InternalPageShell } from "@/components/internal-page-shell";
import { MeSection } from "@/components/me-section";

export const metadata: Metadata = {
  title: "Me",
};

import { readPublished } from "@/lib/cms/content";

export default async function MePage() {
  const { profile, settings: { socialLinks } } = await readPublished();
  return (
    <InternalPageShell activeHref="/me">
      <MeSection profile={profile} socialLinks={socialLinks} />
    </InternalPageShell>
  );
}
