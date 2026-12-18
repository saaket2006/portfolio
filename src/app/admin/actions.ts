"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdministrator } from "@/lib/cms/admin";
import { CmsInputError, operationError, prepareMedia, publicTag, publishRevision, readDraft, readRevision, revisionId, revisionSchema, saveRevision } from "@/lib/cms/content";
import { createBackup, verifyBackup } from "@/lib/cms/recovery";
import { mediaId, portfolioSchema, sections } from "@/lib/cms/schema";
import { getJson, headObject, putJson } from "@/lib/cms/storage";
import { readLibrary } from "@/lib/cms/library";
import { archiveKey, readMediaEntry } from "@/lib/cms/media-storage";
import { uploadMedia } from "@/lib/cms/uploads";

function invalidatePublic() {
  updateTag(publicTag);
  revalidatePath("/", "layout");
}

export async function saveSection(section: string, value: unknown, expected: string | null, operation: string) {
  const actor = await requireAdministrator();
  try {
    const field = sections.keyof().parse(section);
    const { content, current } = await readDraft();
    const validated = portfolioSchema.parse({ ...content, [field]: value });
    if (current?.state.draft === expected && JSON.stringify(validated) === JSON.stringify(content)) return { message: "Draft saved.", id: expected };
    const id = await saveRevision(validated, actor, expected, operation);
    return { message: "Draft saved.", id };
  } catch (error) {
    return { error: operationError(error) };
  }
}

export async function publishDraft(id: string, published: string | null, operation: string) {
  const actor = await requireAdministrator();
  try {
    await publishRevision(id, actor, operation, published);
  } catch (error) {
    return { error: operationError(error) };
  }
  try {
    invalidatePublic();
    return { message: "Draft published." };
  } catch {
    return { error: "The revision was published in storage. Retry public cache refresh from Settings." };
  }
}

export async function refreshPublic() {
  await requireAdministrator();
  try {
    invalidatePublic();
    return { message: "Public cache refreshed." };
  } catch {
    return { error: "Cache refresh failed. Retry from Settings." };
  }
}

export async function uploadAsset(form: FormData) {
  await requireAdministrator();
  try {
    const file = form.get("file");
    if (!(file instanceof File)) throw new CmsInputError("Select a file.");
    const asset = await uploadMedia(file, form.get("category"));
    return { message: asset.warning ?? "Media uploaded.", asset };
  } catch (error) {
    return { error: operationError(error) };
  }
}

export async function archiveAsset(id: string, archived: boolean) {
  const actor = await requireAdministrator();
  try {
    mediaId.parse(id);
    z.boolean().parse(archived);
    const asset = await readMediaEntry(id);
    if (!asset) throw new CmsInputError("Media does not exist.");
    await headObject(asset.key);
    const key = archiveKey(id);
    const marker = await getJson(key);
    if ((marker?.data as { retired?: boolean } | undefined)?.retired) throw new CmsInputError("Retired media is available only for recovery.");
    if (!await putJson(key, { archived, actor }, marker?.etag)) throw new CmsInputError("The archive status changed. Refresh and retry.");
    return { message: archived ? "Media archived from the picker. Existing references are preserved." : "Media returned to the picker." };
  } catch (error) {
    return { error: operationError(error) };
  }
}

export async function runMaintenance(kind: string, id: string, expected: string | null, operation: string) {
  const actor = await requireAdministrator();
  try {
    revisionId.parse(id);
    if (kind === "backup") {
      const backup = await createBackup(id);
      return { message: "Backup manifest saved.", backup };
    }
    if (kind === "export") {
      const backup = await verifyBackup(id);
      return { message: "Backup and media checksums verified.", backup };
    }
    if (kind === "restore" || kind === "recover") {
      const revision = kind === "recover" ? revisionSchema.parse((await verifyBackup(id)).revision) : await readRevision(id);
      await prepareMedia(revision.content);
      await saveRevision(revision.content, actor, expected, operation);
      return { message: "Restored as a new draft. Preview it before publishing." };
    }
    throw new CmsInputError("Unknown maintenance operation.");
  } catch (error) {
    return { error: operationError(error) };
  }
}

export async function readSectionHead(section: string) {
  await requireAdministrator();
  try {
    const field = sections.keyof().parse(section);
    const { content, current } = await readDraft();
    return { id: current?.state.draft ?? null, value: content[field] };
  } catch (error) { return { error: operationError(error) }; }
}

export async function loadMediaPage(cursor?: string) {
  await requireAdministrator();
  try {
    const token = z.string().max(4096).optional().parse(cursor);
    const result = await readLibrary(token);
    return { items: result.items.filter(item => !item.archived), cursor: result.cursor };
  } catch (error) { return { error: operationError(error) }; }
}
