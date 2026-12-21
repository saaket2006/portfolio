"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { ReactNode } from "react";

interface ShortcutItem {
  id: string;
  targetId: string;
  label: string;
  caption: string;
  accent: string;
  illustration: ReactNode;
}

const SHORTCUTS: readonly ShortcutItem[] = [
  {
    id: "gaming",
    targetId: "fun-gaming",
    label: "Gaming",
    caption: "My virtual worlds",
    accent: "group-hover:border-accent/50",
    illustration: (
      <svg
        viewBox="0 0 96 64"
        fill="none"
        aria-hidden="true"
        className="h-14 w-20 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
      >
        <path
          d="M22 18C14 18 9 26 8 38C7 47 12 52 18 52C23 52 27 47 31 43H65C69 47 73 52 78 52C84 52 89 47 88 38C87 26 82 18 74 18H22Z"
          className="fill-surface stroke-foreground"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M26 27V37M21 32H31"
          className="stroke-foreground"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="67" cy="28" r="2.6" className="fill-accent" />
        <circle cx="74" cy="33" r="2.6" className="fill-accent-secondary" />
        <circle cx="60" cy="33" r="2.2" className="fill-foreground/70" />
        <circle cx="67" cy="38" r="2.2" className="fill-foreground/70" />
      </svg>
    ),
  },
  {
    id: "media",
    targetId: "fun-media",
    label: "Movies & Series",
    caption: "One more episode",
    accent: "group-hover:border-accent-secondary/50",
    illustration: (
      <svg
        viewBox="0 0 96 64"
        fill="none"
        aria-hidden="true"
        className="h-14 w-20 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-2"
      >
        <rect
          x="16"
          y="23"
          width="64"
          height="32"
          rx="5"
          className="fill-surface stroke-foreground"
          strokeWidth="2.2"
        />
        <path
          d="M15 21L75 9L78 19L18 31L15 21Z"
          className="fill-background stroke-foreground"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M28 19L33 27M44 16L49 24M60 12L65 20"
          className="stroke-accent-secondary"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <polygon
          points="43,33 56,40 43,47"
          className="fill-accent-secondary/85"
        />
      </svg>
    ),
  },
  {
    id: "sports",
    targetId: "fun-sports",
    label: "Sports",
    caption: "Beyond the screen",
    accent: "group-hover:border-foreground/30",
    illustration: (
      <svg
        viewBox="0 0 96 64"
        fill="none"
        aria-hidden="true"
        className="h-14 w-20 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2"
      >
        <path
          d="M24 44C24 25 36 14 54 14C67 14 76 23 76 35C76 42 72 47 65 48H31C26 48 24 46 24 44Z"
          className="fill-surface stroke-foreground"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M44 25H72C74 28 74 33 72 36H44C41 36 39 33 39 30.5C39 28 41 25 44 25Z"
          className="fill-foreground/90"
        />
        <path
          d="M31 24C36 19 44 18 52 19"
          className="stroke-accent"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

function InteractiveShortcutCard({ item }: { item: ShortcutItem }) {
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 20 });
  const springY = useSpring(y, { stiffness: 180, damping: 20 });

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    x.set(nx * 10);
    y.set(ny * 8);
  };

  const handlePointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleClick = () => {
    const target = document.getElementById(item.targetId);
    if (!target) return;
    target.querySelector<HTMLButtonElement>("button[aria-expanded]")?.focus({ preventScroll: true });
    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-border bg-background p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5 ${item.accent}`}
    >
      <motion.div
        style={prefersReducedMotion ? undefined : { x: springX, y: springY }}
        className="flex shrink-0 items-center justify-center rounded-xl bg-surface/70 p-2"
      >
        {item.illustration}
      </motion.div>
      <div className="min-w-0">
        <p className="font-display text-base font-bold tracking-tight text-foreground">
          {item.label}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{item.caption}</p>
      </div>
    </button>
  );
}

export function FunIntroShortcuts() {
  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
      {SHORTCUTS.map((item) => (
        <InteractiveShortcutCard key={item.id} item={item} />
      ))}
    </div>
  );
}
