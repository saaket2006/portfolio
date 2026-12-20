import { socialLinks } from "@/data/socials";
import type { Profile, Project, SocialLink } from "@/types/portfolio";
import { canonicalUrl, projectDescription, projectImage, projectPath } from "@/lib/seo";

const personId = canonicalUrl("/#person");
const websiteId = canonicalUrl("/#website");

function person(profile: Profile, publishedLinks: readonly SocialLink[]) {
  const verified = new Set<string>(socialLinks.map(({ url }) => url));
  const sameAs = [...new Set(publishedLinks.map(({ url }) => url).filter(url => verified.has(url)))];
  return {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    jobTitle: profile.title,
    url: canonicalUrl("/me"),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteSchema(profile: Profile, publishedLinks: readonly SocialLink[]) {
  return [
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: `${profile.name} Portfolio`,
      url: canonicalUrl("/"),
      inLanguage: "en",
      publisher: { "@id": personId },
    },
    person(profile, publishedLinks),
  ];
}

export function profileSchema(profile: Profile, publishedLinks: readonly SocialLink[]) {
  return [{
    "@type": "ProfilePage",
    "@id": canonicalUrl("/me#profile"),
    url: canonicalUrl("/me"),
    isPartOf: { "@id": websiteId },
    mainEntity: person(profile, publishedLinks),
  }];
}

export function projectSchema(project: Project) {
  const url = canonicalUrl(projectPath(project.slug));
  const image = projectImage(project);
  const work = {
    "@id": `${url}#project`,
    name: project.title,
    url,
    description: projectDescription(project),
    ...(image ? { image: image.url } : {}),
  };
  // Nipun is a published browser application. The other projects expose their source repositories.
  const workType = project.slug === "nipun-platform" && project.liveUrl
    ? { "@type": "WebApplication", browserRequirements: "Requires a web browser" }
    : { "@type": "SoftwareSourceCode", codeRepository: project.repositoryUrl };
  const trail = [
    ["Home", canonicalUrl("/")],
    ["Projects", canonicalUrl("/projects")],
    [project.title, url],
  ];
  return [
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumbs`,
      itemListElement: trail.map(([name, item], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item,
      })),
    },
    { ...work, ...workType },
  ];
}

export function JsonLd({ graph }: { graph: object[] }) {
  const data = { "@context": "https://schema.org", "@graph": graph };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
