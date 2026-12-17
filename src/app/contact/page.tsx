import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { InternalPageShell } from "@/components/internal-page-shell";
import { socialLinks } from "@/data/socials";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <InternalPageShell
      title="Contact"
      subtitle="Connect via confirmed profiles. Direct contact form functionality is deferred."
      activeHref="/contact"
    >
      <div className="flex flex-wrap gap-3">
        {socialLinks.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
          >
            <span>{link.label}</span>
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
        ))}
      </div>
    </InternalPageShell>
  );
}
