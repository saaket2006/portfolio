"use client";

import {
  Award,
  Brain,
  Cloud,
  Code2,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type { CertificateCategory, CertificateItem } from "@/types/portfolio";
import { CertificateCard } from "./certificate-card";

const CATEGORY_ICONS: Record<CertificateCategory["icon"], typeof Award> = {
  brain: Brain,
  sparkles: Sparkles,
  cloud: Cloud,
  code: Code2,
  award: Award,
};

const SHORT_TAB_LABELS: Record<string, string> = {
  "genai-agents": "Gen AI & Agents",
  "ai-ml": "AI & ML",
  "cloud-enterprise": "Cloud & Enterprise",
  "programming-data": "Programming & Data",
  "academic-milestones": "Academic & Events",
};

interface CertificationsGalleryProps {
  categories: readonly CertificateCategory[];
  certifications: readonly CertificateItem[];
  onViewCertificate: (certificate: CertificateItem) => void;
}

export function CertificationsGallery({
  categories,
  certifications,
  onViewCertificate,
}: CertificationsGalleryProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const prefersReducedMotion = useReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const groupedCategories = categories
    .map((category) => ({
      category,
      items: certifications.filter((cert) => cert.categoryId === category.id),
    }))
    .filter((group) => group.items.length > 0);

  const tabs = [
    {
      id: "all",
      label: "All",
      count: certifications.length,
    },
    ...groupedCategories.map(({ category, items }) => ({
      id: category.id,
      label: SHORT_TAB_LABELS[category.id] ?? category.label,
      count: items.length,
    })),
  ];

  const activeItems =
    selectedFilter === "all"
      ? certifications
      : certifications.filter((cert) => cert.categoryId === selectedFilter);

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = tabs[nextIndex];
      if (nextTab) {
        setSelectedFilter(nextTab.id);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <section
      aria-labelledby="certifications-heading"
      className="border-t border-border pt-14"
    >
      <div className="max-w-2xl">
        <h2
          id="certifications-heading"
          className="font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl"
        >
          Learning never stops.
        </h2>
        <p className="mt-2.5 text-base leading-relaxed text-muted-foreground">
          Certifications, credentials and milestones from my learning journey.
        </p>
      </div>

      {/* Horizontally scrollable filter tabs */}
      <div
        role="tablist"
        aria-label="Filter certifications by category"
        className="mt-7 flex gap-2 overflow-x-auto pb-2"
      >
        {tabs.map((tab, index) => {
          const isActive = selectedFilter === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`cert-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="cert-tabpanel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setSelectedFilter(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={`relative min-h-[44px] shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring sm:min-h-0 ${
                isActive
                  ? "border-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:bg-surface/60 hover:text-foreground"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="cert-filter-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 360, damping: 32 }
                  }
                  className="absolute inset-0 rounded-full bg-foreground"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <span>{tab.label}</span>
                <span
                  className={
                    isActive ? "text-background/75" : "text-muted-foreground"
                  }
                >
                  ({tab.count})
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Tabpanel Content */}
      <div
        id="cert-tabpanel"
        role="tabpanel"
        aria-labelledby={`cert-tab-${selectedFilter}`}
        className="mt-8"
      >
        <AnimatePresence mode="wait" initial={false}>
          {selectedFilter === "all" ? (
            <motion.div
              key="all"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: PORTFOLIO_EASE }}
              className="space-y-12"
            >
              {groupedCategories.map(({ category, items }) => {
                const Icon = CATEGORY_ICONS[category.icon];
                return (
                  <div key={category.id} className="space-y-4">
                    <div className="flex items-center gap-2.5 border-b border-border pb-3">
                      <Icon
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-accent"
                      />
                      <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                        {category.label}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-1 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((cert) => (
                        <CertificateCard
                          key={cert.id}
                          certificate={cert}
                          onView={onViewCertificate}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key={selectedFilter}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: PORTFOLIO_EASE }}
              className="grid grid-cols-1 gap-5 p-1 sm:grid-cols-2 lg:grid-cols-3"
            >
              {activeItems.map((cert) => (
                <CertificateCard
                  key={cert.id}
                  certificate={cert}
                  onView={onViewCertificate}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
