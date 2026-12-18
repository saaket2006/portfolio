interface SkillPillProps {
  label: string;
}

export function SkillPill({ label }: SkillPillProps) {
  return (
    <li className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground sm:text-sm">
      {label}
    </li>
  );
}
