import { certifications, certificateCategories } from "@/data/certifications";
import { contactConfig } from "@/data/contact";
import * as interests from "@/data/interests";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";
import { socialLinks } from "@/data/socials";
import { siteConfig } from "@/config/site";
import { portfolioSchema } from "./schema";

export function seedPortfolio() {
  return portfolioSchema.parse({
    schemaVersion: 1, profile, projects, skills: skillCategories,
    certificates: { categories: certificateCategories, items: certifications },
    fun: {
      steamUrl: interests.steamProfileUrl, games: interests.funGames,
      movies: interests.funMoviesAndFranchises, series: interests.funSeries,
      followedSports: interests.funFollowedSports, activities: interests.funActivities,
    },
    settings: { seoTitle: siteConfig.seoTitle, description: siteConfig.description, socialLinks, contact: contactConfig },
  });
}
