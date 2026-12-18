"use client";

import { Cpu, FolderGit2, Mail, Sparkles, User } from "lucide-react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type { NavItem, Profile } from "@/types/portfolio";
import { AvatarStage } from "./avatar-stage";
import { FluidCursor } from "./fluid-cursor";

const INTRO_SESSION_KEY = "saaket-portfolio-intro-seen";
const HOLD_END_MS = 1650;
const REVEAL_ELEMENTS_MS = 1900;
const INTERACTIVE_MS = 2300;

interface HomeExperienceProps {
  profile: Profile;
  navigationItems: readonly NavItem[];
}

type SequenceStage = "checking" | "opening" | "moving" | "interactive";

interface FlipOffset {
  x: number;
  y: number;
  scale: number;
}

const NAV_ICONS: Record<string, typeof User> = {
  "/me": User,
  "/projects": FolderGit2,
  "/skills": Cpu,
  "/fun": Sparkles,
  "/contact": Mail,
};

const NAV_ACCENTS: Record<string, string> = {
  "/me": "text-[#0171e3]",
  "/projects": "text-[#3E9858]",
  "/skills": "text-[#856ed9]",
  "/fun": "text-[#B95F9D]",
  "/contact": "text-[#C19433]",
};

export function HomeExperience({
  profile,
  navigationItems,
}: HomeExperienceProps) {
  const [stage, setStage] = useState<SequenceStage>("checking");
  const [elementsVisible, setElementsVisible] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [flipOffset, setFlipOffset] = useState<FlipOffset>({
    x: 0,
    y: 0,
    scale: 1,
  });

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const markSeen = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }, []);

  const skipIntro = useCallback(() => {
    if (stage !== "opening") return;
    clearTimers();
    markSeen();
    setSkipped(true);
    setStage("moving");
    setElementsVisible(true);

    const doneId = window.setTimeout(() => {
      setStage("interactive");
    }, 360);
    timersRef.current.push(doneId);
  }, [clearTimers, markSeen, stage]);

  useLayoutEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (alreadySeen || reduced) {
      const frame = window.requestAnimationFrame(() => {
        setElementsVisible(true);
        setStage("interactive");
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const el = headingRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const x = vw / 2 - (rect.left + rect.width / 2);
      const y = vh / 2 - (rect.top + rect.height / 2);
      const maxScaleForWidth = (vw - 48) / Math.max(rect.width, 1);
      const scale = Math.max(0.85, Math.min(1.16, maxScaleForWidth));
      setFlipOffset({ x, y, scale });
    }

    setStage("opening");

    const moveTimer = window.setTimeout(() => {
      setStage("moving");
    }, HOLD_END_MS);

    const revealTimer = window.setTimeout(() => {
      setElementsVisible(true);
    }, REVEAL_ELEMENTS_MS);

    const interactiveTimer = window.setTimeout(() => {
      markSeen();
      setStage("interactive");
    }, INTERACTIVE_MS);

    timersRef.current = [moveTimer, revealTimer, interactiveTimer];

    return () => {
      clearTimers();
    };
  }, [clearTimers, markSeen]);

  useEffect(() => {
    if (stage === "opening" || stage === "moving") {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
  }, [stage]);

  useEffect(() => {
    if (stage !== "opening") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        skipIntro();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [skipIntro, stage]);

  const sectionLinks = navigationItems.filter((item) => item.href !== "/");
  const isAtCenter = stage === "opening";
  const showBackdrop = stage !== "interactive";

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground md:py-16 [@media(max-height:500px)]:py-3!">
        {stage === "interactive" && <FluidCursor />}

        {/* White opening backdrop sitting behind the persistent heading (z-40 < z-50) */}
        {showBackdrop && (
          <div
            role={stage === "opening" ? "button" : undefined}
            tabIndex={stage === "opening" ? 0 : -1}
            aria-label={
              stage === "opening"
                ? `Skip opening animation for ${profile.name}`
                : undefined
            }
            onClick={stage === "opening" ? skipIntro : undefined}
            className={`fixed inset-0 z-40 bg-background transition-opacity duration-500 ease-out ${
              stage === "moving"
                ? "pointer-events-none opacity-0"
                : "cursor-pointer opacity-100"
            }`}
          />
        )}

        <main
          className={`relative flex w-full max-w-2xl flex-col items-center text-center ${
            showBackdrop ? "z-50" : "z-10"
          } ${!elementsVisible ? "pointer-events-none" : ""}`}
        >
          {/* Identity lockup: single persistent <h1> shared between opening and homepage */}
          <div className="mb-6 md:mb-8 [@media(max-height:500px)]:mb-2!">
            <motion.h1
              ref={headingRef}
              initial={false}
              animate={
                isAtCenter
                  ? {
                      x: flipOffset.x,
                      y: flipOffset.y,
                      scale: flipOffset.scale,
                      opacity: 1,
                    }
                  : {
                      x: 0,
                      y: 0,
                      scale: 1,
                      opacity: stage === "checking" ? 0 : 1,
                    }
              }
              transition={
                stage === "opening"
                  ? { duration: 0 }
                  : {
                      duration: skipped ? 0.3 : 0.65,
                      ease: PORTFOLIO_EASE,
                    }
              }
              className={`font-display relative inline-block text-[clamp(1.85rem,8.5vw,2.25rem)] leading-[0.95] font-bold tracking-[-0.04em] text-foreground sm:whitespace-nowrap sm:text-5xl md:text-6xl [@media(max-height:500px)]:text-3xl! ${
                showBackdrop ? "z-50" : "z-10"
              }`}
            >
              {stage === "interactive" ? (
                profile.name
              ) : (
                <>
                  <span
                    aria-hidden="true"
                    className={`stitch-wordmark-outline block select-none ${
                      stage === "opening" ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    {profile.name}
                  </span>
                  <span
                    className={`absolute inset-0 block ${
                      skipped
                        ? "text-foreground"
                        : "stitch-wordmark-fill"
                    }`}
                  >
                    {profile.name}
                  </span>
                </>
              )}
            </motion.h1>

            <motion.p
              aria-hidden={!elementsVisible}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={
                elementsVisible
                  ? { opacity: 1, y: 0 }
                  : prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 10 }
              }
              transition={{
                duration: 0.45,
                ease: PORTFOLIO_EASE,
              }}
              className="mt-2 text-base font-medium text-muted-foreground sm:text-lg [@media(max-height:500px)]:mt-1! [@media(max-height:500px)]:text-sm!"
            >
              {profile.title}
            </motion.p>
          </div>

          {/* Centered stationary avatar */}
          <div
            aria-hidden={!elementsVisible}
            className="relative h-56 w-52 sm:h-68 sm:w-64 md:h-72 md:w-72 [@media(max-height:500px)]:h-28! [@media(max-height:500px)]:w-28!"
          >
            <AvatarStage name={profile.name} active={elementsVisible} />
          </div>

          {/* 5-tile navigation grid */}
          <nav
            aria-label="Primary portfolio sections"
            aria-hidden={!elementsVisible}
            inert={!elementsVisible}
            className={`mt-6 w-full max-w-2xl [@media(max-height:500px)]:mt-3! ${
              !elementsVisible ? "pointer-events-none" : ""
            }`}
          >
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 [@media(max-height:500px)]:grid-cols-5! [@media(max-height:500px)]:gap-2!">
              {sectionLinks.map((item, idx) => {
                const Icon = NAV_ICONS[item.href] ?? User;
                const iconColor = NAV_ACCENTS[item.href] ?? "text-accent";
                const isLastOdd =
                  sectionLinks.length % 2 === 1 &&
                  idx === sectionLinks.length - 1;

                return (
                  <motion.li
                    key={item.href}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, y: 10 }
                    }
                    animate={
                      elementsVisible
                        ? { opacity: 1, y: 0 }
                        : prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 10 }
                    }
                    transition={{
                      duration: 0.4,
                      ease: PORTFOLIO_EASE,
                      delay: 0.08 + idx * 0.04,
                    }}
                    className={
                      isLastOdd
                        ? "col-span-2 sm:col-span-1 [@media(max-height:500px)]:col-span-1!"
                        : undefined
                    }
                  >
                    <Link
                      href={item.href}
                      tabIndex={elementsVisible ? undefined : -1}
                      className="group flex h-24 w-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-border bg-white/40 px-4 py-4 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-surface/70 active:scale-95 sm:h-auto sm:aspect-[5/3] md:aspect-square md:p-5 [@media(max-height:500px)]:h-16! [@media(max-height:500px)]:aspect-auto! [@media(max-height:500px)]:py-2!"
                    >
                      <Icon
                        aria-hidden="true"
                        className={`h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${iconColor}`}
                      />
                      <span className="font-display text-xs font-medium text-foreground sm:text-sm">
                        {item.label}
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          </nav>
        </main>
      </div>
    </MotionConfig>
  );
}
