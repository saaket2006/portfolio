import { z } from "zod";
import type { Profile, Project, SkillCategory, CertificateItem } from "@/types/portfolio";

const text = z.string().trim().min(1).max(10000);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(128);
export const mediaId = z.string().regex(/^[a-f0-9]{64}$/);
export const managedMedia = /^\/api\/media\/([a-f0-9]{64})$/;
const media = z.string().regex(managedMedia);
const url = z.url({ protocol: /^https?$/ }).max(2048);
const list = <T extends z.ZodType>(schema: T) => z.array(schema).max(256);
const fit = z.enum(["contain", "cover"]).optional();
const color = z.string().regex(/^(?:#[\da-fA-F]{3,8}|rgba?\([\d., ]{1,42}\))$/);
const block = z.object({ id, eyebrow: text, heading: text, body: text, highlights: list(text).optional() });
const portraitImage = z.object({ src: media, width: z.number().int().positive().max(16000), height: z.number().int().positive().max(16000) });
const profile = z.object({
  name: text, title: text, headline: text.optional(), introduction: text.optional(), portraitSrc: media.optional(),
  homepagePortrait: portraitImage.optional(), me: z.object({
    sectionLabel: text, headline: text, introParagraphs: list(text),
    portrait: z.object({ src: media, alt: text, width: portraitImage.shape.width, height: portraitImage.shape.height }),
    journey: block, drives: block, approach: block, beyondCode: block,
  }).optional(),
}) satisfies z.ZodType<Profile>;
const image = z.object({ type: z.literal("image"), src: media, alt: text, caption: text.optional(), fit });
const project = z.object({
  slug: id, title: text, subtitle: text, shortDescription: text, fullDescription: text,
  tags: list(text), repositoryUrl: url, liveUrl: url.optional(),
  media: z.discriminatedUnion("type", [image, z.object({ type: z.literal("pipeline"), label: text, steps: list(text), caption: text.optional() })]),
  gallery: list(image).optional(),
  overview: z.object({ problem: text, solution: text }),
  features: list(text),
  techStack: list(z.object({ category: text, items: list(text) })),
  architecture: list(text),
  methodology: z.object({ summary: text, metrics: list(z.object({ label: text, value: text })) }).optional(),
}) satisfies z.ZodType<Project>;
const skill = z.object({
  id, label: text, icon: z.enum(["code", "sparkles", "brain", "layout", "server", "database", "cloud"]), items: list(text),
}) satisfies z.ZodType<SkillCategory>;
const category = z.object({ id, label: text, icon: z.enum(["brain", "sparkles", "cloud", "code", "award"]) });
const certificate = z.object({
  id, categoryId: id, title: text, issuer: text, issueDate: text.optional(), credentialId: text.optional(),
  credentialType: z.enum(["Certification", "Professional Certificate", "Specialization", "Course Completion", "Participation"]),
  verificationUrl: url.optional(), thumbnailUrl: media, documentUrl: media, documentType: z.enum(["pdf", "image"]),
}) satisfies z.ZodType<CertificateItem>;
const funItem = z.object({ id, title: text, image: media, source: text });
const poster = funItem.extend({ fit, subtitle: text.optional() });
const sport = funItem.extend({ subtitle: text.optional(), accentColor: color.optional() });
const fun = z.object({
  steamUrl: url,
  games: list(funItem.extend({ ambientColor: color })),
  movies: list(poster.extend({ category: z.literal("movies") })),
  series: list(poster.extend({ category: z.literal("series") })),
  followedSports: list(sport),
  activities: list(funItem),
});
const settings = z.object({
  seoTitle: text, description: text,
  socialLinks: list(z.object({ id, label: text, url })),
  contact: z.object({ sectionLabel: text, heading: text, supportingText: text, email: z.email(), opportunities: list(text) }),
});

export const sections = z.object({
  profile, projects: list(project), skills: list(skill),
  certificates: z.object({ categories: list(category), items: list(certificate) }),
  fun, settings,
});

export const portfolioSchema = sections.extend({ schemaVersion: z.literal(1) }).superRefine((data, ctx) => {
  function unique(items: { id: string }[], path: string[]) {
    if (new Set(items.map(item => item.id)).size !== items.length) {
      ctx.addIssue({ code: "custom", path, message: "Identifiers must be unique." });
    }
  }

  unique(data.projects.map(project => ({ id: project.slug })), ["projects"]);
  unique(data.skills, ["skills"]);
  unique(data.certificates.categories, ["certificates", "categories"]);
  unique(data.certificates.items, ["certificates", "items"]);
  unique(data.settings.socialLinks, ["settings", "socialLinks"]);
  for (const [key, items] of Object.entries(data.fun)) {
    if (Array.isArray(items)) unique(items, ["fun", key]);
  }
  const categories = new Set(data.certificates.categories.map(item => item.id));
  data.certificates.items.forEach((item, index) => {
    if (!categories.has(item.categoryId)) {
      ctx.addIssue({ code: "custom", path: ["certificates", "items", index, "categoryId"], message: "Select an existing certificate category." });
    }
  });
});
export type Portfolio = z.infer<typeof portfolioSchema>;

export function mapMedia(data: Portfolio, map: (value: string, kind: "image" | "pdf") => string): Portfolio {
  const copy = structuredClone(data);
  if (copy.profile.homepagePortrait) copy.profile.homepagePortrait.src = map(copy.profile.homepagePortrait.src, "image");
  if (copy.profile.portraitSrc) copy.profile.portraitSrc = map(copy.profile.portraitSrc, "image");
  if (copy.profile.me) copy.profile.me.portrait.src = map(copy.profile.me.portrait.src, "image");
  for (const project of copy.projects) {
    if (project.media.type === "image") project.media.src = map(project.media.src, "image");
    for (const image of project.gallery ?? []) image.src = map(image.src, "image");
  }
  for (const cert of copy.certificates.items) {
    cert.thumbnailUrl = map(cert.thumbnailUrl, "image");
    cert.documentUrl = map(cert.documentUrl, cert.documentType);
  }
  for (const list of Object.values(copy.fun)) {
    if (Array.isArray(list)) for (const item of list) item.image = map(item.image, "image");
  }
  return copy;
}
