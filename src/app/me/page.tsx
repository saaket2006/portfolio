import { JsonLd, profileSchema } from "@/components/json-ld";
import { InternalPageShell } from "@/components/internal-page-shell";
import { MeSection } from "@/components/me-section";

import { readPublished } from "@/lib/cms/content";
import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata("/me");

export default async function MePage() {
  const { profile, settings: { socialLinks } } = await readPublished();
  return (
    <InternalPageShell activeHref="/me">
      <JsonLd graph={profileSchema(profile, socialLinks)} />
      <MeSection profile={profile} socialLinks={socialLinks} showWorkLinks />
    </InternalPageShell>
  );
}
