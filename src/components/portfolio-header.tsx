"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SocialLink } from "@/types/portfolio";

import { navigationItems } from "@/config/navigation";

export function PortfolioHeader({ name, title, activeHref = "/", landing = false }: {
  name: string;
  title: string;
  activeHref?: string;
  landing?: boolean;
}) {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    if (!landing) return;
    const targets = navigationItems.flatMap(({ id }) => document.getElementById(id) ?? []);
    const update = () => {
      const readingLine = window.innerHeight * 0.35;
      const current = targets.findLast((node) => node.getBoundingClientRect().top <= readingLine);
      setActiveSection(current?.id ?? "home");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [landing]);

  return (
    <header className="portfolio-header">
      <div className="portfolio-width portfolio-header__inner">
        <Link className="portfolio-brand" href={landing ? "#home" : "/"}>
          <span className="portfolio-brand__mark" aria-hidden="true">{name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("")}</span>
          <span><strong>{name}</strong><small>{title}</small></span>
        </Link>
        <nav aria-label="Portfolio sections">
          {navigationItems.map(({ id, label, href }) => (
            <Link key={id} href={landing ? `#${id}` : href} aria-current={landing ? (id === activeSection ? "location" : undefined) : (href === activeHref ? "page" : undefined)}>{label}</Link>
          ))}
        </nav>
        <Link className="signal-button signal-button--primary portfolio-header__cta" href={landing ? "#contact" : "/contact"}>Let&apos;s connect <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
    </header>
  );
}

export function PortfolioFooter({ name, socials = [] }: { name: string; socials?: readonly SocialLink[] }) {
  return (
    <footer className="portfolio-footer">
      <div className="portfolio-width">
        <span>© {new Date().getFullYear()} {name}</span>
        <div>{socials.map((social) => <a key={social.id} href={social.url}>{social.label} <ArrowUpRight size={13} aria-hidden="true" /></a>)}</div>
      </div>
    </footer>
  );
}
