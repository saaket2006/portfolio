import { ArrowUpRight, Code2 } from "lucide-react";

interface ProjectLinksProps {
  repositoryUrl: string;
  liveUrl?: string;
}

export function ProjectLinks({ repositoryUrl, liveUrl }: ProjectLinksProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={repositoryUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface sm:min-h-0"
      >
        <Code2 aria-hidden="true" className="h-3.5 w-3.5" />
        <span>GitHub Repository</span>
        <ArrowUpRight
          aria-hidden="true"
          className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
        />
      </a>

      {liveUrl && (
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 sm:min-h-0"
        >
          <span>Live Application</span>
          <ArrowUpRight
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </a>
      )}
    </div>
  );
}
