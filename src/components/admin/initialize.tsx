export function Initialize({ draft, published, verification }: {
  draft: string | null;
  published: string | null;
  verification?: { objects: number; bytes: number };
}) {
  return (
    <section id="initialization" className="grid gap-3 rounded-xl border border-border bg-background p-5">
      <h2 className="font-display text-xl font-semibold">R2 storage and recovery</h2>
      <p className="text-sm text-muted-foreground">
        {draft ? "R2 draft available." : "No R2 draft is available. Restore a revision or verified backup below."}
      </p>
      <p className="text-sm text-muted-foreground">
        {published ? "The public portfolio reads the published R2 revision." : "No published R2 revision is available. Restore and publish a verified draft."}
      </p>
      {verification && <p className="text-sm text-muted-foreground">
        Initial import verified · {verification.objects} media objects · {(verification.bytes / 1_000_000).toFixed(2)} MB
      </p>}
    </section>
  );
}
