"use client";

import Image from "next/image";
import { useState } from "react";
import { bundledProfilePhoto, type ProfilePhoto } from "@/data/profile-photo";

interface ProfilePhotoImageProps {
  photo: ProfilePhoto;
  name: string;
  sizes: string;
  preload?: boolean;
  fetchPriority?: "high";
}

export function ProfilePhotoImage({ photo, name, sizes, preload, fetchPriority }: ProfilePhotoImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const isFallback = failedSrc === photo.src;

  return (
    <Image
      src={isFallback ? bundledProfilePhoto.src : photo.src}
      width={photo.width}
      height={photo.height}
      unoptimized
      alt={`Portrait of ${name}`}
      preload={preload && !isFallback}
      fetchPriority={fetchPriority}
      sizes={sizes}
      onError={photo.src === bundledProfilePhoto.src ? undefined : () => setFailedSrc(photo.src)}
      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
      className="h-auto w-full object-contain select-none"
    />
  );
}
