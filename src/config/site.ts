import { profile } from "@/data/profile";

export const siteConfig = {
  name: profile.name,
  title: profile.name,
  seoTitle: `${profile.name} — ${profile.title}`,
  description: `Personal developer portfolio for ${profile.name}, ${profile.title}.`,
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
} as const;
