"use client";

import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type { SocialLink } from "@/types/portfolio";
import { ContactAvatar, type AvatarReaction } from "./contact-avatar";
import { ContactForm } from "./contact-form";
import { ContactInfoPanel } from "./contact-info-panel";

interface ContactSectionProps {
  name: string;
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
  name,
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
  const [reaction, setReaction] = useState<AvatarReaction>("idle");
  const timerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerReaction = (next: AvatarReaction) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setReaction(next);
    timerRef.current = window.setTimeout(() => {
      setReaction("idle");
    }, 3000);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-12">
        {/* Introductory Area */}
        <div className="grid items-end gap-8 border-b border-border pb-10 lg:grid-cols-[1.2fr_0.8fr]">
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
              {sectionLabel}
            </p>
            <h1 className="font-display mt-3 text-4xl leading-[1.03] font-bold tracking-[-0.04em] text-foreground sm:text-5xl">
              {heading}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {supportingText}
            </p>
          </motion.header>

          <div className="mx-auto w-full max-w-xs lg:max-w-none">
            <ContactAvatar name={name} reaction={reaction} />
          </div>
        </div>

        {/* Two-Column Contact Area */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: PORTFOLIO_EASE, delay: 0.06 }}
            className="lg:col-span-5"
          >
            <ContactInfoPanel
              email={email}
              copyConfirmation={copyConfirmation}
              socialLinks={socialLinks}
              resume={resume}
              opportunities={opportunities}
              onEmailCopied={() => triggerReaction("copied")}
            />
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: PORTFOLIO_EASE, delay: 0.12 }}
            className="lg:col-span-7"
          >
            <ContactForm
              heading={form.heading}
              submitLabel={form.submitLabel}
              successMessage={form.successMessage}
              privacyNotice={form.privacyNotice}
              onSuccess={() => triggerReaction("sent")}
            />
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  );
}
