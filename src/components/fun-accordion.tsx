"use client";

import { ChevronDown, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

interface FunAccordionProps {
  id: string;
  label: string;
  summary: string;
  icon: LucideIcon;
  labelClassName: string;
  children: ReactNode;
}

export function FunAccordion({ id, label, summary, icon: Icon, labelClassName, children }: FunAccordionProps) {
  const [state, setState] = useState<"unopened" | "open" | "closed">("unopened");
  const isOpen = state === "open";
  const triggerId = `${id}-trigger`;
  const panelId = `${id}-panel`;

  return (
    <section id={id} className="relative scroll-mt-20 rounded-3xl border border-border bg-surface/40">
      <h2>
        <button
          id={triggerId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-summary`}
          onClick={() => setState(current => current === "open" ? "closed" : "open")}
          className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-3xl px-6 py-4 text-left transition-colors hover:bg-surface/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring sm:px-8 sm:py-6"
        >
          <span>
            <span id={`${id}-label`} className={`inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] uppercase ${labelClassName}`}>
              <Icon aria-hidden="true" className="h-3.5 w-3.5" />
              {label}
            </span>
            <span id={`${id}-summary`} className="font-display mt-2 block text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {summary}
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-aria-expanded:rotate-180 motion-reduce:transition-none"
          />
        </button>
      </h2>
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        inert={!isOpen}
        className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-hidden">
          {state !== "unopened" && <div className="px-6 pt-2 pb-6 sm:px-8 sm:pb-8">{children}</div>}
        </div>
      </div>
    </section>
  );
}
