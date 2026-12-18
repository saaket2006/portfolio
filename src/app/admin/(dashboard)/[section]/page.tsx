import Link from "next/link";
import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/editor";
import { Maintenance, Upload } from "@/components/admin/operations";
import { Initialize } from "@/components/admin/initialize";
import { MediaLibrary } from "@/components/admin/media-library";
import { requireAdministrator } from "@/lib/cms/admin";
import { readDraft, readPublishedDocument, recentRevisions } from "@/lib/cms/content";
import { readInitialization } from "@/lib/cms/recovery";
import { readLibrary } from "@/lib/cms/library";
import { mapMedia } from "@/lib/cms/schema";

const editorSections = {
  me: ["Me", "profile"], projects: ["Projects", "projects"], skills: ["Skills", "skills"],
  certificates: ["Certificates", "certificates"], fun: ["Fun", "fun"], settings: ["Settings", "settings"],
} as const;

export default async function SectionPage({ params, searchParams }: {
  params: Promise<{ section: string }>; searchParams: Promise<{ cursor?: string; tab?: string }>;
}) {
  const actor = await requireAdministrator();
  const { section } = await params;
  const { cursor, tab } = await searchParams;
  if (section !== "media" && !Object.hasOwn(editorSections, section)) notFound();
  const draft = await readDraft().catch(() => null);
  const state = draft?.current?.state;
  const id = state?.draft ?? null;
  const publishedRecord = draft ? draft.current.published : await readPublishedDocument().catch(() => null);
  const published = publishedRecord?.value.id ?? null;
  if (section === "media") {
    const library = await readLibrary(typeof cursor === "string" && cursor.length < 4096 ? cursor : undefined).catch(() => null);
    const manifest = publishedRecord?.value.media;
    const references = new Set<string>();
    if (draft) mapMedia(draft.content, path => { references.add(path); return path; });
    const managed = (library?.items ?? []).map(item => ({ ...item, live: Boolean(manifest?.[item.id]), draft: references.has("/api/media/" + item.id) }));
    return <div className="grid gap-6">
      <header><h1 className="font-display text-3xl font-semibold">Media</h1>
        <p className="mt-1 text-sm text-muted-foreground">Images and documents used across the portfolio</p></header>
      <Upload />
      {!library && <p role="alert" className="text-sm text-red-800">Private media storage is unavailable.</p>}
      <MediaLibrary items={managed} />
      <div className="flex gap-2">
        {cursor && <Link className="cms-button" href="/admin/media">First page</Link>}
        {library?.cursor && <Link className="cms-button" href={"/admin/media?cursor=" + encodeURIComponent(library.cursor)}>Next page</Link>}
      </div>
    </div>;
  }
  const [title, field] = editorSections[section as keyof typeof editorSections];
  const system = field === "settings" && tab !== "content";
  const [history, initialization] = await Promise.all([
    system && id ? recentRevisions(id, 25) : [],
    system ? readInitialization().catch(() => null) : null,
  ]);
  const revisions = [...new Map([...history, ...((publishedRecord?.value.history ?? []).map(event => ({ id: event.revision, at: event.at, actor: event.actor })))].map(item => [item.id, item])).values()]
    .sort((a, b) => b.at.localeCompare(a.at));

  return <div className="grid gap-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-display text-3xl font-semibold">{title}</h1>
      {id && !system && <Link href={"/admin/preview/" + section} className="cms-button">Review saved draft</Link>}
    </header>
    {field === "settings" && <nav aria-label="Settings" className="flex gap-2">
      <Link className="cms-button aria-[current=page]:bg-[#eee9f8]" aria-current={system ? "page" : undefined} href="/admin/settings">System and recovery</Link>
      <Link className="cms-button aria-[current=page]:bg-[#eee9f8]" aria-current={!system ? "page" : undefined} href="/admin/settings?tab=content">Public content</Link>
    </nav>}
    {system ? <>
      <section className="rounded-xl border border-border bg-background p-4 text-sm">
        <h2 className="font-medium">Administrator account</h2><p className="mt-1 text-muted-foreground">{actor}</p>
      </section>
      <Initialize draft={id} published={published} verification={initialization ?? undefined} />
      <Maintenance revision={id} published={published} history={revisions} />
    </> : draft ? <Editor key={field} section={field} initialValue={draft.content[field]} revision={id} published={published} /> : <p role="status" className="text-sm text-muted-foreground">Restore an R2 draft in System and recovery before editing.</p>}
  </div>;
}
