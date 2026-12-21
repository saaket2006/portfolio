import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { managedMedia, type Portfolio } from "@/lib/cms/schema";
import type { Project } from "@/types/portfolio";

export const sectionSeo = {
  "/me": {
    title: "About",
    description: "Meet Saaket Baldawa and learn how he approaches software development, experiments with large language models, and builds end-to-end applications.",
  },
  "/projects": {
    title: "Projects",
    description: "Explore Saaket Baldawa’s AI and software projects, including meeting intelligence, text classification, and forecasting, with architecture and source code.",
  },
  "/skills": {
    title: "Skills",
    description: "Browse Saaket Baldawa’s technical skills and certifications across generative AI, machine learning, frontend and backend development, and cloud tooling.",
  },
  "/fun": {
    title: "Fun",
    description: "Get to know Saaket Baldawa outside software development through his favorite games, films and series, sports, and other activities.",
  },
  "/contact": {
    title: "Contact",
    description: "Get in touch with Saaket Baldawa about software development opportunities, AI projects, or collaborations. Find his email, profiles, and résumé.",
  },
} as const;

// Next.js serializes the root canonical as the bare origin with trailingSlash disabled.
export const canonicalUrl = (path: string) => path === "/" ? siteConfig.url : new URL(path, siteConfig.url).href;
export const projectPath = (slug: string) => `/projects/${encodeURIComponent(slug)}`;

const defaultImage = {
  url: canonicalUrl("/images/social/portfolio-social-v2.png"),
  type: "image/png",
  width: 1200,
  height: 630,
  alt: "Portrait of Saaket Baldawa, AI & Software Developer. Curiosity, Code & Intelligence. saaketbaldawa.com",
};

function pageMetadata(path: string, title: string, description: string, image?: { url: string; alt: string }): Metadata {
  const url = canonicalUrl(path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      url,
      title,
      description,
      images: image ? [image, defaultImage] : [defaultImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image ?? defaultImage],
    },
  };
}

export function sectionMetadata(path: keyof typeof sectionSeo): Metadata {
  return pageMetadata(path, sectionTitle(path), sectionSeo[path].description);
}

function sectionTitle(path: keyof typeof sectionSeo): string {
  return `${sectionSeo[path].title} | ${siteConfig.name}`;
}

function snippet(value: string, max: number) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const slice = text.slice(0, max - 1);
  const boundary = slice.lastIndexOf(" ");
  return (boundary > max * 0.7 ? slice.slice(0, boundary) : slice).replace(/[^\p{L}\p{N})]+$/u, "") + "…";
}

export function homeMetadata({ profile, settings }: Portfolio): Metadata {
  const description = settings.description === siteConfig.description
    ? `Explore ${profile.name}’s work as an AI and software developer, including project case studies, technical skills, and ways to get in touch.`
    : settings.description;
  return pageMetadata("/", siteConfig.title, snippet(description, 160));
}

export function projectDescription(project: Project) {
  return snippet(project.shortDescription.trim() || project.fullDescription.trim() || project.subtitle, 160);
}

export function projectImage(project: Project) {
  const image = project.media.type === "image" ? project.media : project.gallery?.[0];
  if (!image || !managedMedia.test(image.src)) return undefined;
  return { url: canonicalUrl(image.src), alt: image.alt };
}

export function projectMetadata(project: Project): Metadata {
  return pageMetadata(projectPath(project.slug), sectionTitle("/projects"), projectDescription(project), projectImage(project));
}
