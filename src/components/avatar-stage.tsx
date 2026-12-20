"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { PORTFOLIO_EASE } from "@/lib/motion";

interface AvatarStageProps {
  name: string;
  active: boolean;
}

export function AvatarStage({ name, active }: AvatarStageProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative flex h-full w-full items-end justify-center overflow-hidden">
      {/* Subtle ambient depth behind the character */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[85%] w-[90%] max-w-[540px] rounded-full bg-[radial-gradient(circle_at_50%_48%,rgba(1,113,227,0.08),rgba(133,110,217,0.06)_46%,transparent_74%)] transition-opacity duration-500 motion-reduce:transition-none ${
          active ? "opacity-100" : "opacity-0"
        }`}
      />

      <motion.div
        data-home-reveal
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        animate={
          active
            ? { opacity: 1, y: 0 }
            : prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, y: 20 }
        }
        transition={{ duration: 0.65, ease: PORTFOLIO_EASE, delay: 0.08 }}
        className="relative h-full w-full max-w-[340px] sm:max-w-[400px] md:max-w-[460px] lg:max-w-[500px]"
      >
        <Image
          src="/images/avatar/avatar.webp"
          alt={`${name} portrait`}
          fill
          priority
          sizes="(max-width: 640px) 340px, (max-width: 1024px) 440px, 500px"
          style={{
            maskImage: "linear-gradient(to bottom, #000 0%, #000 82%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 82%, transparent 100%)",
          }}
          className="object-contain object-bottom drop-shadow-[0_18px_36px_rgba(9,9,11,0.08)] select-none"
        />
      </motion.div>
    </div>
  );
}
