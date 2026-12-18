import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/types/portfolio";
import { ProjectLinks } from "./project-links";
import { ProjectMedia } from "./project-media";
import { ProjectTechStack } from "./project-tech-stack";

interface ProjectDetailProps {
  project: Project;
}

export function ProjectDetail({ project }: ProjectDetailProps) {
  return (
    <article className="mx-auto max-w-4xl space-y-12">
      {/* Back to Projects control */}
      <div>
        <Link
          href="/projects"
          className="group inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:min-h-0"
        >
          <ArrowLeft
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
          />
          <span>Back to Projects</span>
        </Link>
      </div>

      {/* Project Introduction */}
      <header className="space-y-6">
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-accent">
            {project.subtitle}
          </p>
          <h1 className="font-display text-4xl leading-[1.04] font-bold tracking-[-0.04em] text-foreground sm:text-5xl">
            {project.title}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {project.fullDescription}
          </p>
        </div>

        <ProjectLinks
          repositoryUrl={project.repositoryUrl}
          liveUrl={project.liveUrl}
        />

        <div className="pt-2">
          <ProjectMedia
            media={project.media}
            priority
            variant="detail"
            sizes="(max-width: 1024px) 92vw, 896px"
          />
          {project.media.caption && (
            <p className="mt-2 text-xs text-muted-foreground">
              {project.media.caption}
            </p>
          )}
        </div>
      </header>

      {/* Project Overview: Problem & Solution */}
      <section aria-labelledby="overview-heading" className="space-y-4">
        <h2
          id="overview-heading"
          className="font-display text-2xl font-bold tracking-tight text-foreground"
        >
          Overview
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface/50 p-6">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-muted-foreground">
              Problem
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-foreground">
              {project.overview.problem}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-background p-6">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-accent">
              Solution
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-foreground">
              {project.overview.solution}
            </p>
          </div>
        </div>
      </section>

      {/* Key Features */}
      {project.features.length > 0 && (
        <section aria-labelledby="features-heading" className="space-y-4">
          <h2
            id="features-heading"
            className="font-display text-2xl font-bold tracking-tight text-foreground"
          >
            Key Features
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {project.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3 rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Complete Categorized Technology Stack */}
      <section aria-labelledby="stack-heading" className="space-y-4">
        <h2
          id="stack-heading"
          className="font-display text-2xl font-bold tracking-tight text-foreground"
        >
          Technology Stack
        </h2>
        <ProjectTechStack categories={project.techStack} />
      </section>

      {/* Architecture and Workflow */}
      {project.architecture.length > 0 && (
        <section aria-labelledby="architecture-heading" className="space-y-4">
          <h2
            id="architecture-heading"
            className="font-display text-2xl font-bold tracking-tight text-foreground"
          >
            Architecture &amp; Workflow
          </h2>
          <ol className="space-y-3">
            {project.architecture.map((step) => (
              <li
                key={step}
                className="rounded-2xl border border-border bg-surface/50 px-5 py-4 text-sm leading-relaxed text-foreground"
              >
                {step}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Additional Screenshots & Diagrams */}
      {project.gallery && project.gallery.length > 0 && (
        <section aria-labelledby="gallery-heading" className="space-y-4">
          <h2
            id="gallery-heading"
            className="font-display text-2xl font-bold tracking-tight text-foreground"
          >
            Visuals &amp; Diagrams
          </h2>
          <div className="grid gap-6">
            {project.gallery.map((item) => (
              <figure key={item.src} className="space-y-2">
                <ProjectMedia
                  media={item}
                  sizes="(max-width: 1024px) 92vw, 896px"
                />
                {item.caption && (
                  <figcaption className="text-xs text-muted-foreground">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Methodology & Evaluation (Research / ML projects) */}
      {project.methodology && (
        <section aria-labelledby="methodology-heading" className="space-y-4">
          <h2
            id="methodology-heading"
            className="font-display text-2xl font-bold tracking-tight text-foreground"
          >
            Methodology &amp; Evaluation
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {project.methodology.summary}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {project.methodology.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl border border-border bg-surface/50 p-4"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {metric.label}
                </p>
                <p className="font-display mt-1.5 text-lg font-bold tracking-tight text-foreground">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Case Study Navigation */}
      <div className="border-t border-border pt-8">
        <Link
          href="/projects"
          className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface sm:min-h-0"
        >
          <ArrowLeft
            aria-hidden="true"
            className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-foreground"
          />
          <span>Back to Projects</span>
        </Link>
      </div>
    </article>
  );
}
