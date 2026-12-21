import { describe, expect, it } from "vitest";
import { projectSchema, profileSchema, websiteSchema } from "@/components/json-ld";
import robots from "@/app/robots";
import { navigationItems } from "@/config/navigation";
import { seedPortfolio } from "@/lib/cms/seed";
import { canonicalUrl, homeMetadata, projectMetadata, projectPath, sectionMetadata } from "@/lib/seo";

const portfolio = seedPortfolio();
const defaultSocialImage = expect.objectContaining({
  url: canonicalUrl("/images/social/portfolio-social-v2.png"),
  width: 1200,
  height: 630,
  alt: expect.stringContaining("Portrait of Saaket Baldawa"),
});
const publicTitles: Readonly<Record<string, string>> = {
  "/": "Saaket Baldawa",
  "/me": "About | Saaket Baldawa",
  "/projects": "Projects | Saaket Baldawa",
  "/skills": "Skills | Saaket Baldawa",
  "/fun": "Fun | Saaket Baldawa",
  "/contact": "Contact | Saaket Baldawa",
};

describe("public SEO metadata", () => {
  const pages = [
    ...navigationItems.map(({ href }) => [href, href === "/" ? homeMetadata(portfolio) : sectionMetadata(href)] as const),
    ...portfolio.projects.map(project => [projectPath(project.slug), projectMetadata(project)] as const),
  ];

  it("uses standardized titles, distinct descriptions, and matching canonical and social tags", () => {
    expect(new Set(pages.map(([, metadata]) => metadata.description)).size).toBe(pages.length);
    for (const [path, metadata] of pages) {
      const url = path === "/" ? "https://saaketbaldawa.com" : `https://saaketbaldawa.com${path}`;
      const title = publicTitles[path.startsWith("/projects/") ? "/projects" : path];
      expect(metadata.title).toEqual({ absolute: title });
      expect(metadata.alternates?.canonical).toBe(url);
      expect(metadata.openGraph).toMatchObject({ url, title, description: metadata.description });
      expect(metadata.twitter).toMatchObject({ card: "summary_large_image", title, description: metadata.description });
      if (!path.startsWith("/projects/")) {
        expect(metadata.openGraph?.images).toEqual([defaultSocialImage]);
        expect(metadata.twitter?.images).toEqual([defaultSocialImage]);
      }
      expect(JSON.stringify(metadata)).not.toContain("localhost");
    }
  });

  it("uses the public project media URL and a default card for pipeline-only projects", () => {
    const [project] = portfolio.projects;
    if (!project) throw new Error("Expected a project fixture.");
    const fallback = { ...project, media: { type: "pipeline" as const, label: "Steps", steps: [] }, gallery: [] };
    expect(projectMetadata(project).openGraph?.images).toEqual([
      expect.objectContaining({ url: expect.stringMatching(/^https:\/\/saaketbaldawa\.com\/api\/media\/[a-f0-9]{64}$/) }),
      defaultSocialImage,
    ]);
    expect(projectMetadata(fallback).twitter?.images).toEqual([
      defaultSocialImage,
    ]);
  });

  it("allows crawlers to fetch public content and discover the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://saaketbaldawa.com/sitemap.xml",
    });
  });
});

describe("structured data", () => {
  it("references the same Person from WebSite and ProfilePage and restricts sameAs to verified profiles", () => {
    const { profile, settings: { socialLinks } } = portfolio;
    const [website, person] = websiteSchema(profile, [...socialLinks, { id: "other", label: "Other", url: "https://example.org/other" }]);
    expect(website).toMatchObject({ "@type": "WebSite", publisher: { "@id": "https://saaketbaldawa.com/#person" } });
    expect(person).toMatchObject({ "@type": "Person", sameAs: socialLinks.map(({ url }) => url) });
    expect(profileSchema(profile, socialLinks)[0]).toMatchObject({ "@type": "ProfilePage", mainEntity: person });
  });

  it("has an ordered canonical breadcrumb trail and types that match the project", () => {
    for (const project of portfolio.projects) {
      const url = canonicalUrl(projectPath(project.slug));
      const [crumbs, work] = projectSchema(project);
      expect(crumbs).toMatchObject({
        "@type": "BreadcrumbList",
        itemListElement: [
          { position: 1, name: "Home", item: canonicalUrl("/") },
          { position: 2, name: "Projects", item: canonicalUrl("/projects") },
          { position: 3, name: project.title, item: url },
        ],
      });
      expect(work).toMatchObject({ url, name: project.title });
      if (project.slug === "nipun-platform") {
        expect(work).toMatchObject({ "@type": "WebApplication" });
      } else {
        expect(work).toMatchObject({ "@type": "SoftwareSourceCode", codeRepository: project.repositoryUrl });
      }
    }
  });
});
