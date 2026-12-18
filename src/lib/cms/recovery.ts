import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { CmsInputError, manifestSchema, prepareMedia, readRevision, revisionId, revisionSchema, type Manifest } from "./content";
import { checksum, getJson, putJson } from "./storage";
import { readRecoveryMedia } from "./media-storage";

const backupKey = (id: string) => "backups/snapshots/" + revisionId.parse(id) + ".json";
export async function createBackup(id: string) {
  if (await getJson(backupKey(id))) return verifyBackup(id);
  const revision = await readRevision(id);
  const media = await prepareMedia(revision.content);
  const backup = { schemaVersion: 1, revision, media, sha256: checksum(JSON.stringify(revision)) };
  if (!await putJson(backupKey(id), backup)) throw new Error("Backup manifest conflicts with an existing backup.");
  return backup;
}

export async function verifyBackup(id: string) {
  const backup = z.object({ schemaVersion: z.literal(1), sha256: z.string(), revision: z.unknown(), media: z.unknown() })
    .parse((await getJson(backupKey(id)))?.data);
  const revision = revisionSchema.parse(backup.revision);
  if (revision.id !== id || checksum(JSON.stringify(backup.revision)) !== backup.sha256) {
    throw new CmsInputError("Backup revision failed integrity verification.");
  }
  const media = manifestSchema.parse(backup.media);
  const activeMedia = await prepareMedia(revision.content);
  for (const [id, entry] of Object.entries(activeMedia)) {
    if (JSON.stringify(entry) !== JSON.stringify(media[id])) throw new CmsInputError("Backup media manifest no longer matches.");
  }
  await verifyMediaBytes(media);
  return { ...backup, media };
}

export async function verifyMediaBytes(media: Manifest) {
  const entries = Object.entries(media);
  for (let start = 0; start < entries.length; start += 6) {
    await Promise.all(entries.slice(start, start + 6).map(async ([id, entry]) => {
      const asset = await readRecoveryMedia(id, entry.key);
      if (!asset.Body || asset.ContentLength !== entry.size) {
        await asset.Body?.transformToWebStream().cancel();
        throw new CmsInputError("A stored media file is incomplete.");
      }
      const hash = createHash("sha256");
      for await (const chunk of asset.Body as AsyncIterable<Uint8Array>) hash.update(chunk);
      if (hash.digest("hex") !== id) throw new CmsInputError("A stored media file failed checksum verification.");
    }));
  }
}

const initializationKey = "backups/initialization.json";
const initializationSchema = z.object({
  revision: revisionId,
  verifiedAt: z.iso.datetime(),
  files: z.number().int().positive(),
  objects: z.number().int().positive(),
  bytes: z.number().int().positive(),
  plan: z.string().regex(/^[a-f0-9]{64}$/),
});

export async function readInitialization() {
  const record = await getJson(initializationKey);
  return record ? initializationSchema.parse(record.data) : null;
}
