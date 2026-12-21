import { profile } from "@/data/profile";

export const siteConfig = {
  name: profile.name,
  title: profile.name,
  seoTitle: `${profile.name}  -  ${profile.title}`,
  description: `Personal developer portfolio for ${profile.name}, ${profile.title}.`,
  url: "https://saaketbaldawa.com",
} as const;
