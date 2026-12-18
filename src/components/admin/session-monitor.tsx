"use client";

import { useEffect, useState, useTransition } from "react";
import { adminSessionStatus, logoutAdmin, renewAdminActivity } from "@/app/admin/session-actions";

const warningWindow = 30_000;
const throttle = 10_000;

export function SessionMonitor({ initialDeadline, serverNow }: { initialDeadline: number; serverNow: number }) {
  const [warning, setWarning] = useState(false);

  useEffect(() => {
    let deadline = performance.now() + Math.max(0, initialDeadline - serverNow);
    let lastRequest = -Infinity;
    let inFlight = false;
    let timer: number;
    let disposed = false;
    let expired = false;
    delete document.documentElement.dataset.adminSessionEnded;

    function expire() {
      if (expired) return;
      expired = true;
      document.documentElement.dataset.adminSessionEnded = "true";
      window.location.replace("/admin/sign-in?session=expired");
    }

    function schedule() {
      window.clearTimeout(timer);
      const remaining = deadline - performance.now();
      setWarning(remaining <= warningWindow);
      if (remaining <= 0) {
        timer = window.setTimeout(() => void check(), 0);
      } else {
        timer = window.setTimeout(schedule, remaining > warningWindow ? remaining - warningWindow : remaining);
      }
    }

    async function check() {
      if (inFlight || disposed || expired) return;
      inFlight = true;
      try {
        const status = await adminSessionStatus();
        if (disposed) return;
        if (!status.deadline) { expire(); return; }
        deadline = performance.now() + Math.max(0, status.deadline - status.now);
        schedule();
      } catch {
        if (!disposed && performance.now() >= deadline) expire();
      } finally {
        inFlight = false;
      }
    }

    async function activity(event: Event) {
      const now = performance.now();
      if (expired || !event.isTrusted || (event instanceof KeyboardEvent && event.repeat)
          || document.visibilityState !== "visible" || inFlight || now - lastRequest < throttle) return;
      lastRequest = now;
      inFlight = true;
      try {
        const result = await renewAdminActivity();
        if (disposed) return;
        if ("unavailable" in result) return;
        if (!result.deadline) { expire(); return; }
        deadline = performance.now() + Math.max(0, result.deadline - result.now);
        schedule();
      } catch {
        // The existing deadline remains in force when the network is unavailable.
      } finally {
        inFlight = false;
        if (!disposed && performance.now() >= deadline) void check();
      }
    }

    function onVisible() { if (document.visibilityState === "visible") void check(); }
    function onPageShow(event: PageTransitionEvent) { if (event.persisted) void check(); }

    schedule();
    window.addEventListener("click", activity, true);
    window.addEventListener("keydown", activity, true);
    window.addEventListener("input", activity, true);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("popstate", activity);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.removeEventListener("click", activity, true);
      window.removeEventListener("keydown", activity, true);
      window.removeEventListener("input", activity, true);
      window.removeEventListener("pageshow", check);
      window.removeEventListener("popstate", activity);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [initialDeadline, serverNow]);

  return warning ? <p role="status" className="fixed right-4 bottom-4 left-4 z-40 max-w-md rounded-xl border border-border bg-background p-3 text-sm shadow-sm sm:left-auto">
    Your admin session is about to expire. Continue editing or use an admin control to stay signed in.
  </p> : null;
}

export function SignOutButton() {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return <div className="lg:mt-3">
    <button type="button" disabled={pending} className="underline underline-offset-4" onClick={() => start(async () => {
      if (document.documentElement.dataset.adminDraftDirty && !confirm("Sign out and discard unsaved edits?")) return;
      document.documentElement.dataset.adminSessionEnded = "true";
      const result = await logoutAdmin().catch(() => ({ error: "Sign-out could not be confirmed. Please retry." }));
      if (result?.error) delete document.documentElement.dataset.adminSessionEnded;
      setError(result?.error ?? "");
    })}>{pending ? "Signing out…" : "Sign out"}</button>
    {error && <p role="alert" className="mt-2 text-sm text-red-800">{error}</p>}
  </div>;
}
