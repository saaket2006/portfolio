"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/types/portfolio";
import { ProjectMedia } from "./project-media";

interface ProjectCardProps {
  project: Project;
  preview?: boolean;
  revision?: string;
}

export function ProjectCard({ project, preview, revision }: ProjectCardProps) {
  const coreTags = project.tags.slice(0, 4);

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-border bg-background p-4 transition-all duration-200 ease-out [@media(hover:hover)]:hover:z-20 [@media(hover:hover)]:hover:scale-[1.035] hover:border-foreground/20 focus-within:z-20 focus-within:scale-[1.035] focus-within:border-foreground/20 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:focus-within:scale-100 sm:p-5">
      {/* 1. Project image */}
      <ProjectMedia media={project.media} />

      {/* 2. Core technology stack (3-4 compact pills) */}
      <ul
        aria-label={`${project.title} core technologies`}
        className="mt-4 flex min-h-[3.25rem] flex-wrap content-start gap-1.5"
      >
        {coreTags.map((tag) => (
          <li
            key={tag}
            className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-foreground"
          >
            {tag}
          </li>
        ))}
      </ul>

      {/* 3. Project title */}
      <h2 className="font-display mt-3 text-xl font-bold tracking-tight text-foreground">
        {project.title}
      </h2>

      {/* 4. Short description (10-20 words) */}
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {project.shortDescription}
      </p>

      {/* 5. View Project button */}
      <div className="mt-auto pt-5">
        <Link
          href={preview ? `/admin/preview/projects?project=${project.slug}${revision ? "&revision=" + revision : ""}` : `/projects/${project.slug}`}
          className="inline-flex min-h-[44px] w-full items-center justify-between rounded-xl border border-border bg-surface/60 px-4 py-2.5 text-xs font-medium text-foreground transition-colors duration-200 hover:border-accent/40 hover:bg-surface hover:text-accent sm:min-h-0"
        >
          <span>View Project</span>
          <ArrowRight
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}

