import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Publish } from "@/components/admin/operations";
import { AssetThumb } from "@/components/admin/media-picker";
import { requireAdministrator } from "@/lib/cms/admin";
import { readDraft, readPublishedDocument, recentRevisions } from "@/lib/cms/content";

const date = (value?: string) => value ? value.slice(0, 16).replace("T", " ") + " UTC" : "None yet";

export default async function Overview() {
  await requireAdministrator();
  const snapshot = await readDraft().catch(() => null);
  const current = snapshot?.current?.state;
  const published = snapshot ? snapshot.current.published : await readPublishedDocument().catch(() => null);
  const content = snapshot?.content ?? published?.value.content;
  const recent = current ? await recentRevisions(current.draft) : [];
  const project = content?.projects.find(item => item.media.type === "image");
  const certificate = content?.certificates.items[0];

  return <div className="grid gap-8">
    <header>
      <h1 className="font-display text-4xl font-semibold tracking-tight">Portfolio overview</h1>
      <p className="mt-2 text-sm text-muted-foreground">Public source · {published ? "R2 published revision" : "No R2 publication available"}</p>
    </header>
    <section className="grid items-start gap-5 rounded-2xl border border-border bg-background p-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:p-6">
      <div className="grid gap-3">
        <h2 className="font-display text-2xl font-semibold">{current ? "Publishing" : "Restore portfolio content"}</h2>
        <p className="max-w-prose text-sm text-muted-foreground">{current
          ? current.draft === current.published ? "The draft matches the published revision." : "Review the saved draft before publishing."
          : "Restore an R2 revision or verified backup from Settings."}</p>
        {current ? <div className="flex flex-wrap items-start gap-2">
          <Link className="cms-button" href="/admin/preview/me">Review draft</Link>
          <Publish draft={current.draft} published={current.published} />
        </div> : <Link className="cms-primary justify-self-start" href="/admin/settings#initialization">Open recovery</Link>}
      </div>
      <dl className="grid gap-3 border-t border-border pt-4 text-sm sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
        {[
          ["Storage", snapshot || published ? "Private R2 · available" : "No draft or publication available"],
          ["Draft", !current ? "No saved draft" : current.draft === current.published ? "Up to date" : "Unpublished changes"],
          ["Last saved", date(recent[0]?.at)],
          ["Last published", date(published?.value.history[0]?.at)],
        ].map(([label, value]) => <div className="grid gap-1" key={label}><dt className="text-muted-foreground">{label}</dt><dd className="font-medium tabular-nums">{value}</dd></div>)}
      </dl>
    </section>
    {content && <section className="grid gap-3">
      <h2 className="font-display text-xl font-semibold">Content libraries</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Projects", "/admin/projects", content.projects.length + " projects", project?.media.type === "image" ? project.media.src : undefined],
          ["Skills", "/admin/skills", content.skills.length + " categories", undefined],
          ["Certificates", "/admin/certificates", content.certificates.items.length + " credentials", certificate?.thumbnailUrl],
        ].map(([label, href, count, path]) => <Link key={href} href={href!} className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-border bg-background p-3 transition-colors hover:border-accent/50">
          {path ? <AssetThumb path={path} /> : <div className="flex aspect-video flex-wrap content-center items-center gap-2 rounded-lg bg-[#eeebf7] p-3">
            {content.skills.slice(0, 4).map(item => <span key={item.id} className="rounded-md border border-border bg-background px-2 py-1 text-xs">{item.label}</span>)}
          </div>}
          <div className="flex items-center justify-between gap-2"><div><h3 className="font-semibold">{label}</h3><p className="text-sm text-muted-foreground">{count}</p></div><ArrowUpRight size={16} strokeWidth={1.5} aria-hidden /></div>
        </Link>)}
      </div>
    </section>}
    <section className="grid gap-6 sm:grid-cols-2">
      {[
        { title: "Recent edits", items: recent.map(item => ({ id: item.id, at: item.at, actor: item.actor })) },
        { title: "Publishing activity", items: (published?.value.history ?? []).slice(0, 5).map(item => ({ id: item.revision, at: item.at, actor: item.actor })) },
      ].map(({ title, items }) => <div key={title} className="grid content-start gap-2">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        {items.length ? <ul className="divide-y divide-border">{items.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
          <time dateTime={item.at}>{date(item.at)}</time><span className="text-muted-foreground">{item.actor}</span>
        </li>)}</ul> : <p className="text-sm text-muted-foreground">No activity yet</p>}
      </div>)}
    </section>
  </div>;
}
