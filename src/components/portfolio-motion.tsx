"use client";

import { useEffect, useRef } from "react";

const interactive = 'a, button:not(:disabled), summary, [role="button"], [role="tab"]';
const nativeControls = 'input, textarea, select, [contenteditable], [draggable="true"], video, iframe, button:disabled, [role="slider"]';
const spotlightTargets = ".signal-button, .work-entry__visual, .signal-network__branch a, .terminal-index button, .signal-journal li, .signal-afterhours";

// The tip tracks the hit point directly. Only the light and sparks follow with inertia.
function followPointer(root: HTMLElement, cursor: HTMLElement) {
  const tip = cursor.querySelector<HTMLElement>(".signal-cursor__tip")!;
  const glow = cursor.querySelector<HTMLElement>(".signal-cursor__glow")!;
  const tail = Array.from(cursor.querySelectorAll("i"), (node) => ({ node, x: 0, y: 0 }));
  let target: HTMLElement | null = null;
  let dirty = false;
  let frame = 0;
  let last = 0;
  let x = 0;
  let y = 0;

  function clearTarget() {
    target?.style.removeProperty("--spot-x");
    target?.style.removeProperty("--spot-y");
    target?.style.removeProperty("--tilt-x");
    target?.style.removeProperty("--tilt-y");
    target = null;
  }

  function hide() {
    cancelAnimationFrame(frame);
    frame = 0;
    clearTarget();
    root.removeAttribute("data-pointer");
    cursor.removeAttribute("data-mode");
  }

  function paint(now: number) {
    const dt = Math.min(now - last, 64);
    last = now;
    frame = 0;
    if (dirty && target) {
      dirty = false;
      const rect = target.getBoundingClientRect();
      const horizontal = (x - rect.left) / rect.width;
      const vertical = (y - rect.top) / rect.height;
      target.style.setProperty("--spot-x", `${100 * horizontal}%`);
      target.style.setProperty("--spot-y", `${100 * vertical}%`);
      if (target.matches(".work-entry__visual")) {
        target.style.setProperty("--tilt-x", `${(0.5 - vertical) * 6.5}deg`);
        target.style.setProperty("--tilt-y", `${(horizontal - 0.5) * 6.5}deg`);
      }
    }

    let tx = x;
    let ty = y;
    const blend = 1 - Math.exp(-dt / 24);
    for (const point of tail) {
      point.x += (tx - point.x) * blend;
      point.y += (ty - point.y) * blend;
      const distance = Math.hypot(tx - point.x, ty - point.y);
      point.node.style.opacity = String(Math.min(0.7, distance / 24));
      point.node.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;
      tx = point.x;
      ty = point.y;
    }
    glow.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.35) {
      frame = requestAnimationFrame(paint);
    }
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element) ||
      event.target.closest(nativeControls) || (event.buttons && !event.target.closest(interactive))) {
      hide();
      return;
    }
    x = event.clientX;
    y = event.clientY;
    if (!root.hasAttribute("data-pointer")) {
      for (const point of tail) {
        point.x = x;
        point.y = y;
      }
      last = performance.now() - 16;
      root.setAttribute("data-pointer", "");
    }
    const next = event.target.closest<HTMLElement>(spotlightTargets);
    if (next !== target) {
      clearTarget();
      target = next;
    }
    const mode = event.target.closest(".work-entry__visual") ? "project"
      : event.target.closest(interactive) ? "link"
      : event.target.closest(".signal-portrait") ? "scan" : "default";
    if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode;
    tip.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    dirty = true;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  const controller = new AbortController();
  const { signal } = controller;
  root.addEventListener("pointermove", move, { signal, passive: true });
  root.addEventListener("pointerover", move, { signal, passive: true });
  root.addEventListener("pointerleave", hide, { signal });
  root.addEventListener("pointercancel", hide, { signal });
  root.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return hide();
    if (!(event.target instanceof Element) || !event.target.closest(interactive)) return hide();
    tip.animate([{ scale: 0.7 }, { scale: 1 }], { duration: 180 });
  }, { signal });
  window.addEventListener("blur", hide, { signal });
  window.addEventListener("keydown", hide, { signal });
  document.addEventListener("visibilitychange", hide, { signal });
  return () => {
    controller.abort();
    hide();
  };
}

export function PortfolioMotion() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const root = cursor?.closest<HTMLElement>(".portfolio-signal");
    if (!cursor || !root || location.pathname.startsWith("/admin")) return;
    const enabled = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    let dispose: (() => void) | undefined;
    const update = () => {
      dispose?.();
      dispose = enabled.matches ? followPointer(root, cursor) : undefined;
    };
    update();
    enabled.addEventListener("change", update);

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute("data-in-view", entry.isIntersecting);
      }
    });
    root.querySelectorAll(".signal-portrait, .signal-strip, .signal-network, .contact-terminal, .signal-afterhours").forEach((node) => observer.observe(node));
    const network = root.querySelector(".signal-network");
    let replayFrame = 0;
    const replay = () => {
      if (!network?.hasAttribute("data-in-view")) return;
      network.removeAttribute("data-in-view");
      replayFrame = requestAnimationFrame(() => network?.toggleAttribute("data-in-view", true));
    };
    network?.addEventListener("signal-replay", replay);
    return () => {
      cancelAnimationFrame(replayFrame);
      network?.removeEventListener("signal-replay", replay);
      dispose?.();
      enabled.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="signal-cursor" aria-hidden="true" ref={cursorRef}>
      <div className="signal-cursor__glow" />
      <div className="signal-cursor__tip" />
      {Array.from({ length: 6 }, (_, index) => <i key={index} />)}
    </div>
  );
}
