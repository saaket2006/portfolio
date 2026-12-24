import type { NavItem } from "@/types/portfolio";

export const navigationItems = [
  { id: "home", label: "Home", href: "/" },
  { id: "about", label: "About", href: "/me" },
  { id: "skills", label: "Skills", href: "/skills" },
  { id: "work", label: "Work", href: "/projects" },
  { id: "contact", label: "Contact", href: "/contact" },
  { id: "after-hours", label: "Fun", href: "/fun" },
] as const satisfies readonly (NavItem & { id: string })[];
