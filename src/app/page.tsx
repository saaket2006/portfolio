import { JsonLd, websiteSchema } from "@/components/json-ld";
import { homeMetadata } from "@/lib/seo";
import { HomeExperience } from "@/components/home-experience";
import { PortraitPrefetch } from "@/components/portrait-prefetch";
import { navigationItems } from "@/config/navigation";

import { readPublished } from "@/lib/cms/content";

export async function generateMetadata() {
  return homeMetadata(await readPublished());
}

export default async function HomePage() {
  const { profile, settings } = await readPublished();
  return (
    <>
      <JsonLd graph={websiteSchema(profile, settings.socialLinks)} />
      <HomeExperience profile={profile} navigationItems={navigationItems} />
      <PortraitPrefetch src={profile.me?.portrait.src} />
    </>
  );
}
