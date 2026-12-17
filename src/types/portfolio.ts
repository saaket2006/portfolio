export interface Profile {
  name: string;
  title: string;
  bio: string | null;
  location: string | null;
  email: string | null;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  repositoryUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface Skill {
  name: string;
  category: string;
}

export interface SkillCategory {
  id: string;
  label: string;
  items: Skill[];
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issuedAt?: string;
  credentialUrl?: string;
}

export interface Interest {
  id: string;
  title: string;
  description?: string;
}

export interface SocialLink {
  id: "github" | "linkedin" | string;
  label: string;
  url: string;
}

export interface NavItem {
  label: string;
  href: string;
}
