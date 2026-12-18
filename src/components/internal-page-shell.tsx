import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { navigationItems } from "@/config/navigation";
import { BackToTopButton } from "./back-to-top-button";

interface InternalPageShellProps {
  activeHref: string;
  children?: ReactNode;
}

export function InternalPageShell({
  activeHref,
  children,
}: InternalPageShellProps) {
  const sectionLinks = navigationItems.filter((item) => item.href !== "/");

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-3 sm:gap-4 sm:px-10 sm:py-4">
          <Link
            href="/"
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface sm:min-h-0"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-foreground"
            />
            <span className="font-display tracking-tight">Home</span>
          </Link>

          <nav
            aria-label="Portfolio sections"
            className="min-w-0 flex-1 sm:flex-none"
          >
            <ul className="flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-2">
              {sectionLinks.map((item) => {
                const isActive = item.href === activeHref;
                return (
                  <li key={item.href} className="shrink-0">
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`inline-flex min-h-[44px] items-center rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-0 ${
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10 sm:py-14">
        {children}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-muted-foreground sm:px-10">
          <span>
            &copy; 2026 Saaket Baldawa &middot; Designed with curiosity.
          </span>
          <BackToTopButton />
        </div>
      </footer>
    </div>
  );
}
