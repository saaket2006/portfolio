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
import {
  DEFAULT_HOME_HEADLINE,
  DEFAULT_HOME_INTRODUCTION,
  DEFAULT_HOME_ROLE,
} from "@/data/profile";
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

function renderIntroduction(text: string) {
  const parts = text.split(/(\bAI\b|\bsoftware architecture\b)/gi);
  return parts.map((part, index) => {
    const lower = part.toLowerCase();
    if (lower === "ai") {
      return (
        <span key={index} className="font-medium text-accent">
          {part}
        </span>
      );
    }
    if (lower === "software architecture") {
      return (
        <span key={index} className="font-medium text-foreground">
          {part}
        </span>
      );
    }
    return part;
  });
}

export function HomeExperience({
  profile,
  navigationItems,
}: HomeExperienceProps) {
  const [stage, setStage] = useState<SequenceStage>("checking");
  const [elementsVisible, setElementsVisible] = useState(false);
  const [skipped, setSkipped] = useState(false);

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

    const openingFrame = window.requestAnimationFrame(() => {
      setStage("opening");
    });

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
      window.cancelAnimationFrame(openingFrame);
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
  const showBackdrop = stage !== "interactive";
  const headline = profile.headline?.trim() || DEFAULT_HOME_HEADLINE;
  const introduction = profile.introduction?.trim() || DEFAULT_HOME_INTRODUCTION;
  const role = profile.title?.trim() || DEFAULT_HOME_ROLE;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-clip bg-background px-4 py-10 text-foreground md:py-14 [@media(max-height:500px)]:py-3!">
        {stage === "interactive" && <FluidCursor />}

        {/* Full-screen opening wordmark overlay (z-40 backdrop + z-50 wordmark) */}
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
            className={`fixed inset-0 z-40 flex items-center justify-center bg-background transition-opacity duration-500 ease-out ${
              stage === "moving"
                ? "pointer-events-none opacity-0"
                : "cursor-pointer opacity-100"
            }`}
          >
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={
                stage === "opening"
                  ? { scale: 1, opacity: 1 }
                  : { scale: 0.96, opacity: 0 }
              }
              transition={{
                duration: skipped ? 0.3 : 0.55,
                ease: PORTFOLIO_EASE,
              }}
              className="font-display relative inline-block whitespace-nowrap text-[clamp(1.85rem,8.5vw,2.5rem)] leading-[0.95] font-bold tracking-[-0.04em] text-foreground sm:text-5xl md:text-6xl"
            >
              <span
                className={`stitch-wordmark-outline block select-none ${
                  stage === "opening" ? "opacity-100" : "opacity-0"
                }`}
              >
                {profile.name}
              </span>
              <span
                className={`absolute inset-0 block ${
                  skipped ? "text-foreground" : "stitch-wordmark-fill"
                }`}
              >
                {profile.name}
              </span>
            </motion.span>
          </div>
        )}

        <main
          className={`relative z-10 flex w-full max-w-5xl flex-col items-center text-center ${
            !elementsVisible ? "pointer-events-none" : ""
          }`}
        >
          {/* Top — Introduction */}
          <div className="mb-2 max-w-4xl sm:mb-3 [@media(max-height:500px)]:mb-1.5!">
            <motion.h1
              aria-hidden={!elementsVisible}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={
                elementsVisible
                  ? { opacity: 1, y: 0 }
                  : prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 12 }
              }
              transition={{ duration: 0.45, ease: PORTFOLIO_EASE }}
              className="font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl md:text-[3rem] md:leading-[1.1] [@media(max-height:500px)]:text-2xl!"
            >
              {headline}
            </motion.h1>

            <motion.p
              aria-hidden={!elementsVisible}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={
                elementsVisible
                  ? { opacity: 1, y: 0 }
                  : prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 8 }
              }
              transition={{ duration: 0.45, delay: 0.05, ease: PORTFOLIO_EASE }}
              className="mx-auto mt-2.5 text-base leading-relaxed font-medium text-muted-foreground sm:text-lg md:text-[1.25rem] md:whitespace-nowrap [@media(max-height:500px)]:hidden"
            >
              {renderIntroduction(introduction)}
            </motion.p>

            <motion.p
              aria-hidden={!elementsVisible}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={
                elementsVisible
                  ? { opacity: 1, y: 0 }
                  : prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 8 }
              }
              transition={{ duration: 0.45, delay: 0.09, ease: PORTFOLIO_EASE }}
              className="mt-2 text-[13px] font-medium tracking-[0.04em] text-muted-foreground sm:text-sm [@media(max-height:500px)]:mt-1!"
            >
              {role}
            </motion.p>
          </div>

          {/* Middle — Full-viewport serif background wordmark with centered 3D avatar layered in front */}
          <motion.div
            aria-hidden={!elementsVisible}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={
              elementsVisible
                ? { opacity: 1, scale: 1 }
                : prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.98 }
            }
            transition={{ duration: 0.5, ease: PORTFOLIO_EASE }}
            style={{
              ["--avatar-w" as string]: "clamp(8.5rem, 22vw, 17rem)",
              ["--avatar-h" as string]: "calc(var(--avatar-w) * 1.0588)",
              ["--wordmark-size" as string]: "clamp(1.35rem, 8.8vw, 18rem)",
              ["--wordmark-gap" as string]: "calc(var(--avatar-w) * 0.34)",
            }}
            className="relative flex w-full items-center justify-center py-2 sm:py-3"
          >
            <div
              aria-hidden="true"
              style={{ fontSize: "var(--wordmark-size)" }}
              className="font-serif pointer-events-none absolute top-1/2 left-1/2 z-0 grid w-screen -translate-x-1/2 -translate-y-1/2 grid-cols-[1fr_auto_1fr] items-baseline select-none overflow-hidden px-[1.5vw] whitespace-nowrap leading-none font-bold uppercase text-foreground/[0.15]"
            >
              <span style={{ fontSize: "1.04em" }} className="justify-self-end tracking-[0.11em]">SAAKET</span>
              <span style={{ width: "var(--wordmark-gap)" }} />
              <span className="justify-self-start tracking-[-0.015em]">BALDAWA</span>
            </div>

            <div
              style={{ width: "var(--avatar-w)", height: "var(--avatar-h)" }}
              className="relative z-10 shrink-0 [@media(max-height:500px)]:h-24! [@media(max-height:500px)]:w-24!"
            >
              <AvatarStage name={profile.name} active={elementsVisible} />
            </div>
          </motion.div>

          {/* Bottom — 5-tile navigation grid (preserved) */}
          <nav
            aria-label="Primary portfolio sections"
            aria-hidden={!elementsVisible}
            inert={!elementsVisible}
            className={`mt-5 w-full max-w-2xl sm:mt-6 [@media(max-height:500px)]:mt-3! ${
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
