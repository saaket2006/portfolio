"use client";

import { useEffect } from "react";

const prefetchedUrls = new Set<string>();

export function PortraitPrefetch({ src }: { src?: string }) {
  useEffect(() => {
    if (!src || prefetchedUrls.has(src)) return;

    let cancelled = false;
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const startPrefetch = () => {
      if (cancelled || prefetchedUrls.has(src)) return;
      prefetchedUrls.add(src);
      const img = new window.Image();
      img.fetchPriority = "low";
      img.decoding = "async";
      img.src = src;
    };

    const schedule = () => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(startPrefetch, { timeout: 2500 });
      } else {
        timerId = setTimeout(startPrefetch, 1500);
      }
    };

    if (document.readyState === "complete") {
      schedule();
    } else {
      window.addEventListener("load", schedule, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
      if (idleId !== undefined && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) clearTimeout(timerId);
    };
  }, [src]);

  return null;
}
