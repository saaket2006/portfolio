"use client";

import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type {
  CertificateCategory,
  CertificateItem,
  SkillCategory,
  NavItem,
} from "@/types/portfolio";
import { CertificateViewer } from "./certificate-viewer";
import { CertificationsGallery } from "./certifications-gallery";
import { SkillCategoryBlock } from "./skill-category-block";

interface SkillsSectionProps {
  projectExamples?: readonly NavItem[];
  skillCategories: readonly SkillCategory[];
  certificateCategories: readonly CertificateCategory[];
  certifications: readonly CertificateItem[];
}

export function SkillsSection({
  skillCategories,
  certificateCategories,
  certifications,
  projectExamples,
}: SkillsSectionProps) {
  const [activeCertificate, setActiveCertificate] =
    useState<CertificateItem | null>(null);
  const prefersReducedMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-16">
        {/* Skills Section */}
        <div>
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
              03 / SKILLS &amp; CERTIFICATIONS
            </p>
            <h1 className="font-display mt-3 text-4xl leading-[1.03] font-bold tracking-[-0.04em] text-foreground sm:text-5xl">
              My technical toolkit.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              The technologies, tools and concepts behind what I build.
              {projectExamples && (
                <> See {projectExamples.map(({ href, label }, index) => (
                  <span key={href}>
                    {index > 0 && " and "}
                    <Link className="underline underline-offset-4 hover:text-accent" href={href}>{label}</Link>
                  </span>
                ))}{projectExamples.length === 0 && (
                  <Link className="underline underline-offset-4 hover:text-accent" href="/projects">the project case studies</Link>
                )} for examples.</>
              )}
            </p>
          </motion.header>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: PORTFOLIO_EASE, delay: 0.08 }}
            className="mt-10"
          >
            {skillCategories.map((category) => (
              <SkillCategoryBlock key={category.id} category={category} />
            ))}
          </motion.div>
        </div>

        {/* Certifications Filter-Tab Gallery */}
        <CertificationsGallery
          categories={certificateCategories}
          certifications={certifications}
          onViewCertificate={setActiveCertificate}
        />
      </div>

      <CertificateViewer
        certificate={activeCertificate}
        onClose={() => setActiveCertificate(null)}
      />
    </MotionConfig>
  );
}
