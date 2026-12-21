import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { checksum, getJson, headObject, putJson, storageStatus } from "./storage";
import { recordCacheEvent } from "./r2-metrics";
import { managedMedia, mapMedia, mediaId, portfolioSchema, type Portfolio } from "./schema";
import { archiveKey, mediaEntry, mediaType, readMediaEntry } from "./media-storage";

export const revisionId = z.uuid();
const publication = z.object({ revision: revisionId, at: z.iso.datetime(), actor: z.email(), operation: revisionId });
export const revisionSchema = z.object({ id: revisionId, parent: revisionId.nullable(), at: z.iso.datetime(), actor: z.email(), content: portfolioSchema });
export const manifestSchema = z.record(mediaId, mediaEntry).superRefine((manifest, context) => {
  for (const [id, entry] of Object.entries(manifest)) {
    if (!entry.key.split("/").at(-1)?.split(".")[0]?.endsWith("-" + id)) {
      context.addIssue({ code: "custom", message: "Published media key does not match its identifier." });
    }
  }
});
export type Manifest = z.infer<typeof manifestSchema>;
const publishedSchema = revisionSchema.extend({ media: manifestSchema, history: z.array(publication).min(1).max(30) });

export const draftKey = "content/draft.json";
export const publishedKey = "content/published.json";
export const publicTag = "portfolio-published";
export const revisionKey = (id: string) => "backups/revisions/" + revisionId.parse(id) + ".json";

async function readDocument<T extends z.ZodType>(key: string, schema: T) {
  const object = await getJson(key);
  if (!object) return null;
  if (!object.etag) throw new Error("CMS document is missing an ETag.");
  return { value: schema.parse(object.data), etag: object.etag };
}

export function readPublishedDocument() {
  return readDocument(publishedKey, publishedSchema);
}

export async function readState() {
  const [draft, published] = await Promise.all([readDocument(draftKey, revisionSchema), readPublishedDocument()]);
  if (!draft) return null;
  return {
    state: { draft: draft.value.id, published: published?.value.id ?? null, history: published?.value.history ?? [] },
    draft,
    published,
  };
}

export async function readRevision(id: string) {
  const value = revisionSchema.parse((await getJson(revisionKey(id)))?.data);
  if (value.id !== id) throw new Error("Revision identifier mismatch.");
  return value;
}

class Conflict extends Error {}
export class CmsInputError extends Error {}
export function operationError(error: unknown) {
  if (error instanceof Conflict || error instanceof CmsInputError) return error.message;
  if (error instanceof z.ZodError) return error.issues.slice(0, 5).map(issue => issue.path.join(".") + " · " + issue.message).join("\n");
  return "The storage operation could not be confirmed. Refresh and check the current revision before retrying.";
}

export async function prepareMedia(content: Portfolio, verifyObjects = true, alreadyValidated?: Set<string>) {
  const refs = new Map<string, "pdf" | "image">();
  mapMedia(content, (value, kind) => {
    const match = managedMedia.exec(value)?.[1];
    if (!match) throw new CmsInputError("Choose a file from the R2 media library.");
    if (!alreadyValidated?.has(kind + ":" + value)) {
      if (refs.has(match) && refs.get(match) !== kind) throw new CmsInputError("Media type mismatch.");
      refs.set(match, kind);
    }
    return value;
  });

  const manifest: Manifest = {};
  const entries = [...refs];
  for (let start = 0; start < entries.length; start += 8) {
    await Promise.all(entries.slice(start, start + 8).map(async ([id, kind]) => {
      const [entry, archive] = await Promise.all([readMediaEntry(id), getJson(archiveKey(id))]);
      if ((archive?.data as { retired?: boolean } | undefined)?.retired) {
        throw new CmsInputError("A retired media file cannot be used in active content.");
      }
      if (!entry || entry.type.startsWith("image/") !== (kind === "image")) {
        throw new CmsInputError("A referenced media file is missing or the wrong type.");
      }
      if (verifyObjects) {
        const object = await headObject(entry.key).catch(error => {
          if (storageStatus(error) === 404) throw new CmsInputError("A referenced media file is missing.");
          throw error;
        });
        if (object.Metadata?.sha256 !== id || object.ContentLength !== entry.size || mediaType.parse(object.ContentType) !== entry.type) {
          throw new CmsInputError("A media file failed integrity or type checks.");
        }
      }
      manifest[id] = entry;
    }));
  }
  return Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))) as Manifest;
}

