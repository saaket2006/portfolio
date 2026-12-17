import { HomeExperience } from "@/components/home-experience";
import { navigationItems } from "@/config/navigation";
import { profile } from "@/data/profile";

export default function HomePage() {
  return (
    <HomeExperience profile={profile} navigationItems={navigationItems} />
  );
}
