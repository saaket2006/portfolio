"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import Image from "next/image";
import { PORTFOLIO_EASE } from "@/lib/motion";
import { useEffect } from "react";

export type AvatarReaction = "idle" | "copied" | "sent";

interface ContactAvatarProps {
  name: string;
  reaction: AvatarReaction;
}

export function ContactAvatar({ name, reaction }: ContactAvatarProps) {
  const prefersReducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springX = useSpring(pointerX, { stiffness: 140, damping: 24 });
  const springY = useSpring(pointerY, { stiffness: 140, damping: 24 });

  useEffect(() => {
    if (prefersReducedMotion) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    const handlePointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      pointerX.set(nx * 6);
      pointerY.set(ny * 3);
    };

    const handlePointerLeave = () => {
      pointerX.set(0);
      pointerY.set(0);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [pointerX, pointerY, prefersReducedMotion]);

  const badgeText =
    reaction === "sent"
      ? "Message received!"
      : reaction === "copied"
        ? "See you in my inbox!"
        : null;

  return (
    <div className="relative flex h-56 w-full items-end justify-center overflow-hidden rounded-3xl border border-border/60 bg-surface/40 pt-4 sm:h-64 lg:h-72">
      {/* Subtle ambient depth */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[85%] w-[85%] max-w-[320px] rounded-full transition-opacity duration-300 ${
          reaction === "sent"
            ? "bg-[radial-gradient(circle_at_50%_48%,rgba(1,113,227,0.16),rgba(133,110,217,0.14)_50%,transparent_74%)]"
            : "bg-[radial-gradient(circle_at_50%_48%,rgba(1,113,227,0.08),rgba(133,110,217,0.06)_48%,transparent_74%)]"
        }`}
      />

      {/* Reaction speech pill */}
      <AnimatePresence>
        {badgeText && (
          <motion.div
            key={badgeText}
            role="status"
            aria-live="polite"
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion ? undefined : { opacity: 0, y: -4, scale: 0.96 }
            }
            transition={{ duration: 0.25, ease: PORTFOLIO_EASE }}
            className="absolute top-2 z-20 rounded-full border border-border bg-background/95 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-sm"
          >
            {badgeText}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{
          opacity: 1,
          y: reaction === "sent" && !prefersReducedMotion ? -6 : reaction === "copied" && !prefersReducedMotion ? -3 : 0,
          scale: reaction === "sent" && !prefersReducedMotion ? 1.03 : 1,
        }}
        transition={{ duration: 0.45, ease: PORTFOLIO_EASE }}
        style={
          prefersReducedMotion ? undefined : { x: springX, y: springY }
        }
        className="relative h-full w-full max-w-[260px] sm:max-w-[290px]"
      >
        <Image
          src="/images/avatar/avatar.webp"
          alt={`${name} avatar`}
          fill
          priority
          sizes="(max-width: 640px) 260px, 290px"
          className="object-contain object-bottom drop-shadow-[0_14px_28px_rgba(9,9,11,0.08)] select-none"
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-background/80 to-transparent"
      />
    </div>
  );
}
