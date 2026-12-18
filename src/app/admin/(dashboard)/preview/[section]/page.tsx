import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactSection } from "@/components/contact-section";
import { FunSection } from "@/components/fun-section";
import { HomeExperience } from "@/components/home-experience";
import { MeSection } from "@/components/me-section";
import { ProjectDetail } from "@/components/project-detail";
import { ProjectsGrid } from "@/components/projects-grid";
import { SkillsSection } from "@/components/skills-section";
import { navigationItems } from "@/config/navigation";
import { contactConfig } from "@/data/contact";
import { requireAdministrator } from "@/lib/cms/admin";
import { readDraft, readRevision, revisionId } from "@/lib/cms/content";
import { managedMedia, mapMedia } from "@/lib/cms/schema";

const previews = ["me", "projects", "skills", "certificates", "fun", "settings", "contact"] as const;

export default async function Preview({ params, searchParams }: {
  params: Promise<{ section: string }>; searchParams: Promise<{ project?: string; revision?: string }>;
}) {
  await requireAdministrator();
  const { section } = await params;
  const { project: slug, revision } = await searchParams;
  const snapshot = await readDraft().catch(() => null);
  if (!previews.some(item => item === section)) notFound();
  if (revision && !revisionId.safeParse(revision).success) notFound();
  const historical = revision ? await readRevision(revision).catch(() => null) : null;
  if (revision && !historical) notFound();
  const content = historical?.content ?? snapshot?.content;
  if (!content) notFound();
  const revisionQuery = revision ? "?revision=" + revision : "";
  const { profile, projects, skills, certificates, settings, fun } = mapMedia(content, value =>
    managedMedia.test(value) ? value + "?draft=1" : value);
  const project = projects.find(item => item.slug === slug);
  const links = navigationItems.map(item => ({
    ...item, href: "/admin/preview/" + (item.href === "/" ? "settings" : item.href.slice(1)) + revisionQuery,
  }));

  return <div className="min-w-0 space-y-4">
    <header className="grid gap-2 rounded-xl border border-border bg-background p-4">
      <h1 className="font-display text-xl font-bold">Draft preview</h1>
      <p className="break-all text-sm text-muted-foreground">{historical?.id ?? snapshot?.current.state.draft}</p>
      <nav aria-label="Draft previews" className="flex flex-wrap gap-3">
        {previews.map(item => <Link aria-current={section === item ? "page" : undefined} key={item}
          className="text-sm capitalize text-accent underline" href={"/admin/preview/" + item + revisionQuery}>{item === "settings" ? "Home" : item}</Link>)}
      </nav>
    </header>
    {section === "me" && <MeSection profile={profile} socialLinks={settings.socialLinks} />}
    {section === "projects" && <>
      <nav aria-label="Project previews" className="flex flex-wrap gap-3">
        <Link className="text-sm text-accent underline" href={"/admin/preview/projects" + revisionQuery}>All projects</Link>
        {projects.map(item => <Link key={item.slug} className="text-sm text-accent underline"
          href={"/admin/preview/projects?project=" + item.slug + (revision ? "&revision=" + revision : "")}>{item.title}</Link>)}
      </nav>
      {project ? <ProjectDetail project={project} /> : <ProjectsGrid projects={projects} preview revision={revision} />}
    </>}
    {(section === "skills" || section === "certificates") && <SkillsSection skillCategories={skills} certificateCategories={certificates.categories} certifications={certificates.items} />}
    {section === "fun" && <FunSection {...fun} />}
    {section === "settings" && <>
      <dl className="rounded-xl border border-border bg-background p-4 text-sm">
        <dt className="font-semibold">SEO title</dt><dd>{settings.seoTitle}</dd>
        <dt className="mt-2 font-semibold">Description</dt><dd>{settings.description}</dd>
      </dl>
      <HomeExperience profile={profile} navigationItems={links} />
    </>}
    {section === "contact" && <ContactSection name={profile.name} {...settings.contact}
      copyConfirmation={contactConfig.copyConfirmation} socialLinks={settings.socialLinks}
      resume={contactConfig.resume} opportunities={settings.contact.opportunities} form={contactConfig.form} />}
  </div>;
}
