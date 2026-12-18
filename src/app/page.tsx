import { HomeExperience } from "@/components/home-experience";
import { navigationItems } from "@/config/navigation";

import { readPublished } from "@/lib/cms/content";

export default async function HomePage() {
  const { profile } = await readPublished();
  return (
    <HomeExperience profile={profile} navigationItems={navigationItems} />
  );
}
