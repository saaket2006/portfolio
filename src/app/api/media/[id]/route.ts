import { getAdministrator } from "@/auth";
import { readPublishedDocument } from "@/lib/cms/content";
import { readMediaEntry, readRecoveryMedia } from "@/lib/cms/media-storage";
import { mediaId } from "@/lib/cms/schema";
import { getObject, storageStatus } from "@/lib/cms/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateHeaders = { "Cache-Control": "private, no-store" };
const types = ["image/png", "image/jpeg", "image/webp", "application/pdf"];

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const missing = () => new Response(null, { status: 404, headers: privateHeaders });
  if (!mediaId.safeParse(id).success) return missing();

  const draft = new URL(request.url).searchParams.get("draft") === "1";
  try {
    if (draft && !await getAdministrator()) return missing();
    // The current public document authorizes each request, including conditional responses.
    const entry = draft ? await readMediaEntry(id) : (await readPublishedDocument())?.value.media[id];
    if (!entry) return missing();
    const etag = '"' + id + '"';
    const headers = new Headers({
      "Cache-Control": draft ? "private, no-store" : "public, no-cache, must-revalidate",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Accept-Ranges": "bytes",
      ETag: etag,
    });
    const range = request.headers.get("range");
    if (range && !/^bytes=(?:\d{1,15}-\d{0,15}|-\d{1,15})$/.test(range)) {
      return new Response(null, { status: 416, headers: privateHeaders });
    }
    const condition = request.headers.get("if-none-match")?.split(",").map(value => value.trim().replace(/^W\//, ""));
    if (!range && !draft && condition?.some(value => value === "*" || value === etag)) {
      return new Response(null, { status: 304, headers });
    }

    const partial = range && (!request.headers.has("if-range") || request.headers.get("if-range") === etag);
    const requestRange = partial ? range : undefined;
    const object = draft ? await readRecoveryMedia(id, entry.key, requestRange) : await getObject(entry.key, requestRange);
    if (!object.Body || !object.ContentType || !types.includes(object.ContentType) || object.ContentType !== entry.type || object.Metadata?.sha256 !== id) {
      await object.Body?.transformToWebStream().cancel();
      return missing();
    }
    headers.set("Content-Type", object.ContentType);
    if (object.ContentLength !== undefined) headers.set("Content-Length", String(object.ContentLength));
    if (object.ContentRange) headers.set("Content-Range", object.ContentRange);
    if (object.ContentType === "application/pdf") headers.set("Content-Disposition", 'inline; filename="certificate.pdf"');
    return new Response(object.Body.transformToWebStream(), { headers, status: object.ContentRange ? 206 : 200 });
  } catch (error) {
    const status = storageStatus(error);
    if (status === 404) return missing();
    return new Response(null, { status: status === 416 ? 416 : 503, headers: privateHeaders });
  }
}
