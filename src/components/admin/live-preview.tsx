"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/project-card";
import { ProjectDetail } from "@/components/project-detail";
import { CertificateCard } from "@/components/certificate-card";
import { CertificateViewer } from "@/components/certificate-viewer";
import { SkillCategoryBlock } from "@/components/skill-category-block";
import { FunGameCard } from "@/components/fun-game-card";
import { FunMediaCard } from "@/components/fun-media-card";
import { ProfileBlock, ProfileIntro, ProfilePortrait } from "@/components/me-section";
import { DEFAULT_HOME_HEADLINE, DEFAULT_HOME_INTRODUCTION } from "@/data/profile";
import type { Portfolio } from "@/lib/cms/schema";
import type { CertificateItem, FunGameItem, FunMediaItem, FunSportItem, Profile, ProfileBentoBlock, Project, SkillCategory } from "@/types/portfolio";
import { FunActivityCard, FollowedSportCard } from "@/components/fun-sports-section";
import { previewPath } from "./media-picker";

export type PreviewKind = keyof Omit<Portfolio, "schemaVersion"> | "profileBlock" | "portrait" | "categories" | "followedSports" | "activities";

export function LivePreview({ kind, value }: { kind: PreviewKind; value: unknown }) {
  const [detail, setDetail] = useState(false);
  const [viewing, setViewing] = useState(false);
  if (!value) return <p className="text-sm text-muted-foreground">Select an entry to preview it.</p>;
  if (kind === "projects") {
    const input = value as Project;
    if (input.media.type === "image" && !input.media.src) return <p className="text-sm text-muted-foreground">Choose a project image to preview the card.</p>;
    const image = (item: Extract<Project["media"], { type: "image" }>) => ({ ...item, src: previewPath(item.src || "/images/avatar/avatar.webp") });
    const project = { ...input, media: input.media.type === "image" ? image(input.media) : input.media, gallery: input.gallery?.map(image) };
    return <div className="grid gap-4">
      <button type="button" className="cms-button justify-self-start" onClick={() => setDetail(!detail)}>{detail ? "Show card" : "Show project detail"}</button>
      {detail ? <ProjectDetail project={project} /> : <ProjectCard project={project} preview />}
    </div>;
  }
  if (kind === "skills") return <SkillCategoryBlock category={value as SkillCategory} />;
  if (kind === "certificates") {
    const input = value as CertificateItem;
    if (!input.thumbnailUrl) return <p className="text-sm text-muted-foreground">Choose a certificate document or thumbnail to preview the card.</p>;
    const certificate = { ...input, thumbnailUrl: previewPath(input.thumbnailUrl || "/images/avatar/avatar.webp"), documentUrl: previewPath(input.documentUrl) };
    return <div className="max-w-sm"><CertificateCard certificate={certificate} onView={() => setViewing(true)} />
      <CertificateViewer certificate={viewing ? certificate : null} onClose={() => setViewing(false)} />
    </div>;
  }
  if (kind === "profileBlock") return <ProfileBlock block={value as ProfileBentoBlock} />;
  if (kind === "portrait") {
    const portrait = value as NonNullable<Profile["me"]>["portrait"];
    return portrait.src ? <ProfilePortrait portrait={{ ...portrait, src: previewPath(portrait.src) }} /> : <p className="text-sm text-muted-foreground">Choose a portrait to preview it.</p>;
  }
  if (kind === "profile") {
    const profile = value as Profile;
    return <div className="grid gap-4">
      <div className="grid gap-1">
        <p className="text-sm font-medium">{profile.name}<span className="ml-2 text-muted-foreground">{profile.title}</span></p>
        <p className="font-display text-base font-bold tracking-tight text-foreground">{profile.headline?.trim() || DEFAULT_HOME_HEADLINE}</p>
        <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">{profile.introduction?.trim() || DEFAULT_HOME_INTRODUCTION}</p>
      </div>
      {profile.me && <ProfileIntro profile={profile} />}
    </div>;
  }
  if (["fun", "followedSports", "activities"].includes(kind)) {
    const item = value as FunGameItem & FunMediaItem & { name?: string; sport?: string };
    if (!item.image) return <p className="text-sm text-muted-foreground">Choose artwork to preview this entry.</p>;
    const image = previewPath(item.image);
    if (item.ambientColor !== undefined) return <FunGameCard game={{ ...item, image }} />;
    if (item.category) return <div className="max-w-52"><FunMediaCard item={{ ...item, image }} /></div>;
    if (kind === "followedSports") return <FollowedSportCard sport={{ ...(item as FunSportItem), image }} />;
    return <FunActivityCard activity={{ ...item, image }} />;
  }
  return null;
}
