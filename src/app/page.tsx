import { HomeExperience } from "@/components/home-experience";
import { JsonLd, websiteSchema } from "@/components/json-ld";
import { readPublished } from "@/lib/cms/content";
import { homeMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return homeMetadata(await readPublished());
}

export default async function HomePage() {
  const { profile, settings, skills, projects } = await readPublished();
  return (
    <>
      <JsonLd graph={websiteSchema(profile, settings.socialLinks)} />
      <HomeExperience profile={profile} socials={settings.socialLinks} skillCategories={skills} projects={projects} contact={settings.contact} />
    </>
  );
}
