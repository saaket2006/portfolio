"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type { Profile, ProfileBentoBlock, SocialLink } from "@/types/portfolio";

interface MeSectionProps {
  profile: Profile;
  socialLinks: readonly SocialLink[];
  showWorkLinks?: boolean;
}

export function MeSection({ profile, socialLinks, showWorkLinks }: MeSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const me = profile.me;
  if (!me) return null;

  const fadeUp = (delay = 0) => ({
    initial: prefersReducedMotion ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: PORTFOLIO_EASE, delay },
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-4">
        {/* Top Asymmetric Grid: Editorial Intro + Journey/Drives on left, Tall Portrait on right */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-6">
          {/* Left Column */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-7">
            {/* Editorial Introduction */}
            <motion.section
              aria-labelledby="me-heading"
              {...fadeUp(0)}
              className="pt-1"
            >
              <ProfileIntro profile={profile} socialLinks={socialLinks} />
            </motion.section>

            {/* Adjacent Bento Pair: My Journey & What Drives Me */}
            <div className="grid gap-4 sm:grid-cols-2">
              <motion.article
                {...fadeUp(0.1)}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface/65 p-6 transition-colors duration-200 hover:border-foreground/20 hover:bg-surface"
              >
                <ProfileBlock block={me.journey} embedded />
              </motion.article>

              <motion.article
                {...fadeUp(0.16)}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-background p-6 transition-colors duration-200 hover:border-foreground/20"
              >
                <div>
                  <p className="text-xs font-medium tracking-[0.12em] uppercase text-accent-secondary">
                    {me.drives.eyebrow}
                  </p>
                  <h2 className="font-display mt-2.5 text-xl font-bold tracking-tight text-foreground">
                    {me.drives.heading}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {me.drives.body}
                  </p>
                </div>

                {me.drives.highlights && me.drives.highlights.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {me.drives.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </motion.article>
            </div>
          </div>

          {/* Right Column: Tall Vertical Portrait */}
          <motion.div
            {...fadeUp(0.08)}
            className="mx-auto w-full max-w-sm sm:max-w-md lg:col-span-5 lg:max-w-none"
          >
            <ProfilePortrait portrait={me.portrait} />
          </motion.div>
        </div>

        {/* Bottom Asymmetric Bento Row: My Approach (wider) + Beyond the Code */}
        <div className="grid gap-4 lg:grid-cols-12">
          <motion.article
            {...fadeUp(0.2)}
            className="flex flex-col justify-between rounded-2xl border border-border bg-background p-6 transition-colors duration-200 hover:border-foreground/20 sm:p-7 lg:col-span-7"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-medium tracking-[0.12em] uppercase text-muted-foreground">
                  {me.approach.eyebrow}
                </p>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-8 rounded-full bg-accent/70"
                />
              </div>
              <h2 className="font-display mt-2.5 text-2xl font-bold tracking-tight text-foreground">
                {me.approach.heading}
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                {me.approach.body}
                {showWorkLinks && (
                  <> Explore the <Link className="underline underline-offset-4 hover:text-accent" href="/projects">project case studies</Link> and the <Link className="underline underline-offset-4 hover:text-accent" href="/skills">technical skills</Link> behind them.</>
                )}
              </p>
            </div>

            {me.approach.highlights && me.approach.highlights.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {me.approach.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </motion.article>

          <motion.article
            {...fadeUp(0.25)}
            className="flex flex-col justify-between rounded-2xl border border-border bg-surface/65 p-6 transition-colors duration-200 hover:border-foreground/20 hover:bg-surface sm:p-7 lg:col-span-5"
          >
            <div>
              <p className="text-xs font-medium tracking-[0.12em] uppercase text-muted-foreground">
                {me.beyondCode.eyebrow}
              </p>
              <h2 className="font-display mt-2.5 text-2xl font-bold tracking-tight text-foreground">
                {me.beyondCode.heading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                {me.beyondCode.body}
              </p>
            </div>

            <div className="mt-6">
              <Link
                href="/fun"
                className="group inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-foreground transition-colors hover:text-accent sm:min-h-0"
              >
                <span>See the Fun section</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </motion.article>
        </div>
      </div>
    </MotionConfig>
  );
}

export function ProfileIntro({ profile, socialLinks = [] }: { profile: Profile; socialLinks?: readonly SocialLink[] }) {
  const me = profile.me;
  if (!me) return <p>{profile.name} · {profile.title}</p>;
  return <>
    <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground">
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-accent"
      />
      {me.sectionLabel}
    </p>

    <h1
      id="me-heading"
      className="font-display mt-4 text-4xl leading-[1.03] font-bold tracking-[-0.04em] text-foreground sm:text-5xl"
    >
      {me.headline}
    </h1>

    <div className="mt-5 max-w-xl space-y-3.5 text-base leading-relaxed text-muted-foreground sm:text-[1.05rem]">
      {me.introParagraphs.map((paragraph, idx) => (
        <p key={idx}>{paragraph}</p>
      ))}
    </div>

    <div className="mt-6 flex flex-wrap items-center gap-2.5">
      {socialLinks.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors duration-200 hover:border-accent/50 hover:bg-surface hover:text-accent sm:min-h-0"
        >
          <span>{link.label}</span>
          <ArrowUpRight
            aria-hidden="true"
            className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
          />
        </a>
      ))}
      <Link
        href="/projects"
        className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-accent/30 bg-accent/5 px-4 py-2 text-xs font-medium text-accent transition-colors duration-200 hover:border-accent/60 hover:bg-accent/10 sm:min-h-0"
      >
        <span>Explore Projects</span>
        <ArrowRight
          aria-hidden="true"
          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  </>;
}

export function ProfileBlock({ block, embedded }: { block: ProfileBentoBlock; embedded?: boolean }) {
  const content = <>
    <div>
      <p className="text-xs font-medium tracking-[0.12em] uppercase text-accent">
        {block.eyebrow}
      </p>
      <h2 className="font-display mt-2.5 text-xl font-bold tracking-tight text-foreground">
        {block.heading}
      </h2>
      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
        {block.body}
      </p>
    </div>

    {block.highlights && block.highlights.length > 0 && (
      <div className="mt-5 flex flex-wrap gap-1.5">
        {block.highlights.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground"
          >
            {tag}
          </span>
        ))}
      </div>
    )}
  </>;
  return embedded ? content : <article className="rounded-2xl border border-border bg-surface/65 p-6">{content}</article>;
}

export function ProfilePortrait({ portrait }: { portrait: NonNullable<Profile["me"]>["portrait"] }) {
  return (
    <div className="relative aspect-[748/1020] w-full overflow-hidden rounded-3xl border border-border bg-surface lg:h-full lg:min-h-[540px] lg:aspect-[748/1328]">
      <Image
        src={portrait.src}
        unoptimized={portrait.src.startsWith("/api/media/")}
        alt={portrait.alt}
        fill
        priority
        fetchPriority="high"
        decoding="sync"
        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 448px, 42vw"
        className="object-cover object-top"
      />
    </div>
  );
}
