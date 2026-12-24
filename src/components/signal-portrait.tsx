"use client";

import { useEffect, useRef } from "react";
import { faceRows } from "@/data/signal-face";
import { animatePortrait } from "@/lib/portrait-motion";

export function SignalPortrait({ name, scatter = false }: { name: string; scatter?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    const start = () => {
      stop?.();
      stop = animatePortrait(node, scatter, preference.matches);
    };
    start();
    preference.addEventListener("change", start);
    return () => {
      preference.removeEventListener("change", start);
      stop?.();
    };
  }, [scatter]);

  return (
    <figure className="signal-portrait" role="img" aria-label={`Character portrait of ${name}`}>
      <div className="signal-portrait__orbit" aria-hidden="true" />
      <pre aria-hidden="true">{faceRows.join("\n")}</pre>
      <canvas ref={canvas} width={1120} height={1120} aria-hidden="true" />
    </figure>
  );
}
