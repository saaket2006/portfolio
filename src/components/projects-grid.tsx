"use client";

import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type { Project } from "@/types/portfolio";
import { ProjectCard } from "./project-card";

interface ProjectsGridProps {
  showSkillsLink?: boolean;
  projects: readonly Project[];
  preview?: boolean;
  revision?: string;
}

export function ProjectsGrid({ projects, preview, revision, showSkillsLink }: ProjectsGridProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <div>
        {/* Editorial Section Header */}
        <motion.header
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: PORTFOLIO_EASE }}
          className="max-w-2xl"
        >
          <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-accent"
            />
            02 / PROJECTS
          </p>
          <h1 className="font-display mt-3 text-4xl leading-[1.03] font-bold tracking-[-0.04em] text-foreground sm:text-5xl">
            Things I&apos;ve built.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            From ideas and experiments to working systems.
              {showSkillsLink && (<> Explore the <Link className="underline underline-offset-4 hover:text-accent" href="/skills">technical skills</Link> behind this work.</>)}
          </p>
        </motion.header>

        {/* Uniform Equal-Prominence Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 p-1 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => (
            <motion.div
              key={project.slug}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                ease: PORTFOLIO_EASE,
                delay: 0.05 + Math.min(idx, 5) * 0.04,
              }}
              className="h-full"
            >
              <ProjectCard project={project} preview={preview} revision={revision} />
            </motion.div>
          ))}
        </div>
      </div>
    </MotionConfig>
  );
}

