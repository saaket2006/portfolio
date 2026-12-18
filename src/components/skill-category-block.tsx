import {
  Brain,
  Cloud,
  Code2,
  Database,
  Layout,
  Server,
  Sparkles,
} from "lucide-react";
import type { SkillCategory } from "@/types/portfolio";
import { SkillPill } from "./skill-pill";

const CATEGORY_ICONS: Record<SkillCategory["icon"], typeof Code2> = {
  code: Code2,
  sparkles: Sparkles,
  brain: Brain,
  layout: Layout,
  server: Server,
  database: Database,
  cloud: Cloud,
};

interface SkillCategoryBlockProps {
  category: SkillCategory;
}

export function SkillCategoryBlock({ category }: SkillCategoryBlockProps) {
  if (category.items.length === 0) return null;
  const Icon = CATEGORY_ICONS[category.icon];

  return (
    <section
      aria-labelledby={`skill-cat-${category.id}`}
      className="grid gap-3 border-t border-border py-6 first:border-t-0 first:pt-0 md:grid-cols-[260px_1fr] md:items-start md:gap-8"
    >
      <div className="flex items-center gap-2.5 pt-1">
        <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-accent" />
        <h2
          id={`skill-cat-${category.id}`}
          className="font-display text-sm font-bold tracking-tight text-foreground sm:text-base"
        >
          {category.label}
        </h2>
      </div>

      <ul className="flex flex-wrap gap-2">
        {category.items.map((skill) => (
          <SkillPill key={skill} label={skill} />
        ))}
      </ul>
    </section>
  );
}
