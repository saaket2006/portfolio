import type { MetadataRoute } from "next";
import { navigationItems } from "@/config/navigation";
import { readPublished } from "@/lib/cms/content";
import { canonicalUrl, projectPath } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Use the same request-time, tagged publication as the project pages.
  // A failed read must fail the response instead of serving partial XML.
  const { projects } = await readPublished();
  const paths = [...navigationItems.map(({ href }) => href), ...projects.map(({ slug }) => projectPath(slug))];
  return paths.map(path => ({ url: canonicalUrl(path) }));
}
