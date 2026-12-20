"use client";

import { useEffect, useId, useRef, useState, useEffectEvent, createContext, useContext } from "react";
import Link from "next/link";
import { Publish } from "./operations";
import { AssetThumb, MediaPicker, type MediaChoice } from "./media-picker";
import { LivePreview, type PreviewKind } from "./live-preview";
import { ArrowDown, ArrowUp, GripVertical, Plus, X } from "lucide-react";
import { z } from "zod";
import { readSectionHead, saveSection } from "@/app/admin/actions";
import { autosaveDelay, canAutosave } from "@/lib/cms/draft-editor";
import { sections, type Portfolio } from "@/lib/cms/schema";

type Section = keyof typeof sections.shape;
type FieldProps = {
  schema: z.ZodType;
  name: string;
  value: unknown;
  change: (value: unknown, asset?: MediaChoice) => void;
  fields?: string[];
};

export const control = "cms-input";
export const button = "cms-button";
export const primary = "cms-primary";
const EditorMediaFolder = createContext<Section>("profile");
const CertificateCategories = createContext<Portfolio["certificates"]["categories"]>([]);

function label(name: string) {
  return name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, letter => letter.toUpperCase());
}

function initial(schema: z.ZodType, name: string): unknown {
  if (schema instanceof z.ZodOptional) return undefined;
  if (schema instanceof z.ZodObject) {
    return Object.fromEntries(Object.entries(schema.shape).map(([key, field]) => [key, initial(field as z.ZodType, key)]));
  }
  if (schema instanceof z.ZodDiscriminatedUnion) return initial(schema.options[0] as z.ZodType, name);
  if (schema instanceof z.ZodArray) return [];
  if (schema instanceof z.ZodEnum) return schema.options[0];
  if (schema instanceof z.ZodLiteral) return schema.value;
  if (schema instanceof z.ZodNumber) return 1;
  return name === "id" ? crypto.randomUUID() : name === "slug" ? "project-" + crypto.randomUUID().slice(0, 8) : "";
}

function revealCreationField(field: HTMLElement) {
  field.focus({ preventScroll: true });
  const toolbar = field.closest("[data-cms-editor]")?.querySelector("[data-cms-toolbar]")?.getBoundingClientRect();
  const bounds = field.getBoundingClientRect();
  if (bounds.top < (toolbar?.bottom ?? 0) || bounds.bottom > window.innerHeight) {
    window.scrollBy({ top: bounds.top - (toolbar?.height ?? 0) - 16, behavior: "instant" });
  }
}

