"use client";

import { useState } from "react";
import { Archive } from "./operations";
import { AssetThumb, assetPath, previewPath, type MediaChoice } from "./media-picker";

export type LibraryAsset = MediaChoice & { size?: number; archived?: boolean; live?: boolean; draft?: boolean };

export function MediaLibrary({ items }: { items: LibraryAsset[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All files");
  const visible = items.filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (filter === "All files" || (filter === "Images" && item.type.startsWith("image/")) ||
      (filter === "Documents" && item.type === "application/pdf") ||
      (filter === "Archived" && item.archived)));
  return <div className="grid gap-4">
    <div className="flex flex-wrap gap-2">
      <input className="cms-input max-w-xs" aria-label="Search library" placeholder="Search files" value={query} onChange={event => setQuery(event.target.value)} />
      <select className="cms-input w-auto" aria-label="Filter files" value={filter} onChange={event => setFilter(event.target.value)}>
        {["All files", "Images", "Documents", "Archived"].map(value => <option key={value}>{value}</option>)}
      </select>
    </div>
    {visible.length === 0 && <p className="text-sm text-muted-foreground">No matching files on this page</p>}
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {visible.map(item => <li key={item.id} className="grid min-w-0 content-start gap-2 rounded-xl border border-border bg-background p-3">
        <AssetThumb path={item.thumbnail ? "/api/media/" + item.thumbnail : assetPath(item)} document={!item.thumbnail && !item.type.startsWith("image/")} />
        <a className="truncate text-sm font-semibold underline decoration-border underline-offset-4" href={previewPath(assetPath(item))} target="_blank" rel="noreferrer">{item.name}</a>
        <p className="text-xs text-muted-foreground">{[item.type.split("/")[1]?.toUpperCase(), item.size === undefined ? null : (item.size / 1000).toFixed(1) + " KB", item.live ? "Published reference" : item.draft ? "Draft reference" : "Private", item.archived ? "Archived" : null].filter(Boolean).join(" · ")}</p>
        <Archive id={item.id} archived={!!item.archived} />
      </li>)}
    </ul>
  </div>;
}
