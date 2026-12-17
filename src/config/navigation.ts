import type { NavItem } from "@/types/portfolio";

export const navigationItems: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Me", href: "/me" },
  { label: "Projects", href: "/projects" },
  { label: "Skills", href: "/skills" },
  { label: "Fun", href: "/fun" },
  { label: "Contact", href: "/contact" },
] as const;
