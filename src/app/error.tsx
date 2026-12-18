"use client";

export default function PortfolioError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-2xl font-semibold">The portfolio couldn’t load</h1>
      <p className="mt-3 text-muted-foreground">Try again to load the published content. Administrators can check the R2 publication in Settings.</p>
      <button type="button" onClick={reset} className="mt-5 rounded-lg border border-border px-4 py-2 text-sm font-medium">
        Try again
      </button>
    </main>
  );
}
