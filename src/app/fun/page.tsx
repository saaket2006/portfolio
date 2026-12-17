import type { Metadata } from "next";
import { InternalPageShell } from "@/components/internal-page-shell";

export const metadata: Metadata = {
  title: "Fun",
};

export default function FunPage() {
  return (
    <InternalPageShell
      title="Fun"
      subtitle="Personal interests, experiments, and hobbies."
      activeHref="/fun"
    >
      <p className="text-sm text-muted-foreground">
        Personal interests and side explorations will be added in a subsequent
        phase.
      </p>
    </InternalPageShell>
  );
}
