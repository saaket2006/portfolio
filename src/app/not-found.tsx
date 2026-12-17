import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 text-center text-foreground">
      <p className="font-display text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground">
        404
      </p>
      <h1 className="font-display mt-3 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        The requested route or project case study does not exist yet.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        <span>Return Home</span>
      </Link>
    </div>
  );
}
