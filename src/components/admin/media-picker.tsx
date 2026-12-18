"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { FileText, ImagePlus, X } from "lucide-react";
import { loadMediaPage, uploadAsset } from "@/app/admin/actions";

export type MediaChoice = { id: string; name: string; type: string; thumbnail?: string };
export const assetPath = (asset: MediaChoice) => "/api/media/" + asset.id;
export const previewPath = (path: string) => path.startsWith("/api/media/") ? path + "?draft=1" : path;
export const matchesMedia = (asset: MediaChoice, query: string, document: boolean) =>
  (document || asset.type.startsWith("image/")) && asset.name.toLowerCase().includes(query.trim().toLowerCase());

export function AssetThumb({ path, document = false }: { path?: string; document?: boolean }) {
  return <div className="relative grid aspect-video place-items-center overflow-hidden rounded-lg bg-surface text-muted-foreground">
    {path && !document ? <Image fill alt="" src={previewPath(path)} unoptimized={path.startsWith("/api/media/")} sizes="(max-width: 640px) 45vw, 240px" className="object-contain" /> :
      document ? <FileText size={24} strokeWidth={1.5} aria-hidden /> : <ImagePlus size={24} strokeWidth={1.5} aria-hidden />}
  </div>;
}

export function MediaPicker({ title, value, document, folder, onSelect }: {
  title: string; value: string; document: boolean; folder: string; onSelect: (path: string, asset?: MediaChoice) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [added, setAdded] = useState<MediaChoice[]>([]);
  const [privateMedia, setPrivateMedia] = useState<MediaChoice[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cursor, setCursor] = useState<string>();
  async function loadPage(token?: string) {
    setLoading(true);
    setError("");
    try {
      const result = await loadMediaPage(token);
      if (result.items) {
        setPrivateMedia(items => token ? [...items, ...result.items] : result.items);
        setCursor(result.cursor);
        setLoaded(true);
      } else setError("Private R2 media is unavailable. Retry to load the library.");
    } catch { setError("Could not load private media. Try again."); }
    finally { setLoading(false); }
  }
  const assets = [...new Map([...privateMedia, ...added].map(item => [item.id, item])).values()];
  function choose(asset: MediaChoice) {
    onSelect(assetPath(asset), asset);
    dialog.current?.close();
  }

  return <div className="grid gap-2">
    <span className="text-sm font-medium">{title}</span>
    <div className="max-w-44"><AssetThumb path={value} document={document && !assets.find(asset => assetPath(asset) === value)?.type.startsWith("image/")} /></div>
    <button type="button" className="cms-button justify-self-start" onClick={() => { dialog.current?.showModal(); if (!loaded && !loading) void loadPage(); }}>{value ? "Replace media" : "Choose media"}</button>
    <dialog ref={dialog} aria-label={title + " media library"} className="m-auto max-h-[80dvh] w-[min(44rem,calc(100%-2rem))] rounded-2xl border border-border bg-background p-5 text-foreground backdrop:bg-black/30">
      <div className="mb-4 flex items-center justify-between gap-4"><h2 className="font-display text-xl font-semibold">Choose media</h2>
        <button type="button" className="cms-button" aria-label="Close media picker" onClick={() => dialog.current?.close()}><X size={16} /></button>
      </div>
      <div className="grid gap-4">
        <input className="cms-input" aria-label="Search media" placeholder="Search media" value={query} onChange={event => setQuery(event.target.value)} />
        <label className="grid gap-1 text-sm font-medium">Upload a file
          <input type="file" disabled={busy} accept={document ? "image/png,image/jpeg,image/webp,application/pdf" : "image/png,image/jpeg,image/webp"} onChange={async event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            if (file.size > 4_000_000) { setError("Choose a file smaller than 4 MB."); return; }
            setBusy(true);
            setError("");
            const form = new FormData();
            form.set("file", file);
            form.set("category", folder);
            try {
              const result = await uploadAsset(form);
              if (!result.asset) { setError(result.error ?? "Upload failed."); return; }
              const asset = { ...result.asset, name: file.name, type: file.type || (file.name.endsWith(".pdf") ? "application/pdf" : "image/png") };
              setAdded(items => [asset, ...items]);
              choose(asset);
            } catch { setError("Upload failed. Try again."); }
            finally { setBusy(false); }
          }} />
        </label>
        {busy && <progress aria-label="Uploading media" />}
        {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {assets.filter(asset => matchesMedia(asset, query, document)).map(asset => <li key={asset.id} className="min-w-0">
            <button type="button" aria-pressed={assetPath(asset) === value} className="grid w-full gap-1 rounded-xl border border-border p-2 text-left hover:bg-surface aria-pressed:border-accent" onClick={() => choose(asset)}>
              <AssetThumb path={asset.thumbnail ? "/api/media/" + asset.thumbnail : assetPath(asset)} document={!asset.thumbnail && !asset.type.startsWith("image/")} />
              <span className="truncate text-sm">{asset.name}</span><span className="text-xs text-muted-foreground">{asset.type.split("/")[1]?.toUpperCase()}</span>
            </button>
          </li>)}
        </ul>
        {loading && <p role="status" className="text-sm text-muted-foreground">Loading private media…</p>}
        {!loading && cursor && <button type="button" className="cms-button justify-self-start" onClick={() => void loadPage(cursor)}>Load more private files</button>}
        {!loading && !loaded && error && <button type="button" className="cms-button justify-self-start" onClick={() => void loadPage()}>Retry private media</button>}
        {!assets.some(asset => matchesMedia(asset, query, document)) && <p className="text-sm text-muted-foreground">No matching media</p>}
      </div>
    </dialog>
  </div>;
}
