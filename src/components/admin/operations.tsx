"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { archiveAsset, publishDraft, refreshPublic, runMaintenance, uploadAsset } from "@/app/admin/actions";
import { button, control, primary } from "./editor";

type Result = { error?: string; message?: string };
function Feedback({ result, pending }: { result: Result; pending: boolean }) {
  return result.error
    ? <p role="alert" className="whitespace-pre-line text-sm text-red-800">{result.error}</p>
    : <p role="status" className="text-sm text-muted-foreground">{pending ? "Working…" : result.message}</p>;
}

export function Publish({ draft, published }: { draft: string; published: string | null }) {
  const [result, setResult] = useState<Result>({});
  const [pending, start] = useTransition();
  const operation = useRef<string | null>(null);
  const router = useRouter();
  return <div className="grid gap-2">
    <button className={primary + " justify-self-start"} disabled={pending || draft === published} onClick={() => {
      if (!confirm("Publish this saved draft to the portfolio?")) return;
      operation.current ??= crypto.randomUUID();
      const id = operation.current;
      start(async () => {
        try {
          const next = await publishDraft(draft, published, id);
          setResult(next);
          if (next.message) router.refresh();
        } catch { setResult({ error: "Publication could not be confirmed. Refresh to check the published revision." }); }
      });
    }}>{pending ? "Publishing…" : "Publish draft"}</button>
    <Feedback result={result} pending={pending} />
  </div>;
}

export function Maintenance({ revision, history, published }: { revision: string | null; history: { id: string; at: string; actor: string }[]; published: string | null }) {
  const [id, setId] = useState(revision ?? "");
  const [result, setResult] = useState<Result>({});
  const [pending, start] = useTransition();
  const [exports, setExports] = useState<string[]>([]);
  const router = useRouter();
  const lastOperation = useRef<{ key: string; id: string } | null>(null);
  function run(kind: string) {
    if (["restore", "recover"].includes(kind) && !confirm("Create a new draft from this source?")) return;
    const key = [kind, id, revision].join("/");
    if (lastOperation.current?.key !== key) lastOperation.current = { key, id: crypto.randomUUID() };
    const operation = lastOperation.current.id;
    start(async () => {
      try {
        if (kind === "refresh") {
          setResult(await refreshPublic());
          return;
        }
        const next = await runMaintenance(kind, id, revision, operation);
        setResult(next);
        if (kind === "export" && next.backup) {
          const url = URL.createObjectURL(new Blob([JSON.stringify(next.backup, null, 2)], { type: "application/json" }));
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = "portfolio-" + id + ".json";
          anchor.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          setExports(Object.keys(next.backup.media));
        }
        if (next.message) { lastOperation.current = null; router.refresh(); }
      } catch { setResult({ error: "The operation could not be confirmed. Refresh before retrying." }); }
    });
  }
  return <section className="grid gap-3 rounded-2xl border border-border bg-background p-5">
    <h2 className="font-display text-xl font-bold">Backups and recovery</h2>
    <fieldset className="divide-y divide-border">
      <legend className="mb-2 text-sm font-medium">Choose a revision</legend>
      {!history.length && <p className="text-sm text-muted-foreground">No saved revisions</p>}
      {history.map(item => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <label className="flex items-center gap-3 text-sm">
          <input type="radio" name="recovery-revision" value={item.id} checked={item.id === id} onChange={() => setId(item.id)} />
          <span><time dateTime={item.at}>{item.at.slice(0, 16).replace("T", " ")} UTC</time>
            <span className="block text-xs text-muted-foreground">{[item.id === revision ? "Current draft" : "", item.id === published ? "Published" : "", item.actor].filter(Boolean).join(" · ")}</span>
          </span>
        </label>
        <Link className="cms-button" href={"/admin/preview/me?revision=" + item.id}>Preview revision</Link>
      </div>)}
    </fieldset>
    <details className="text-sm">
      <summary className="cursor-pointer">Find an older revision by ID</summary>
      <label className="mt-2 grid gap-1">Revision ID<input className={control} value={id} onChange={event => setId(event.target.value)} /></label>
    </details>
    <div className="flex flex-wrap gap-2">
      {Object.entries({ backup: "Save backup", export: "Verify and export", restore: "Restore revision to draft", recover: "Recover backup to draft" }).map(([kind, title]) => (
        <button key={kind} className={button} disabled={pending || !id} onClick={() => run(kind)}>{title}</button>
      ))}
      <button className={button} disabled={pending} onClick={() => run("refresh")}>Refresh public cache</button>
    </div>
    <Feedback result={result} pending={pending} />
    {exports.length > 0 && <details>
      <summary className="cursor-pointer text-sm">Download backup media ({exports.length} files)</summary>
      <ul className="mt-2 max-h-52 overflow-auto">{exports.map(asset =>
        <li key={asset}><a className="break-all text-sm text-accent underline" href={"/api/media/" + asset + "?draft=1"} download={asset}>{asset}</a></li>
      )}</ul>
    </details>}
  </section>;
}

export function Upload() {
  const [result, setResult] = useState<Awaited<ReturnType<typeof uploadAsset>> | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return <form className="grid gap-3 rounded-2xl border border-border bg-background p-5" onSubmit={event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    start(async () => {
      try {
        const result = await uploadAsset(form);
        setResult(result);
        if (result.asset) router.refresh();
      } catch { setResult({ error: "The upload request failed. Confirm the file is smaller than 4 MB and retry." }); }
    });
  }}>
    <label className="grid gap-2 text-sm font-medium">Media folder
      <select className={control} name="category" defaultValue="">
        <option value="">Choose automatically</option><option value="projects">Projects</option>
        <option value="certificates">Certificates</option><option value="skills">Skills</option>
        <option value="fun">Fun</option><option value="profile">Profile</option>
      </select>
    </label>
    <label className="grid gap-2 text-sm font-medium">Upload media
      <input className={control} name="file" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" required disabled={pending} />
    </label>
    <div className="flex items-center gap-3">
      <button className={primary} disabled={pending}>Upload</button>
      {pending && <progress aria-label="Uploading and generating a thumbnail" />}
    </div>
    <Feedback result={result ?? {}} pending={pending} />
    {result?.asset && <div className="grid gap-1 break-all text-xs">
      <p>Asset path <code>/api/media/{result.asset.id}</code></p>
      <p>Thumbnail path <code>/api/media/{result.asset.thumbnail}</code></p>
    </div>}
  </form>;
}

export function Archive({ id, archived }: { id: string; archived: boolean }) {
  const [result, setResult] = useState<Result>({});
  const [pending, start] = useTransition();
  const router = useRouter();
  return <div className="grid gap-2">
    <button className={button + " justify-self-start"} disabled={pending} onClick={() => start(async () => {
      try {
        const next = await archiveAsset(id, !archived);
        setResult(next);
        if (next.message) router.refresh();
      } catch { setResult({ error: "The archive request failed." }); }
    })}>{archived ? "Unarchive" : "Archive"}</button>
    <Feedback result={result} pending={pending} />
  </div>;
}
