import { Suspense } from "react";
import { GithubActivity, GithubActivityFallback } from "./github-activity";
import { ArrowRight, ArrowUpRight, Brain, Cloud, Code2, Database, Layout, Server, Workflow } from "lucide-react";
import Link from "next/link";
import { DEFAULT_HOME_HEADLINE, DEFAULT_HOME_INTRODUCTION, DEFAULT_HOME_ROLE } from "@/data/profile";
import { resolveProfilePhoto } from "@/data/profile-photo";
import type { Profile, Project, SkillCategory, SocialLink } from "@/types/portfolio";
import { ContactTerminal } from "./contact-terminal";
import { PortfolioFooter, PortfolioHeader } from "./portfolio-header";
import { ProjectShowcase } from "./project-showcase";
import { SignalPortrait } from "./signal-portrait";

const skillIcons = { code: Code2, sparkles: Workflow, brain: Brain, layout: Layout, server: Server, database: Database, cloud: Cloud };

interface HomeExperienceProps {
  profile: Profile;
  socials: readonly SocialLink[];
  skillCategories: readonly SkillCategory[];
  projects: readonly Project[];
  previewRevision?: string;
  contact: { heading: string; supportingText: string; email: string };
}

export function HomeExperience({ profile, socials, skillCategories, projects, contact, previewRevision }: HomeExperienceProps) {
  const photo = resolveProfilePhoto(profile);
  const title = profile.title?.trim() || DEFAULT_HOME_ROLE;
  const [firstName, ...surname] = profile.name.trim().split(/\s+/);
  const me = profile.me;
  const route = (section: string) => previewRevision === undefined
    ? `/${section}`
    : `/admin/preview/${section}${previewRevision ? "?revision=" + previewRevision : ""}`;
  const skills = skillCategories.flatMap((category) => category.items.slice(0, 2));
  const count = Math.ceil(skillCategories.length / 2);

  return (
    <div className="portfolio-signal">
      <a className="portfolio-skip" href="#portfolio-main">Skip to content</a>
      <PortfolioHeader name={profile.name} title={title} landing />
      <main id="portfolio-main">
        <section id="home" className="signal-hero">
          <div className="portfolio-width signal-hero__grid">
            <div className="signal-hero__copy">
              <p className="signal-command" aria-hidden="true"><span>●</span> visitor@portfolio:~ <strong>$ whoami</strong><i /></p>
              <h1>{firstName}{surname.length > 0 && <><br />{surname.join(" ")}</>}</h1>
              <p className="signal-hero__role">{title}</p>
              <div className="signal-hero__intro"><p className="signal-hero__headline">{profile.headline?.trim() || DEFAULT_HOME_HEADLINE}</p><p>{profile.introduction?.trim() || DEFAULT_HOME_INTRODUCTION}</p></div>
              <div className="signal-hero__socials">{socials.map((social) => <a key={social.id} href={social.url}>{social.label} <ArrowUpRight size={13} aria-hidden="true" /></a>)}</div>
              <div className="signal-actions">
                <Link className="signal-button signal-button--primary" href="#work">Explore projects <ArrowRight size={16} aria-hidden="true" /></Link>
                <Link className="signal-button" href="#contact">Get in touch <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
            <div className="signal-hero__visual"><SignalPortrait photo={photo} name={profile.name} eager /></div>
          </div>
          {skills.length > 0 && <div className="signal-strip"><ul className="portfolio-width" aria-label="Featured technologies">{skills.map((skill, index) => <li key={`${skill}-${index}`}>{skill}</li>)}</ul></div>}
        </section>

        <section id="about" className="signal-section portfolio-width">
          <div className="signal-about">
            <div>
              <h2>{me?.headline || profile.headline?.trim() || DEFAULT_HOME_HEADLINE}</h2>
              <div className="signal-prose">{me?.introParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
              <Link className="signal-button" href={route("me")}>More about me <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            {me && <ol className="signal-journal" aria-label="About Saaket">
              {[me.journey, me.drives, me.approach].map((block) => (
                <li key={block.id}><span>{block.eyebrow}</span><h3>{block.heading}</h3><p>{block.body}</p></li>
              ))}
            </ol>}
          </div>
        </section>

        <section id="skills" className="signal-section signal-skills">
          <div className="portfolio-width">
            <h2>My technical <em>toolkit.</em></h2>
            <p className="signal-section__intro">The tools and technologies behind my projects.</p>
            {skillCategories.length > 0 && <div className="signal-network">
              {[skillCategories.slice(0, count), skillCategories.slice(count)].map((branch, index) => (
                <ul key={index} className={`signal-network__branch signal-network__branch--${index}`}>
                  {branch.map((category) => {
                    const Icon = skillIcons[category.icon];
                    return <li key={category.id}><Link href={`${route("skills")}#skill-cat-${category.id}`}><Icon size={21} aria-hidden="true" /><span>{category.label}</span></Link></li>;
                  })}
                </ul>
              ))}
              <div className="signal-network__portrait"><SignalPortrait photo={photo} name={profile.name} /></div>
            </div>}
            <Link className="signal-button" href={route("skills")}>All skills and certifications <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>

        <section id="work" className="signal-section portfolio-width">
          <ProjectShowcase projects={projects} nested previewRevision={previewRevision} />
          {previewRevision === undefined && <Suspense fallback={<GithubActivityFallback />}><GithubActivity /></Suspense>}
        </section>

        <section id="contact" className="signal-section signal-contact">
          <div className="portfolio-width">
            <div className="signal-contact__heading"><h2>{contact.heading}</h2><p className="signal-section__intro">{contact.supportingText}</p></div>
            <ContactTerminal name={profile.name} title={title} email={contact.email} socials={socials} projectsHref="#work" skillsHref="#skills" />
            <div className="signal-actions"><a className="signal-button signal-button--primary" href={`mailto:${contact.email}`}>Send an email <ArrowUpRight size={16} aria-hidden="true" /></a><Link className="signal-button" href={route("contact")}>Contact form <ArrowRight size={16} aria-hidden="true" /></Link></div>
          </div>
        </section>

        <section id="after-hours" className="signal-section signal-afterhours">
          <div className="portfolio-width">
            <h2>{me?.beyondCode.heading ?? "After hours"}</h2>
            {me && <p className="signal-section__intro">{me.beyondCode.body}</p>}
            <Link className="signal-button" href={route("fun")}>Explore the Fun section <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <PortfolioFooter name={profile.name} socials={socials} />
    </div>
  );
}
