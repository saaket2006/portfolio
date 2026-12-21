import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { managedMedia, type Portfolio } from "@/lib/cms/schema";
import type { Project } from "@/types/portfolio";

export const sectionSeo = {
  "/me": {
    title: "About Saaket Baldawa | AI & Software Developer",
    description: "Meet Saaket Baldawa and learn how he approaches software development, experiments with large language models, and builds end-to-end applications.",
  },
  "/projects": {
    title: "AI & Software Projects | Saaket Baldawa",
    description: "Explore Saaket Baldawa’s AI and software projects, including meeting intelligence, text classification, and forecasting, with architecture and source code.",
  },
  "/skills": {
    title: "Technical Skills & Certifications | Saaket Baldawa",
    description: "Browse Saaket Baldawa’s technical skills and certifications across generative AI, machine learning, frontend and backend development, and cloud tooling.",
  },
  "/fun": {
    title: "Games, Film & Sports | Saaket Baldawa",
    description: "Get to know Saaket Baldawa outside software development through his favorite games, films and series, sports, and other activities.",
  },
  "/contact": {
    title: "Contact Saaket Baldawa | AI & Software Developer",
    description: "Get in touch with Saaket Baldawa about software development opportunities, AI projects, or collaborations. Find his email, profiles, and résumé.",
  },
} as const;

// Next.js serializes the root canonical as the bare origin with trailingSlash disabled.
export const canonicalUrl = (path: string) => path === "/" ? siteConfig.url : new URL(path, siteConfig.url).href;
export const projectPath = (slug: string) => `/projects/${encodeURIComponent(slug)}`;

const defaultImage = {
  url: canonicalUrl("/images/social/portfolio.png"),
  width: 1200,
  height: 630,
  alt: "Saaket Baldawa  -  AI & Software Developer",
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
  const { title, description } = sectionSeo[path];
  return pageMetadata(path, title, description);
}

function snippet(value: string, max: number) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const slice = text.slice(0, max - 1);
  const boundary = slice.lastIndexOf(" ");
  return (boundary > max * 0.7 ? slice.slice(0, boundary) : slice).replace(/[^\p{L}\p{N})]+$/u, "") + "…";
}

export function homeMetadata({ profile, settings }: Portfolio): Metadata {
  const title = settings.seoTitle.trim() || `${profile.name} | ${profile.title}`;
  const description = settings.description === siteConfig.description
    ? `Explore ${profile.name}’s work as an AI and software developer, including project case studies, technical skills, and ways to get in touch.`
    : settings.description;
  return pageMetadata("/", snippet(title, 80), snippet(description, 160));
}

export function projectDescription(project: Project) {
  return snippet(project.shortDescription.trim() || project.fullDescription.trim() || project.subtitle, 160);
}

export function projectImage(project: Project) {
  const image = project.media.type === "image" ? project.media : project.gallery?.[0];
  if (!image || !managedMedia.test(image.src)) return undefined;
  return { url: canonicalUrl(image.src), alt: image.alt };
}

export function projectMetadata(project: Project, authorName: string): Metadata {
  const title = project.title.length < 22 && project.subtitle.length <= 60
    ? `${project.title}  -  ${project.subtitle}`
    : `${project.title} | ${authorName}`;
  return pageMetadata(projectPath(project.slug), snippet(title, 80), projectDescription(project), projectImage(project));
}
