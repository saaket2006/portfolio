import "server-only";
import { z } from "zod";
import { mediaId } from "./schema";
import { getJson, getObject, storageStatus } from "./storage";

export const mediaFolder = z.enum(["projects", "certificates", "skills", "fun", "profile"]);
export type MediaFolder = z.infer<typeof mediaFolder>;
export const mediaType = z.enum(["image/png", "image/jpeg", "image/webp", "application/pdf"]);
const extension = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "application/pdf": "pdf" } as const;
export const mediaEntry = z.object({
  key: z.string().regex(/^media\/(projects|certificates|skills|fun|profile)\/[a-z0-9-]+-[a-f0-9]{64}\.(?:png|jpg|webp|pdf)$/),
  type: mediaType,
  size: z.number().int().positive(),
  name: z.string().min(1).max(150),
});
export type MediaEntry = z.infer<typeof mediaEntry>;
export const catalogKey = (id: string) => "backups/media/catalog/" + mediaId.parse(id) + ".json";
export const uploadKey = (id: string) => "backups/media/uploads/" + mediaId.parse(id) + ".json";
export const archiveKey = (id: string) => "backups/media/archive/" + mediaId.parse(id) + ".json";

export function organizedMediaKey(id: string, folder: MediaFolder, name: string, type: z.infer<typeof mediaType>) {
  const filename = name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64);
  return "media/" + mediaFolder.parse(folder) + "/" + (filename || "asset") + "-" + mediaId.parse(id) + "." + extension[type];
}

export async function readMediaEntry(id: string) {
  const object = await getJson(catalogKey(id));
  if (!object) return null;
  const entry = mediaEntry.parse(object.data);
  if (!entry.key.endsWith("-" + id + "." + extension[entry.type])) throw new Error("Stored media identity mismatch.");
  return entry;
}

export const retiredMediaKey = (id: string) => "backups/media/retired/" + mediaId.parse(id);

export async function readRecoveryMedia(id: string, key: string, range?: string) {
  try {
    return await getObject(key, range);
  } catch (error) {
    if (storageStatus(error) !== 404) throw error;
    return getObject(retiredMediaKey(id), range);
  }
}
