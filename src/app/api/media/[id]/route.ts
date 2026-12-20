import { getAdministrator } from "@/auth";
import { readPublishedManifest } from "@/lib/cms/content";
import { readMediaEntry, readRecoveryMedia } from "@/lib/cms/media-storage";
import { mediaId } from "@/lib/cms/schema";
import { getObject, storageStatus } from "@/lib/cms/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
// Balanced caching for content-addressed public media: 1 day browser, 7 days shared CDN edge.
// Cuts repeat R2 GetObject calls dramatically while bounding post-unpublish residual exposure.
const publicCacheControl = "public, max-age=86400, s-maxage=604800";
const types = ["image/png", "image/jpeg", "image/webp", "application/pdf"];

const missing = () => new Response(null, { status: 404, headers: privateHeaders });

function parseByteRange(range: string, size: number): { valid: true; value: string } | { valid: false } {
  const match = /^bytes=(\d{1,15})?-(\d{1,15})?$/.exec(range);
  if (!match) return { valid: false };
  const [, rawStart, rawEnd] = match;
  if (rawStart === undefined && rawEnd === undefined) return { valid: false };
  if (size <= 0) return { valid: false };
  if (rawStart === undefined) {
    const suffix = Number(rawEnd);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return { valid: false };
    return { valid: true, value: `bytes=${Math.max(0, size - suffix)}-${size - 1}` };
  }
  const start = Number(rawStart);
  if (!Number.isSafeInteger(start) || start >= size) return { valid: false };
  if (rawEnd === undefined) return { valid: true, value: `bytes=${start}-${size - 1}` };
  const end = Number(rawEnd);
  if (!Number.isSafeInteger(end) || end < start) return { valid: false };
  return { valid: true, value: `bytes=${start}-${Math.min(end, size - 1)}` };
}

function buildHeaders(id: string, type: string, draft: boolean) {
  const headers = new Headers({
    "Cache-Control": draft ? "private, no-store" : publicCacheControl,
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Accept-Ranges": type === "application/pdf" ? "bytes" : "none",
    ETag: '"' + id + '"',
  });
  if (draft) headers.set("X-Robots-Tag", "noindex");
  if (type === "application/pdf") headers.set("Content-Disposition", 'inline; filename="certificate.pdf"');
  return headers;
}

async function resolveRequest(request: Request, params: Promise<{ id: string }>) {
  const { id } = await params;
  if (!mediaId.safeParse(id).success) return null;

  const query = [...new URL(request.url).searchParams.entries()];
  const firstQuery = query[0];
  const draft = query.length === 1 && firstQuery?.[0] === "draft" && firstQuery?.[1] === "1";
  // Reject arbitrary query parameters (e.g. cache-busting ?cb=...) before any manifest or R2 read.
  if (query.length > 0 && !draft) return null;
  if (draft && !await getAdministrator()) return null;

  // The cached published manifest authorizes public requests and is invalidated on publish.
  const entry = draft ? await readMediaEntry(id) : (await readPublishedManifest())[id];
  if (!entry || !types.includes(entry.type)) return null;
  return { id, draft, entry, etag: '"' + id + '"' };
}

function matchesIfNoneMatch(request: Request, etag: string) {
  const condition = request.headers.get("if-none-match")?.split(",").map(value => value.trim().replace(/^W\//, ""));
  return !!condition?.some(value => value === "*" || value === etag);
}

export async function HEAD(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolved = await resolveRequest(request, params);
    if (!resolved) return missing();
    const { id, draft, entry, etag } = resolved;
    const headers = buildHeaders(id, entry.type, draft);
    if (!draft && matchesIfNoneMatch(request, etag)) {
      return new Response(null, { status: 304, headers });
    }
    headers.set("Content-Type", entry.type);
    headers.set("Content-Length", String(entry.size));
    return new Response(null, { status: 200, headers });
  } catch (error) {
    return new Response(null, { status: storageStatus(error) === 404 ? 404 : 503, headers: privateHeaders });
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolved = await resolveRequest(request, params);
    if (!resolved) return missing();
    const { id, draft, entry, etag } = resolved;
    const headers = buildHeaders(id, entry.type, draft);

    // RFC 9110 §13.2.2: evaluate If-None-Match before Range and short-circuit before any R2 GetObject.
    if (!draft && matchesIfNoneMatch(request, etag)) {
      return new Response(null, { status: 304, headers });
    }

    const rangeHeader = request.headers.get("range");
    let requestRange: string | undefined;
    // Support single byte-range requests for PDFs (viewers); ignore Range on images to avoid
    // byte-range R2 GetObject amplification when the full image is small (<= 4 MB) and cacheable.
    if (rangeHeader && entry.type === "application/pdf") {
      const parsed = parseByteRange(rangeHeader, entry.size);
      if (!parsed.valid) {
        return new Response(null, {
          status: 416,
          headers: { ...privateHeaders, "Content-Range": `bytes */${entry.size}` },
        });
      }
      const ifRange = request.headers.get("if-range");
      if (!ifRange || ifRange === etag) requestRange = parsed.value;
    }

    const object = draft ? await readRecoveryMedia(id, entry.key, requestRange) : await getObject(entry.key, requestRange);
    if (!object.Body || !object.ContentType || !types.includes(object.ContentType) || object.ContentType !== entry.type || object.Metadata?.sha256 !== id) {
      await object.Body?.transformToWebStream().cancel();
      return missing();
    }
    headers.set("Content-Type", object.ContentType);
    if (object.ContentLength !== undefined) headers.set("Content-Length", String(object.ContentLength));
    if (object.ContentRange) headers.set("Content-Range", object.ContentRange);
    return new Response(object.Body.transformToWebStream(), { headers, status: object.ContentRange ? 206 : 200 });
  } catch (error) {
    const status = storageStatus(error);
    if (status === 404) return missing();
    return new Response(null, { status: status === 416 ? 416 : 503, headers: privateHeaders });
  }
}
