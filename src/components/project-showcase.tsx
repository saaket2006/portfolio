import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/types/portfolio";
import { ProjectMedia } from "./project-media";

export function ProjectShowcase({ projects, nested = false, previewRevision }: { projects: readonly Project[]; nested?: boolean; previewRevision?: string }) {
  const Heading = nested ? "h2" : "h1";
  const ProjectHeading = nested ? "h3" : "h2";

  return (
    <div className="work-showcase">
      <div className="work-intro">
        <Heading>Selected <em>work.</em></Heading>
        <p>AI systems, software projects, and experiments in building useful tools.</p>
      </div>
      {projects.length === 0 && <p className="text-muted-foreground">There are no published projects yet.</p>}
      {projects.length > 1 && (
        <nav className="work-index" aria-label="Jump to a project">
          {projects.map((project, index) => <a key={project.slug} href={`#work-${project.slug}`}><span>{String(index + 1).padStart(2, "0")}</span>{project.title}</a>)}
        </nav>
      )}
      {projects.map((project, index) => {
        const caseHref = previewRevision === undefined ? `/projects/${project.slug}` : `/admin/preview/projects?project=${project.slug}${previewRevision ? "&revision=" + previewRevision : ""}`;
        return (
          <article className="work-entry" key={project.slug} id={`work-${project.slug}`}>
            <Link className="work-entry__visual" href={caseHref} aria-label={`View ${project.title} case study`}>
              <div className="window-bar"><span className="window-lights" aria-hidden="true"><i /><i /><i /></span><span>{project.slug}</span></div>
              <ProjectMedia media={project.media} sizes="(max-width: 760px) 90vw, 45vw" />
            </Link>
            <div className="work-entry__copy">
              <span className="work-entry__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <ProjectHeading>{project.title}</ProjectHeading>
              <p className="work-entry__subtitle">{project.subtitle}</p>
              <p>{project.shortDescription}</p>
              <ul className="signal-tags" aria-label="Technologies">{project.tags.slice(0, 6).map((tag) => <li key={tag}>{tag}</li>)}</ul>
              <Link className="signal-button signal-button--primary" href={caseHref}>View case study <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
