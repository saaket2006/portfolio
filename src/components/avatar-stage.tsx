"use client";

import { motion, useReducedMotion } from "motion/react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type { ProfilePhoto } from "@/data/profile-photo";
import { ProfilePhotoImage } from "./profile-photo-image";

interface AvatarStageProps {
  name: string;
  photo: ProfilePhoto;
  active: boolean;
}

export function AvatarStage({ name, photo, active }: AvatarStageProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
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
      className="relative z-10 w-(--portrait-width) shrink-0 [@media(max-height:500px)]:w-24"
    >
      <ProfilePhotoImage
        photo={photo}
        name={name}
        preload
        sizes="(max-height: 500px) 6rem, (max-width: 600px) 11.25rem, (max-width: 800px) 30vw, 15rem"
      />
    </motion.div>
  );
}