function Collection({ schema, name, value, change, visual }: FieldProps & { schema: z.ZodArray; visual?: PreviewKind }) {
  const items = Array.isArray(value) ? value : [];
  const collectionId = useId();
  const [keys, setKeys] = useState(() => items.map((_, index) => collectionId + "-" + index));
  const dragged = useRef<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const itemSchema = schema.element as z.ZodType;
  const [selected, setSelected] = useState<string>();
  const newEntry = useRef<string | null>(null);
  const index = keys.indexOf(selected ?? "");
  const [group, setGroup] = useState("Basics");
  const projectFields: Record<string, string[]> = {
    Basics: ["title", "subtitle", "shortDescription", "fullDescription"],
    Technologies: ["tags", "techStack"],
    Links: ["repositoryUrl", "liveUrl"],
    Media: ["media", "gallery"],
    Architecture: ["overview", "features", "architecture", "methodology"],
  };
  const updateItem = (next: unknown) => change(items.map((item, position) => position === index ? next : item));
  function revealNewEntry(element: HTMLElement | null, key: string | undefined) {
    if (!element || newEntry.current !== key) return;
    newEntry.current = null;
    revealCreationField(element);
  }
  function move(from: number, to: number) {
    if (from === to || from < 0 || to < 0 || to >= items.length || from >= items.length) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    const positions = [...keys];
    const [key] = positions.splice(from, 1);
    if (key) positions.splice(to, 0, key);
    setKeys(positions);
    change(next);
    setAnnouncement("Moved item " + (from + 1) + " to position " + (to + 1) + ".");
  }
  if (visual && index >= 0) return <div className="grid gap-4">
    <button type="button" className="cms-button justify-self-start" onClick={() => setSelected(undefined)}>Back to {label(name).toLowerCase()}</button>
    <h2 ref={element => revealNewEntry(element, selected)} tabIndex={-1} className="font-display text-xl font-semibold">{entryTitle(items[index], index)}</h2>
    <PreviewFrame kind={visual} value={items[index]}>
      {visual === "projects" && <div className="flex flex-wrap gap-2" aria-label="Project fields">
        {Object.keys(projectFields).map(value => <button className="cms-button aria-pressed:bg-[#eee9f8]" type="button" key={value} aria-pressed={group === value} onClick={() => setGroup(value)}>{value}</button>)}
      </div>}
      <Field key={selected} schema={itemSchema} name="item" value={items[index]} change={updateItem} fields={visual === "projects" ? projectFields[group] : undefined} />
      <button type="button" className="cms-button justify-self-start text-red-800" onClick={() => {
        if (!confirm("Remove this entry from the draft? You can recover it from revision history.")) return;
        setKeys(keys.filter((_, position) => position !== index));
        change(items.filter((_, position) => position !== index));
        setSelected(undefined);
      }}>Remove from draft</button>
    </PreviewFrame>
  </div>;
  return (
    <fieldset className="min-w-0 space-y-3" aria-labelledby={collectionId}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span id={collectionId} className="font-semibold">{label(name)} <span className="text-sm font-normal text-muted-foreground">({items.length})</span></span>
        <button type="button" className={button + " ml-auto"} onClick={() => {
          const key = crypto.randomUUID();
          newEntry.current = key;
          setKeys([...keys, key]);
          if (visual) { setGroup("Basics"); setSelected(key); }
          change([...items, initial(itemSchema, "item")]);
        }}><Plus size={15} /> Add item</button>
      </div>
      <p className="sr-only" aria-live="polite">{announcement}</p>
      <div className={visual && visual !== "skills" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-2"}>
        {items.map((item, index) => {
          const title = entryTitle(item, index);
          const ordering = <div className="flex items-center gap-1">
            <span draggable onDragStart={event => { dragged.current = index; event.dataTransfer.setData("text/plain", String(index)); }}
              onDragEnd={() => { dragged.current = null; }} className="cursor-grab px-2" title="Drag to reorder" aria-hidden><GripVertical size={16} /></span>
            <button type="button" className={button} disabled={index === 0} onClick={() => move(index, index - 1)} aria-label={"Move " + title + " up"}><ArrowUp size={15} /></button>
            <button type="button" className={button} disabled={index === items.length - 1} onClick={() => move(index, index + 1)} aria-label={"Move " + title + " down"}><ArrowDown size={15} /></button>
          </div>;
          const drop = {
            onDragOver: (event: React.DragEvent) => { if (dragged.current !== null) event.preventDefault(); },
            onDrop: (event: React.DragEvent) => {
              if (dragged.current === null) return;
              event.preventDefault();
              event.stopPropagation();
              move(dragged.current, index);
              dragged.current = null;
            },
          };
          if (visual) {
            const record = item as Record<string, string> & { media?: { src?: string }; tags?: string[] };
            const path = record.thumbnailUrl || record.image || record.media?.src;
            return <article key={keys[index]} className="grid min-w-0 content-start gap-3 rounded-xl border border-border bg-background p-3" {...drop}>
              {(path || !["skills", "categories"].includes(visual)) && <AssetThumb path={path} />}
              {visual === "skills" ? <LivePreview kind="skills" value={item} /> : <div className="grid gap-1">
                <h3 className="font-semibold">{title}</h3>
                <p className="line-clamp-2 text-sm text-muted-foreground">{record.shortDescription || [record.issuer, record.issueDate].filter(Boolean).join(" · ") || record.subtitle || record.sport}</p>
                {record.tags && <p className="text-xs text-muted-foreground">{record.tags.slice(0, 4).join(" · ")}</p>}
              </div>}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button type="button" className={button} onClick={() => { setGroup("Basics"); setSelected(keys[index]); }}>Edit<span className="sr-only"> {title}</span></button>{ordering}
              </div>
            </article>;
          }
          return <div key={keys[index]} ref={element => revealNewEntry(element, keys[index])}
            tabIndex={-1} className="grid gap-2 rounded-lg border border-border bg-background p-3" {...drop}>
            <Field schema={itemSchema} name="item" value={item} change={next => change(items.map((entry, position) => position === index ? next : entry))} />
            <div className="flex flex-wrap gap-2">{ordering}
              <button type="button" className={button} onClick={() => {
                setKeys(keys.filter((_, position) => position !== index));
                change(items.filter((_, position) => position !== index));
              }}><X size={15} /> Remove</button>
            </div>
          </div>;
        })}
      </div>
    </fieldset>
  );
}

function Field(props: FieldProps) {
  const { schema, name, value, change, fields } = props;
  const inputId = useId();
  const categories = useContext(CertificateCategories);
  const folder = useContext(EditorMediaFolder);
  const string = typeof value === "string" ? value : "";
  if (schema instanceof z.ZodOptional) {
    return value === undefined ? (
      <button type="button" className={button} onClick={() => {
        const inner = schema.unwrap() as z.ZodType;
        change(initial(inner, name));
      }}><Plus size={15} /> Add {label(name).toLowerCase()}</button>
    ) : (
      <div className="grid gap-2">
        <Field {...props} schema={schema.unwrap() as z.ZodType} />
        <button type="button" className={button + " justify-self-start"} onClick={() => change(undefined)}>Clear {label(name).toLowerCase()}</button>
      </div>
    );
  }
  if (schema instanceof z.ZodDiscriminatedUnion) {
    const type = (value as { type?: string } | null)?.type;
    const options = schema.options as z.ZodObject[];
    const optionType = (option: z.ZodObject) => (option.shape.type as z.ZodLiteral).value as string;
    const selected = options.find(option => optionType(option) === type) ?? options[0];
    if (!selected) return null;
    return <div className="grid gap-3 rounded-xl border border-border p-3">
      <label htmlFor={inputId}>Media type</label>
      <select className={control} id={inputId} value={type} onChange={event => {
        const next = options.find(option => optionType(option) === event.target.value);
        if (next) change(initial(next, name));
      }}>{options.map(option => <option key={optionType(option)}>{optionType(option)}</option>)}</select>
      <Field {...props} schema={selected} />
    </div>;
  }
  if (schema instanceof z.ZodObject) {
    const object = (value ?? {}) as Record<string, unknown>;
    return <fieldset className="grid min-w-0 gap-4 rounded-xl border border-border p-3 sm:p-4">
      {name !== "item" && <legend className="px-1 font-semibold">{label(name)}</legend>}
      {Object.entries(schema.shape).filter(([key]) => !["id", "slug", "documentType"].includes(key) && (!fields || fields.includes(key))).map(([key, child]) =>
        <Field key={key} schema={child as z.ZodType} name={key} value={object[key]} change={(next, picked) => {
          const asset = key === "documentUrl" && typeof next === "string"
            ? picked : undefined;
          change({
            ...object, [key]: next,
            ...(asset ? { documentType: asset.type === "application/pdf" ? "pdf" : "image" } : {}),
            ...(asset?.thumbnail ? { thumbnailUrl: "/api/media/" + asset.thumbnail } : {}),
          });
        }} />)}
    </fieldset>;
  }
  if (schema instanceof z.ZodArray) return <Collection {...props} schema={schema} />;
  if (schema instanceof z.ZodLiteral) return null;
  const isMedia = ["image", "src", "thumbnailUrl", "documentUrl"].includes(name);
  if (name === "categoryId") return <label className="grid gap-2 text-sm">Category
    <select className={control} value={string} onChange={event => change(event.target.value)}>
      <option value="">Select a category</option>{categories.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
    </select>
  </label>;
  if (isMedia) return <MediaPicker title={label(name)} value={string} document={name === "documentUrl"} folder={folder === "settings" ? "profile" : folder} onSelect={change} />;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium">{label(name)}</label>
      {schema instanceof z.ZodEnum ?
        <select id={inputId} className={control} value={string} onChange={event => change(event.target.value)}>
          {schema.options.map(option => <option key={String(option)}>{String(option)}</option>)}
        </select> : schema instanceof z.ZodNumber ?
        <input id={inputId} className={control} type="number" value={typeof value === "number" ? value : ""} onChange={event => change(event.target.value === "" ? undefined : event.target.valueAsNumber)} /> :
        ["body", "item", "shortDescription", "fullDescription", "problem", "solution", "summary", "description"].includes(name) ?
        <textarea id={inputId} className={control} rows={3} maxLength={10000} value={string} onChange={event => change(event.target.value)} /> :
        <input id={inputId} className={control} maxLength={10000} value={string} onChange={event => change(event.target.value)} />}
    </div>
  );
}

function entryTitle(value: unknown, index: number) {
  const item = value as { title?: string; name?: string; label?: string; category?: string } | undefined;
  return item?.title || item?.name || item?.label || item?.category || (typeof value === "string" ? value : "") || "Untitled entry " + (index + 1);
}

function PreviewFrame({ kind, value, children }: { kind: PreviewKind; value: unknown; children: React.ReactNode }) {
  const [tab, setTab] = useState("Edit");
  return <div className="grid items-start gap-4 xl:grid-cols-[minmax(17rem,2fr)_minmax(0,3fr)]">
    <div className="flex gap-2 xl:hidden" aria-label="Editor view">
      {["Edit", "Preview"].map(name => <button type="button" className="cms-button aria-pressed:bg-[#eee9f8]" key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}
    </div>
    <div className={(tab === "Edit" ? "grid" : "hidden xl:grid") + " min-w-0 gap-4"}>{children}</div>
    <aside className={(tab === "Preview" ? "grid" : "hidden xl:grid") + " min-w-0 gap-4 rounded-xl border border-border bg-[#f8f7fb] p-4 xl:sticky xl:top-20"}>
      <h2 className="text-sm font-medium text-muted-foreground">Live preview</h2>
      {kind === "categories" ? <p className="text-sm">{(value as { label?: string })?.label || "Untitled category"}</p> : <LivePreview kind={kind} value={value} />}
    </aside>
  </div>;
}

const meGroups = ["Introduction", "Portrait", "Journey", "Drives", "Approach", "Beyond the code"];
const meKeys = ["", "portrait", "journey", "drives", "approach", "beyondCode"];
const sectionNames: Record<Section, string> = {
  profile: "Me", projects: "Projects", skills: "Skills", certificates: "Certificates", fun: "Fun", settings: "Public content",
};

export function Editor({ section, initialValue, revision, published }: {
  section: Section; initialValue: Portfolio[Section]; revision: string | null; published: string | null;
}) {
  const [value, setValue] = useState<unknown>(initialValue);
  const [saved, setSaved] = useState(JSON.stringify(initialValue));
  const [expected, setExpected] = useState(revision);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [group, setGroup] = useState("");
  const running = useRef(false);
  const operation = useRef<{ payload: string; id: string } | null>(null);
  const schema = sections.shape[section];
  const checked = schema.safeParse(value);
  const raw = JSON.stringify(value);
  const payload = checked.success ? JSON.stringify(checked.data) : null;
  const dirty = (payload ?? raw) !== saved;

  async function save() {
    if (!revision || !dirty || !payload || running.current) return;
    running.current = true;
    setSaving(true);
    setError("");
    if (operation.current?.payload !== payload) operation.current = { payload, id: crypto.randomUUID() };
    try {
      const result = await saveSection(section, JSON.parse(payload), expected, operation.current.id);
      if (result.id) {
        setSaved(payload);
        setExpected(result.id);
        operation.current = null;
      } else setError(result.error ?? "The draft could not be saved.");
    } catch {
      setError("The save could not be confirmed. Retry to verify it.");
    } finally {
      running.current = false;
      setSaving(false);
    }
  }

  const saveAfterDelay = useEffectEvent(() => { void save(); });
  useEffect(() => {
    if (!canAutosave({ revision, dirty, valid: !!payload, saving, error })) return;
    const timer = window.setTimeout(saveAfterDelay, autosaveDelay);
    return () => window.clearTimeout(timer);
  }, [revision, dirty, payload, saving, error]);

  useEffect(() => {
    if (!dirty && !saving) return;
    document.documentElement.dataset.adminDraftDirty = "true";
    function warn(event: BeforeUnloadEvent) {
      if (document.documentElement.dataset.adminSessionEnded) return;
      event.preventDefault();
      event.returnValue = "";
    }
    function confirmLink(event: MouseEvent) {
      const anchor = (event.target as Element | null)?.closest("a[href]");
      if (anchor && !anchor.hasAttribute("download") && !confirm("Leave with unsaved changes?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", confirmLink, true);
    return () => {
      delete document.documentElement.dataset.adminDraftDirty;
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", confirmLink, true);
    };
  }, [dirty, saving]);

  async function reconcile() {
    if (running.current) return;
    running.current = true;
    setSaving(true);
    try {
      const latest = await readSectionHead(section);
      if (!latest.id) { setError(latest.error ?? "A saved draft is unavailable."); return; }
      const remote = JSON.stringify(latest.value);
      if (remote !== saved && remote !== payload
        && !confirm("This section changed elsewhere. Keep your local edits and replace the newer version of this section?")) return;
      operation.current = null;
      setSaved(remote);
      setExpected(latest.id);
      setError("");
    } catch {
      setError("Could not check the latest draft. Your edits are still here.");
    } finally {
      setSaving(false);
      running.current = false;
    }
  }

  function edit(next: unknown) {
    setValue(next);
  }

  let fields: React.ReactNode;
  if (schema instanceof z.ZodArray) {
    fields = <Collection schema={schema} name={sectionNames[section]} value={value} change={edit} visual={section} />;
  } else if (section === "certificates" || section === "fun") {
    const record = value as Record<string, unknown>;
    const object = schema as z.ZodObject;
    const groups = Object.keys(object.shape);
    const active = group || (section === "certificates" ? "items" : "games");
    const activeSchema = object.shape[active] as z.ZodType;
    const groupLabel = (key: string) => section === "certificates" && key === "items" ? "Certificates" : key === "steamUrl" ? "Steam profile" : label(key);
    const field = { schema: activeSchema, name: groupLabel(active), value: record[active], change: (next: unknown) => edit({ ...record, [active]: next }) };
    fields = <>
      <div className="flex flex-wrap gap-2">{groups.map(key => <button type="button" key={key} className="cms-button aria-pressed:bg-[#eee9f8]" aria-pressed={key === active} onClick={() => setGroup(key)}>{groupLabel(key)}</button>)}</div>
      {activeSchema instanceof z.ZodArray ? <Collection key={active} {...field} schema={activeSchema} visual={active === "categories" || ["followedSports", "activities"].includes(active) ? active as PreviewKind : section} /> : <Field {...field} />}
    </>;
  } else if (section === "profile") {
    const profile = value as Portfolio["profile"];
    const current = group ? meGroups.indexOf(group) : 0;
    const key = meKeys[current] as keyof NonNullable<Portfolio["profile"]["me"]>;
    const meSchema = sections.shape.profile.shape.me.unwrap();
    const updateMe = (next: unknown) => edit({ ...profile, me: next });
    const previewKind = current === 1 ? "portrait" : current > 1 ? "profileBlock" : "profile";
    fields = <>
      <div className="flex flex-wrap gap-2">{meGroups.map((title, index) => <button type="button" className="cms-button aria-pressed:bg-[#eee9f8]" aria-pressed={current === index} key={title} onClick={() => setGroup(title)}>{title}</button>)}</div>
      <PreviewFrame key={previewKind} kind={previewKind} value={current > 0 ? profile.me?.[key] : profile}>
        {current === 0 || !profile.me ? <>
          <Field schema={schema} name="Identity" value={profile} change={edit} fields={["name", "title"]} />
          {profile.me ? <Field schema={meSchema} name="Introduction" value={profile.me} change={updateMe} fields={["sectionLabel", "headline", "introParagraphs"]} /> :
            <button type="button" className={button} onClick={() => updateMe(initial(meSchema, "Introduction"))}>Add introduction</button>}
        </> : <Field key={key} schema={meSchema.shape[key]} name={label(key)} value={profile.me[key]} change={next => updateMe({ ...profile.me, [key]: next })} />}
      </PreviewFrame>
    </>;
  } else {
    fields = <Field schema={schema} name="Public content" value={value} change={edit} />;
  }

  const status = !revision ? "No R2 draft · restore a revision to edit" : saving ? "Saving draft…" : error ? "Save failed" :
    dirty ? "Unsaved changes" : expected === published ? "Published" : "Draft saved";
  const issue = dirty && !checked.success ? checked.error.issues[0] : undefined;

  return <section className="grid min-w-0 gap-4" data-cms-editor>
    <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background p-3" data-cms-toolbar>
      <p role="status" className="text-sm font-medium">{status}</p>
      <div className="flex flex-wrap items-center gap-2">
        {!revision && <Link className="cms-button" href="/admin/settings">Open recovery</Link>}
        {revision && <button type="button" className={button} disabled={!dirty || !payload || saving} onClick={() => void save()}>{error ? "Retry save" : "Save now"}</button>}
        {expected && !dirty && !saving && !error && expected !== published && <Publish draft={expected} published={published} />}
      </div>
      {issue && <p className="w-full text-sm text-muted-foreground">{issue.path.filter(part => typeof part === "string").map(part => label(String(part))).join(" / ")} · {issue.message}</p>}
      {error && <div className="flex w-full flex-wrap items-center gap-2"><p role="alert" className="whitespace-pre-line text-sm text-red-800">{error}</p><button type="button" className={button} disabled={saving} onClick={() => void reconcile()}>Check latest draft</button></div>}
    </div>
    <EditorMediaFolder.Provider value={section}><CertificateCategories.Provider value={section === "certificates" ? (value as Portfolio["certificates"]).categories : []}>{fields}</CertificateCategories.Provider></EditorMediaFolder.Provider>
  </section>;
}
