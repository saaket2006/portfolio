"use client";

import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type { SocialLink } from "@/types/portfolio";
import { ContactForm } from "./contact-form";
import { ContactInfoPanel } from "./contact-info-panel";

interface ContactSectionProps {
  sectionLabel: string;
  heading: string;
  supportingText: string;
  email: string;
  copyConfirmation: string;
  socialLinks: readonly SocialLink[];
  resume: {
    href: string;
  };
  opportunities: readonly string[];
  form: {
    heading: string;
    submitLabel: string;
    successMessage: string;
    privacyNotice: string;
  };
}

export function ContactSection({
  sectionLabel,
  heading,
  supportingText,
  email,
  copyConfirmation,
  socialLinks,
  resume,
  opportunities,
  form,
}: ContactSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6 sm:space-y-8">
        <motion.header
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: PORTFOLIO_EASE }}
          className="border-b border-border pb-6 sm:pb-8"
        >
          <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-accent"
            />
            {sectionLabel}
          </p>
          <h1 className="font-display mt-3 text-4xl leading-[1.03] font-bold tracking-[-0.04em] text-foreground sm:text-5xl">
            {heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {supportingText}
          </p>
        </motion.header>

        {/* Two-Column Contact Area */}
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: PORTFOLIO_EASE, delay: 0.12 }}
            className="lg:col-span-7 lg:col-start-6 lg:row-start-1"
          >
            <ContactForm
              heading={form.heading}
              submitLabel={form.submitLabel}
              successMessage={form.successMessage}
              privacyNotice={form.privacyNotice}
            />
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: PORTFOLIO_EASE, delay: 0.06 }}
            className="lg:col-span-5 lg:col-start-1 lg:row-start-1"
          >
            <ContactInfoPanel
              email={email}
              copyConfirmation={copyConfirmation}
              socialLinks={socialLinks}
              resume={resume}
              opportunities={opportunities}
            />
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  );
}
