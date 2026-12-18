import type { ProjectTechCategory } from "@/types/portfolio";

interface ProjectTechStackProps {
  categories: readonly ProjectTechCategory[];
}

export function ProjectTechStack({ categories }: ProjectTechStackProps) {
  const nonEmptyCategories = categories.filter((c) => c.items.length > 0);
  if (nonEmptyCategories.length === 0) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {nonEmptyCategories.map((group) => (
        <div
          key={group.category}
          className="rounded-2xl border border-border bg-surface/50 p-5 last:odd:sm:col-span-2"
        >
          <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-muted-foreground">
            {group.category}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {group.items.map((item) => (
              <li
                key={item}
                className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

