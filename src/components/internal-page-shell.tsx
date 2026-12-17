import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { navigationItems } from "@/config/navigation";

interface InternalPageShellProps {
  title: string;
  subtitle: string;
  activeHref: string;
  children?: ReactNode;
}

export function InternalPageShell({
  title,
  subtitle,
  activeHref,
  children,
}: InternalPageShellProps) {
  const sectionLinks = navigationItems.filter((item) => item.href !== "/");

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-10">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-foreground"
            />
            <span className="font-display tracking-tight">Home</span>
          </Link>

          <nav aria-label="Portfolio sections">
            <ul className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {sectionLinks.map((item) => {
                const isActive = item.href === activeHref;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:bg-surface hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12 sm:px-10 sm:py-16">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-foreground sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-surface/50 p-6 sm:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
