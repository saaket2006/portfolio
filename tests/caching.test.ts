import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("r2-metrics instrumentation", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("R2_METRICS", "1");
  });

  it("tracks R2 operations and cache events when enabled", async () => {
    const { recordR2Op, recordCacheEvent, getR2Metrics, resetR2Metrics } = await import("@/lib/cms/r2-metrics");
    resetR2Metrics();

    recordR2Op("GET", "content/published.json");
    recordR2Op("HEAD", "media");
    recordR2Op("LIST", "media-catalog");
    recordCacheEvent("published-bundle", "miss");
    recordCacheEvent("published-bundle", "hit");
    recordCacheEvent("published-bundle", "coalesced");

    const snapshot = getR2Metrics();
    expect(snapshot.enabled).toBe(true);
    expect(snapshot.totals).toEqual({ GET: 1, HEAD: 1, LIST: 1, PUT: 0 });
    expect(snapshot.cache["published-bundle"]).toEqual({ hits: 1, misses: 1, coalesced: 1 });
    expect(snapshot.byPurpose["GET:content/published.json"]).toBe(1);

    resetR2Metrics();
    expect(getR2Metrics().totals).toEqual({ GET: 0, HEAD: 0, LIST: 0, PUT: 0 });
  });

  it("disables metrics in production when R2_METRICS is not set", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("R2_METRICS", "");
    const { recordR2Op, getR2Metrics } = await import("@/lib/cms/r2-metrics");
    recordR2Op("GET", "content/published.json");
    const snapshot = getR2Metrics();
    expect(snapshot.enabled).toBe(false);
    expect(snapshot.totals.GET).toBe(0);
  });
});

