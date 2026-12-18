"use client";

import { ArrowUpRight, Check, Copy, FileText, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { SocialLink } from "@/types/portfolio";

interface ContactInfoPanelProps {
  email: string;
  copyConfirmation: string;
  socialLinks: readonly SocialLink[];
  resume: {
    href: string;
  };
  opportunities: readonly string[];
  onEmailCopied: () => void;
}

function SocialBrandIcon({ id }: { id: string }) {
  if (id === "github") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
    );
  }

  if (id === "linkedin") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    );
  }

  return <ArrowUpRight aria-hidden="true" className="h-4 w-4" />;
}

export function ContactInfoPanel({
  email,
  copyConfirmation,
  socialLinks,
  resume,
  opportunities,
  onEmailCopied,
}: ContactInfoPanelProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyWithFallback = (text: string) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      return document.execCommand("copy");
    } finally {
      document.body.removeChild(textarea);
    }
  };

  const handleCopy = async () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);

    try {
      let copied = false;
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch {
          copied = copyWithFallback(email);
        }
      } else {
        copied = copyWithFallback(email);
      }

      if (!copied) {
        throw new Error("Copy failed");
      }

      setCopyState("copied");
      onEmailCopied();
    } catch {
      setCopyState("failed");
    }

    timerRef.current = window.setTimeout(() => {
      setCopyState("idle");
    }, 2800);
  };

  return (
    <div className="space-y-6">
      {/* Direct Email + Copy Control */}
      <div className="rounded-2xl border border-border bg-surface/50 p-5 sm:p-6">
        <p className="text-xs font-medium tracking-[0.12em] uppercase text-muted-foreground">
          Direct Email
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <a
            href={`mailto:${email}`}
            className="inline-flex min-h-[44px] min-w-0 items-center gap-2.5 text-sm font-semibold break-all text-foreground transition-colors hover:text-accent sm:min-h-0 sm:text-base"
          >
            <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-accent" />
            <span>{email}</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent sm:min-h-0"
          >
            {copyState === "copied" ? (
              <>
                <Check aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
                <span>{copyConfirmation}</span>
              </>
            ) : copyState === "failed" ? (
              <span>Copy failed</span>
            ) : (
              <>
                <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Copy email</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Social Profiles & Résumé */}
      <div className="grid gap-3 sm:grid-cols-2">
        {socialLinks.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[44px] items-center justify-between rounded-2xl border border-border bg-background px-4 py-3.5 text-sm font-medium text-foreground transition-colors duration-200 hover:border-accent/40 hover:bg-surface/60 sm:min-h-0"
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="text-muted-foreground transition-colors group-hover:text-accent">
                <SocialBrandIcon id={link.id} />
              </span>
              <span>{link.label}</span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
            />
          </a>
        ))}

        <a
          href={resume.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-[44px] items-center justify-between rounded-2xl border border-border bg-surface/70 px-4 py-3.5 text-sm font-medium text-foreground transition-colors duration-200 hover:border-accent/40 hover:bg-surface sm:col-span-2 sm:min-h-0"
        >
          <span className="inline-flex items-center gap-2.5">
            <FileText
              aria-hidden="true"
              className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-accent"
            />
            <span>View Résumé</span>
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
          />
        </a>
      </div>

      {/* Opportunities Open To */}
      <div className="rounded-2xl border border-border bg-background p-5 sm:p-6">
        <p className="text-xs font-medium tracking-[0.12em] uppercase text-muted-foreground">
          Open to
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {opportunities.map((item) => (
            <li
              key={item}
              className="rounded-full border border-border bg-surface/70 px-3.5 py-1.5 text-xs font-medium text-foreground"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
