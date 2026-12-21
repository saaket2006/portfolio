export interface ProfileBentoBlock {
  id: string;
  eyebrow: string;
  heading: string;
  body: string;
  highlights?: readonly string[];
}

export interface Profile {
  name: string;
  title: string;
  headline?: string;
  introduction?: string;
  portraitSrc?: string;
  homepagePortrait?: {
    src: string;
    width: number;
    height: number;
  };
  me?: {
    sectionLabel: string;
    headline: string;
    introParagraphs: readonly string[];
    portrait: {
      src: string;
      alt: string;
      width: number;
      height: number;
    };
    journey: ProfileBentoBlock;
    drives: ProfileBentoBlock;
    approach: ProfileBentoBlock;
    beyondCode: ProfileBentoBlock;
  };
}

export interface ProjectTechCategory {
  category: string;
  items: readonly string[];
}

export interface ProjectVisualMedia {
  type: "image";
  src: string;
  alt: string;
  caption?: string;
  fit?: "cover" | "contain";
}

export interface ProjectPipelineMedia {
  type: "pipeline";
  label: string;
  steps: readonly string[];
  caption?: string;
}

export type ProjectMedia = ProjectVisualMedia | ProjectPipelineMedia;

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  shortDescription: string;
  fullDescription: string;
  tags: readonly string[];
  repositoryUrl: string;
  liveUrl?: string;
  media: ProjectMedia;
  gallery?: readonly ProjectVisualMedia[];
  overview: {
    problem: string;
    solution: string;
  };
  features: readonly string[];
  techStack: readonly ProjectTechCategory[];
  architecture: readonly string[];
  methodology?: {
    summary: string;
    metrics: readonly ProjectMetric[];
  };
}

export interface SkillCategory {
  id: string;
  label: string;
  icon: "code" | "sparkles" | "brain" | "layout" | "server" | "database" | "cloud";
  items: readonly string[];
}

export type CertificateCredentialType =
  | "Certification"
  | "Professional Certificate"
  | "Specialization"
  | "Course Completion"
  | "Participation";

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issueDate?: string;
  credentialType: CertificateCredentialType;
  credentialId?: string;
  verificationUrl?: string;
  thumbnailUrl: string;
  documentUrl: string;
  documentType: "pdf" | "image";
  categoryId: string;
}

export interface CertificateCategory {
  id: string;
  label: string;
  icon: "brain" | "sparkles" | "cloud" | "code" | "award";
}

export interface FunGameItem {
  id: string;
  title: string;
  image: string;
  ambientColor: string;
  source: string;
}

export interface FunMediaItem {
  id: string;
  title: string;
  category: "movies" | "series";
  image: string;
  fit?: "cover" | "contain";
  subtitle?: string;
  source: string;
}

export interface FunSportItem {
  id: string;
  title: string;
  image: string;
  subtitle?: string;
  accentColor?: string;
  source: string;
}

export interface FunActivityItem {
  id: string;
  title: string;
  image: string;
  source: string;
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
