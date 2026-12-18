import "server-only";
import { archiveKey, readMediaEntry, uploadKey } from "./media-storage";
import { mediaId } from "./schema";
import { getJson, listObjects } from "./storage";

export async function readLibrary(cursor?: string) {
  const result = await listObjects("backups/media/catalog/", 50, cursor);
  const ids = result.items.map(item => item.key.replace(/\.json$/, "")).filter(id => mediaId.safeParse(id).success);
  const items = [];
  for (let start = 0; start < ids.length; start += 8) {
    const batch = await Promise.all(ids.slice(start, start + 8).map(async id => {
      const [file, archive, upload] = await Promise.all([
        readMediaEntry(id), getJson(archiveKey(id)), getJson(uploadKey(id)),
      ]);
      if (!file) return null;
      const receipt = upload?.data as { name?: string; thumbnail?: string } | undefined;
      return {
        id, type: file.type, size: file.size, name: receipt?.name || file.name,
        thumbnail: receipt?.thumbnail,
        archived: (archive?.data as { archived?: boolean } | undefined)?.archived === true,
      };
    }));
    items.push(...batch.filter(item => item !== null));
  }
  return { items, cursor: result.cursor };
}
