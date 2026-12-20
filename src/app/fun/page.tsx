import { FunSection } from "@/components/fun-section";
import { InternalPageShell } from "@/components/internal-page-shell";

import { readPublished } from "@/lib/cms/content";
import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata("/fun");

export default async function FunPage() {
  const { fun } = await readPublished();
  return (
    <InternalPageShell activeHref="/fun">
      <FunSection
        games={fun.games}
        steamUrl={fun.steamUrl}
        movies={fun.movies}
        series={fun.series}
        followedSports={fun.followedSports}
        activities={fun.activities}
      />
    </InternalPageShell>
  );
}
