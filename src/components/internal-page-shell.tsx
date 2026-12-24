import type { ReactNode } from "react";
import { profile as defaultProfile } from "@/data/profile";
import { socialLinks as defaultSocialLinks } from "@/data/socials";
import { readPublished } from "@/lib/cms/content";
import { BackToTopButton } from "./back-to-top-button";
import { PortfolioFooter, PortfolioHeader } from "./portfolio-header";

export async function InternalPageShell({ activeHref, children }: { activeHref: string; children?: ReactNode }) {
  const { profile, settings } = activeHref ? await readPublished() : { profile: defaultProfile, settings: { socialLinks: defaultSocialLinks } };

  return (
    <div className="portfolio-signal portfolio-internal">
      <a className="portfolio-skip" href="#portfolio-main">Skip to content</a>
      <PortfolioHeader name={profile.name} title={profile.title} activeHref={activeHref} />
      <main id="portfolio-main" className="portfolio-width portfolio-internal__main">{children}</main>
      <PortfolioFooter name={profile.name} socials={settings.socialLinks} />
      <BackToTopButton />
    </div>
  );
}