export async function saveRevision(content: Portfolio, actor: string, expected: string | null, operation: string) {
  revisionId.parse(operation);
  const current = await readDocument(draftKey, revisionSchema);
  if (current?.value.id === operation) return operation;
  if ((current?.value.id ?? null) !== expected) throw new Conflict("The draft changed. Reload the latest revision before saving again.");
  const validated = portfolioSchema.parse(content);
  if (current) {
    const previous = new Set<string>();
    mapMedia(current.value.content, (path, kind) => { previous.add(kind + ":" + path); return path; });
    // Existing references were validated when the preceding draft was saved.
    // Only newly introduced references need a fresh catalog lookup during autosave.
    await prepareMedia(validated, true, previous);
  } else {
    await prepareMedia(validated);
  }
  const key = revisionKey(operation);
  const existing = await getJson(key);
  const revision = existing ? revisionSchema.parse(existing.data) : {
    id: operation, parent: expected, at: new Date().toISOString(), actor, content: validated,
  };
  if (revision.parent !== expected || revision.actor !== actor || checksum(JSON.stringify(revision.content)) !== checksum(JSON.stringify(validated))) {
    throw new Conflict("This save identifier belongs to a different edit.");
  }
  if (!existing && !await putJson(key, revision)) throw new Conflict("This save is already in progress.");
  if (!await putJson(draftKey, revision, current?.etag)) throw new Conflict("Another edit or publication completed first. Reload the latest state.");
  return operation;
}

export async function publishRevision(id: string, actor: string, operation: string, expectedPublished: string | null) {
  revisionId.parse(operation);
  const current = await readState();
  if (current?.state.published === id) return;
  if (!current || current.state.draft !== id) throw new Conflict("The draft changed. Open the current draft to publish.");
  if (current.state.published !== expectedPublished) throw new Conflict("The published revision changed. Refresh before publishing.");
  const revision = current.draft.value;
  const media = await prepareMedia(revision.content);
  const latestDraft = await readDocument(draftKey, revisionSchema);
  if (latestDraft?.value.id !== id) throw new Conflict("The draft changed during validation. Review the latest draft before publishing.");
  const event = { revision: id, at: new Date().toISOString(), actor, operation };
  const document = { ...revision, media, history: [event, ...current.state.history].slice(0, 30) };
  if (!await putJson(publishedKey, document, current.published?.etag)) throw new Conflict("Another publication completed first. Refresh before publishing.");
}

let inflightPublished: Promise<{ content: Portfolio; media: Manifest }> | undefined;
let bundleFetchCount = 0;

const cachedPublishedBundle = unstable_cache(async () => {
  bundleFetchCount += 1;
  recordCacheEvent("published-bundle", "miss");
  const published = await readPublishedDocument();
  if (!published) throw new Error("No published portfolio exists in R2. Restore a draft in Settings and publish it.");
  return { content: published.value.content, media: published.value.media };
}, ["portfolio-published-bundle-v5", process.env.CMS_PREFIX ?? ""], { tags: [publicTag], revalidate: 300 });

async function getPublishedBundle() {
  if (inflightPublished) {
    recordCacheEvent("published-bundle", "coalesced");
    return inflightPublished;
  }
  const beforeCount = bundleFetchCount;
  inflightPublished = cachedPublishedBundle().finally(() => {
    inflightPublished = undefined;
  });
  const bundle = await inflightPublished;
  if (bundleFetchCount === beforeCount) {
    recordCacheEvent("published-bundle", "hit");
  }
  return bundle;
}

export const readPublished = cache(async () => {
  await connection();
  return (await getPublishedBundle()).content;
});

export async function readPublishedManifest(): Promise<Manifest> {
  try {
    return (await getPublishedBundle()).media;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("No published portfolio exists in R2")) {
      return {};
    }
    throw error;
  }
}

export async function readDraft() {
  const current = await readState();
  if (!current) throw new CmsInputError("No R2 draft is available. Restore a revision from Settings.");
  return { current, content: current.draft.value.content };
}

export async function recentRevisions(id: string, count = 5) {
  const recent = [];
  let next: string | null = id;
  for (let index = 0; index < count && next; index++) {
    const revision: z.infer<typeof revisionSchema> | null = await readRevision(next).catch(() => null);
    if (!revision) break;
    recent.push({ id: revision.id, at: revision.at, actor: revision.actor });
    next = revision.parent;
  }
  return recent;
}
