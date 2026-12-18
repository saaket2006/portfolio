"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return <div className="grid gap-3 rounded-xl border border-border bg-background p-5">
    <p role="alert">This page could not be loaded.</p>
    <button onClick={reset} className="justify-self-start rounded-lg bg-accent px-3 py-2 text-sm text-white">Try again</button>
  </div>;
}