describe("/api/media/[id] caching and authorization", () => {
  const validId = "a".repeat(64);
  const validKey = `media/projects/demo-${validId}.png`;

  beforeEach(() => {
    vi.resetModules();
  });

  it("serves public media from cached manifest with max-age and ETag, and handles 304", async () => {
    const getObject = vi.fn().mockResolvedValue({
      Body: { transformToWebStream: () => new ReadableStream({ start(c) { c.enqueue(new Uint8Array([1, 2, 3])); c.close(); } }) },
      ContentType: "image/png",
      ContentLength: 3,
      Metadata: { sha256: validId },
    });
    const readPublishedManifest = vi.fn().mockResolvedValue({
      [validId]: { key: validKey, type: "image/png", size: 3, name: "demo.png" },
    });

    vi.doMock("@/auth", () => ({ getAdministrator: vi.fn().mockResolvedValue(null) }));
    vi.doMock("@/lib/cms/content", () => ({ readPublishedManifest }));
    vi.doMock("@/lib/cms/media-storage", () => ({ readMediaEntry: vi.fn(), readRecoveryMedia: vi.fn() }));
    vi.doMock("@/lib/cms/storage", () => ({ getObject, storageStatus: () => undefined }));

    const { GET } = await import("@/app/api/media/[id]/route");

    const res = await GET(new Request(`http://localhost:3000/api/media/${validId}`), {
      params: Promise.resolve({ id: validId }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=86400, s-maxage=604800");
    expect(res.headers.get("ETag")).toBe(`"${validId}"`);
    expect(readPublishedManifest).toHaveBeenCalledTimes(1);
    expect(getObject).toHaveBeenCalledTimes(1);

    const res304 = await GET(
      new Request(`http://localhost:3000/api/media/${validId}`, {
        headers: { "If-None-Match": `"${validId}"` },
      }),
      { params: Promise.resolve({ id: validId }) },
    );
    expect(res304.status).toBe(304);
    expect(getObject).toHaveBeenCalledTimes(1);
  });

  it("blocks unauthenticated draft media requests with 404 and private, no-store", async () => {
    vi.doMock("@/auth", () => ({ getAdministrator: vi.fn().mockResolvedValue(null) }));
    vi.doMock("@/lib/cms/content", () => ({ readPublishedManifest: vi.fn() }));
    vi.doMock("@/lib/cms/media-storage", () => ({ readMediaEntry: vi.fn(), readRecoveryMedia: vi.fn() }));
    vi.doMock("@/lib/cms/storage", () => ({ getObject: vi.fn(), storageStatus: () => undefined }));

    const { GET } = await import("@/app/api/media/[id]/route");
    const res = await GET(new Request(`http://localhost:3000/api/media/${validId}?draft=1`), {
      params: Promise.resolve({ id: validId }),
    });
    expect(res.status).toBe(404);
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
  });
});

  it("returns 404 for removed media even if previously served", async () => {
    vi.resetModules();
    const validId = "a".repeat(64);
    const readPublishedManifest = vi.fn().mockResolvedValue({});
    vi.doMock("@/auth", () => ({ getAdministrator: vi.fn().mockResolvedValue(null) }));
    vi.doMock("@/lib/cms/content", () => ({ readPublishedManifest }));
    vi.doMock("@/lib/cms/media-storage", () => ({ readMediaEntry: vi.fn(), readRecoveryMedia: vi.fn() }));
    vi.doMock("@/lib/cms/storage", () => ({ getObject: vi.fn(), storageStatus: () => undefined }));

    const { GET } = await import("@/app/api/media/[id]/route");
    const res = await GET(new Request(`http://localhost:3000/api/media/${validId}`), {
      params: Promise.resolve({ id: validId }),
    });
    expect(res.status).toBe(404);
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
  });

describe("concurrent coalescing and publication invalidation", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("R2_METRICS", "1");
  });

  it("coalesces concurrent readPublishedManifest calls into a single R2 read", async () => {
    vi.doUnmock("@/lib/cms/content");
    vi.doUnmock("@/lib/cms/media-storage");
    const validId = "b".repeat(64);
    const getJson = vi.fn().mockImplementation(async () => {
      await new Promise(resolve => setTimeout(resolve, 20));
      return {
        etag: '"e1"',
        data: {
          id: "00000000-0000-4000-8000-000000000001",
          parent: null,
          at: "2026-01-01T00:00:00.000Z",
          actor: "admin@example.com",
          content: (await import("@/lib/cms/seed")).seedPortfolio(),
          media: { [validId]: { key: `media/profile/a-${validId}.png`, type: "image/png", size: 10, name: "a.png" } },
          history: [{ revision: "00000000-0000-4000-8000-000000000001", at: "2026-01-01T00:00:00.000Z", actor: "admin@example.com", operation: "00000000-0000-4000-8000-000000000001" }],
        },
      };
    });

    vi.doMock("next/cache", () => ({
      unstable_cache: (fn: () => Promise<unknown>) => fn,
    }));
    vi.doMock("next/server", () => ({ connection: vi.fn() }));
    vi.doMock("@/lib/cms/storage", () => ({
      checksum: vi.fn(),
      getJson,
      headObject: vi.fn(),
      putJson: vi.fn(),
      storageStatus: () => undefined,
    }));

    const { readPublishedManifest } = await import("@/lib/cms/content");
    const { getR2Metrics, resetR2Metrics } = await import("@/lib/cms/r2-metrics");
    resetR2Metrics();

    const [m1, m2, m3] = await Promise.all([
      readPublishedManifest(),
      readPublishedManifest(),
      readPublishedManifest(),
    ]);

    expect(getJson).toHaveBeenCalledTimes(1);
    expect(m1).toEqual(m2);
    expect(m2).toEqual(m3);
    expect(getR2Metrics().cache["published-bundle"]).toEqual({ hits: 0, misses: 1, coalesced: 2 });
  });

  it("invalidates publicTag and root layout after publishDraft succeeds", async () => {
    const updateTag = vi.fn();
    const revalidatePath = vi.fn();
    const publishRevision = vi.fn().mockResolvedValue(undefined);

    vi.doMock("next/cache", () => ({ updateTag, revalidatePath }));
    vi.doMock("@/lib/cms/admin", () => ({ requireAdministrator: vi.fn().mockResolvedValue("admin@example.com") }));
    vi.doMock("@/lib/cms/content", () => ({
      CmsInputError: class extends Error {},
      operationError: (e: unknown) => String(e),
      prepareMedia: vi.fn(),
      publicTag: "portfolio-published",
      publishRevision,
      readDraft: vi.fn(),
      readRevision: vi.fn(),
      revisionId: { parse: (v: string) => v },
      revisionSchema: { parse: (v: unknown) => v },
      saveRevision: vi.fn(),
    }));

    const { publishDraft } = await import("@/app/admin/actions");
    const result = await publishDraft("rev-1", null, "op-1");

    expect(result).toEqual({ message: "Draft published." });
    expect(publishRevision).toHaveBeenCalledWith("rev-1", "admin@example.com", "op-1", null);
    expect(updateTag).toHaveBeenCalledWith("portfolio-published");
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });
});
