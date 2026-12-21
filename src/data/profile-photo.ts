import type { Profile } from "@/types/portfolio";

export type ProfilePhoto = NonNullable<Profile["homepagePortrait"]>;

export const bundledProfilePhoto: ProfilePhoto = {
  src: "/images/avatar/profile-photo.webp",
  width: 1298,
  height: 1212,
};

export function resolveProfilePhoto(profile: Profile): ProfilePhoto {
  if (profile.homepagePortrait) return profile.homepagePortrait;
  // Preserve previews and restores of revisions saved before the shared photo field.
  if (profile.portraitSrc) return { src: profile.portraitSrc, width: 748, height: 704 };
  return bundledProfilePhoto;
}
