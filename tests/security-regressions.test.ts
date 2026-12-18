import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

function streamOf(bytes: Uint8Array) {
  return {
    transformToWebStream: () =>
      new ReadableStream({
        start(controller) {
          controller.enqueue(bytes);
          controller.close();
        },
      }),
  };
}

describe("media security regressions", () => {
  const pdfId = "1".repeat(64);
  const pdfKey = `media/certificates/cert-${pdfId}.pdf`;
  const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25]); // 10 bytes
  const imgId = "2".repeat(64);
  const imgKey = `media/profile/photo-${imgId}.png`;
  const imgBytes = new Uint8Array([1, 2, 3, 4, 5, 6]);

  let getAdministrator: ReturnType<typeof vi.fn>;
  let readPublishedManifest: ReturnType<typeof vi.fn>;
  let readMediaEntry: ReturnType<typeof vi.fn>;
  let readRecoveryMedia: ReturnType<typeof vi.fn>;
  let getObject: ReturnType<typeof vi.fn>;
  let headObject: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.resetModules();
    getAdministrator = vi.fn().mockResolvedValue(null);
    readPublishedManifest = vi.fn().mockResolvedValue({
      [pdfId]: { key: pdfKey, type: "application/pdf", size: pdfBytes.length, name: "cert.pdf" },
      [imgId]: { key: imgKey, type: "image/png", size: imgBytes.length, name: "photo.png" },
    });
    readMediaEntry = vi.fn().mockImplementation(async (id: string) =>
      id === pdfId ? { key: pdfKey, type: "application/pdf", size: pdfBytes.length, name: "cert.pdf" } : null,
    );
    readRecoveryMedia = vi.fn().mockResolvedValue({
      Body: streamOf(pdfBytes),
      ContentType: "application/pdf",
      ContentLength: pdfBytes.length,
      Metadata: { sha256: pdfId },
    });
    getObject = vi.fn().mockImplementation(async (key: string, range?: string) => {
      if (key === pdfKey) {
        if (range) {
          const match = /^bytes=(\d+)-(\d+)$/.exec(range);
          const start = Number(match![1]);
          const end = Number(match![2]);
          const slice = pdfBytes.slice(start, end + 1);
          return {
            Body: streamOf(slice),
            ContentType: "application/pdf",
            ContentLength: slice.length,
            ContentRange: `bytes ${start}-${end}/${pdfBytes.length}`,
            Metadata: { sha256: pdfId },
          };
        }
        return {
          Body: streamOf(pdfBytes),
          ContentType: "application/pdf",
          ContentLength: pdfBytes.length,
          Metadata: { sha256: pdfId },
        };
      }
      return {
        Body: streamOf(imgBytes),
        ContentType: "image/png",
        ContentLength: imgBytes.length,
        Metadata: { sha256: imgId },
      };
    });
    headObject = vi.fn();

    vi.doMock("@/auth", () => ({ getAdministrator }));
    vi.doMock("@/lib/cms/content", () => ({ readPublishedManifest }));
    vi.doMock("@/lib/cms/media-storage", () => ({ readMediaEntry, readRecoveryMedia }));
    vi.doMock("@/lib/cms/storage", () => ({ getObject, headObject, storageStatus: () => undefined }));
  });

  it("evaluates If-None-Match before Range and skips R2 GET with 304", async () => {
    const { GET } = await import("@/app/api/media/[id]/route");
    const res = await GET(
      new Request(`http://localhost/api/media/${pdfId}`, {
        headers: { "If-None-Match": `"${pdfId}"`, Range: "bytes=0-3" },
      }),
      { params: Promise.resolve({ id: pdfId }) },
    );
    expect(res.status).toBe(304);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=86400, s-maxage=604800");
    expect(res.headers.get("ETag")).toBe(`"${pdfId}"`);
    expect(getObject).not.toHaveBeenCalled();
  });

  it("enforces strict query-parameter allowlist before auth, manifest, or R2", async () => {
    const { GET, HEAD } = await import("@/app/api/media/[id]/route");
    for (const query of ["?cb=123", "?draft=2", "?draft=1&extra=1", "?foo="]) {
      const getRes = await GET(new Request(`http://localhost/api/media/${pdfId}${query}`), {
        params: Promise.resolve({ id: pdfId }),
      });
      const headRes = await HEAD(new Request(`http://localhost/api/media/${pdfId}${query}`, { method: "HEAD" }), {
        params: Promise.resolve({ id: pdfId }),
      });
      expect(getRes.status).toBe(404);
      expect(getRes.headers.get("Cache-Control")).toBe("private, no-store");
      expect(headRes.status).toBe(404);
      expect(headRes.headers.get("Cache-Control")).toBe("private, no-store");
    }
    expect(getAdministrator).not.toHaveBeenCalled();
    expect(readPublishedManifest).not.toHaveBeenCalled();
    expect(readMediaEntry).not.toHaveBeenCalled();
    expect(getObject).not.toHaveBeenCalled();
  });

  it("serves authenticated ?draft=1 media with private, no-store and blocks unauthenticated", async () => {
    const { GET } = await import("@/app/api/media/[id]/route");
    const unauth = await GET(new Request(`http://localhost/api/media/${pdfId}?draft=1`), {
      params: Promise.resolve({ id: pdfId }),
    });
    expect(unauth.status).toBe(404);
    expect(unauth.headers.get("Cache-Control")).toBe("private, no-store");
    expect(readRecoveryMedia).not.toHaveBeenCalled();

    getAdministrator.mockResolvedValue("admin@example.com");
    const authRes = await GET(new Request(`http://localhost/api/media/${pdfId}?draft=1`), {
      params: Promise.resolve({ id: pdfId }),
    });
    expect(authRes.status).toBe(200);
    expect(authRes.headers.get("Cache-Control")).toBe("private, no-store");
    expect(readRecoveryMedia).toHaveBeenCalledTimes(1);
  });

  it("serves HEAD from manifest metadata with zero R2 GetObject/HeadObject calls", async () => {
    const { HEAD } = await import("@/app/api/media/[id]/route");
    const res = await HEAD(new Request(`http://localhost/api/media/${pdfId}`, { method: "HEAD" }), {
      params: Promise.resolve({ id: pdfId }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("application/pdf");
    expect(res.headers.get("Content-Length")).toBe(String(pdfBytes.length));
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=86400, s-maxage=604800");
    expect(res.headers.get("ETag")).toBe(`"${pdfId}"`);
    expect(res.headers.get("Accept-Ranges")).toBe("bytes");
    expect(getObject).not.toHaveBeenCalled();
    expect(headObject).not.toHaveBeenCalled();

    const res304 = await HEAD(
      new Request(`http://localhost/api/media/${pdfId}`, {
        method: "HEAD",
        headers: { "If-None-Match": `"${pdfId}"` },
      }),
      { params: Promise.resolve({ id: pdfId }) },
    );
    expect(res304.status).toBe(304);
    expect(getObject).not.toHaveBeenCalled();
    expect(headObject).not.toHaveBeenCalled();
  });

  it("handles valid PDF ranges and normalizes open-ended, suffix, and over-end ranges", async () => {
    const { GET } = await import("@/app/api/media/[id]/route");
    const cases: Array<[string, string]> = [
      ["bytes=0-3", "bytes=0-3"],
      ["bytes=4-", "bytes=4-9"],
      ["bytes=-2", "bytes=8-9"],
      ["bytes=5-99", "bytes=5-9"],
    ];
    for (const [input, normalized] of cases) {
      const res = await GET(
        new Request(`http://localhost/api/media/${pdfId}`, { headers: { Range: input } }),
        { params: Promise.resolve({ id: pdfId }) },
      );
      expect(res.status).toBe(206);
      expect(getObject).toHaveBeenLastCalledWith(pdfKey, normalized);
      expect(res.headers.get("Content-Range")).toContain(`/${pdfBytes.length}`);
    }
  });

  it("rejects invalid, multi, zero-suffix, inverted, and unsatisfiable PDF ranges with 416 before R2", async () => {
    const { GET } = await import("@/app/api/media/[id]/route");
    const badRanges = [
      "items=0-3",
      "bytes=0-1, 2-3",
      "bytes=-",
      "bytes=-0",
      "bytes=5-2",
      "bytes=10-12",
      "bytes=abc-def",
    ];
    for (const range of badRanges) {
      const res = await GET(
        new Request(`http://localhost/api/media/${pdfId}`, { headers: { Range: range } }),
        { params: Promise.resolve({ id: pdfId }) },
      );
      expect(res.status).toBe(416);
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
      expect(res.headers.get("Content-Range")).toBe(`bytes */${pdfBytes.length}`);
    }
    expect(getObject).not.toHaveBeenCalled();
  });

  it("falls back to full 200 on non-matching or weak If-Range for PDFs", async () => {
    const { GET } = await import("@/app/api/media/[id]/route");
    for (const ifRange of ['"stale-etag"', `W/"${pdfId}"`]) {
      const res = await GET(
        new Request(`http://localhost/api/media/${pdfId}`, {
          headers: { Range: "bytes=0-3", "If-Range": ifRange },
        }),
        { params: Promise.resolve({ id: pdfId }) },
      );
      expect(res.status).toBe(200);
      expect(getObject).toHaveBeenLastCalledWith(pdfKey, undefined);
    }

    const exact = await GET(
      new Request(`http://localhost/api/media/${pdfId}`, {
        headers: { Range: "bytes=0-3", "If-Range": `"${pdfId}"` },
      }),
      { params: Promise.resolve({ id: pdfId }) },
    );
    expect(exact.status).toBe(206);
    expect(getObject).toHaveBeenLastCalledWith(pdfKey, "bytes=0-3");
  });

  it("ignores Range on images and sends Accept-Ranges: none", async () => {
    const { GET } = await import("@/app/api/media/[id]/route");
    const res = await GET(
      new Request(`http://localhost/api/media/${imgId}`, { headers: { Range: "bytes=0-1" } }),
      { params: Promise.resolve({ id: imgId }) },
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Accept-Ranges")).toBe("none");
    expect(getObject).toHaveBeenCalledWith(imgKey, undefined);
  });
});

describe("next.config.ts security headers", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("emits narrowed CSP form-action and production-only HSTS without includeSubDomains/preload", async () => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "production");
    const prodConfig = (await import("../next.config")).default;
    const prodHeaderSets = await prodConfig.headers!();
    const prodHeaders = new Map(prodHeaderSets[0]!.headers.map((h) => [h.key, h.value]));

    const csp = prodHeaders.get("Content-Security-Policy")!;
    expect(csp).toContain("form-action 'self' https://accounts.google.com");
    expect(csp).toContain("script-src 'self' 'unsafe-inline';");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'self'");
    expect(prodHeaders.get("Strict-Transport-Security")).toBe("max-age=31536000");
    expect(prodHeaders.get("Strict-Transport-Security")).not.toContain("includeSubDomains");
    expect(prodHeaders.get("Strict-Transport-Security")).not.toContain("preload");
  });

  it("omits HSTS in development", async () => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "development");
    const devConfig = (await import("../next.config")).default;
    const devHeaderSets = await devConfig.headers!();
    const devHeaders = new Map(devHeaderSets[0]!.headers.map((h) => [h.key, h.value]));
    expect(devHeaders.has("Strict-Transport-Security")).toBe(false);
  });
});

describe("/api/contact validation, bounds, and throttling", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("RESEND_API_KEY", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  function postContact(body: string | ReadableStream<Uint8Array>, headers: Record<string, string> = {}) {
    const reqHeaders = new Headers({ "Content-Type": "application/json", ...headers });
    const init: RequestInit & { duplex?: "half" } = {
      method: "POST",
      headers: reqHeaders,
      body,
    };
    if (body instanceof ReadableStream) init.duplex = "half";
    return new Request("http://localhost/api/contact", init);
  }

  it("rejects payloads over 16 KB with 413 via Content-Length and streamed body", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const oversized = JSON.stringify({ message: "a".repeat(17 * 1024) });
    const headerRes = await POST(
      postContact(oversized, {
        "x-vercel-forwarded-for": "198.51.100.1",
        "content-length": String(oversized.length),
      }),
    );
    expect(headerRes.status).toBe(413);

    const streamed = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(17 * 1024).fill(97));
        controller.close();
      },
    });
    const streamRes = await POST(postContact(streamed, { "x-vercel-forwarded-for": "198.51.100.2" }));
    expect(streamRes.status).toBe(413);
  });

  it("rejects JSON null, primitives, arrays, honeypot, and invalid fields with 400", async () => {
    const { POST } = await import("@/app/api/contact/route");
    for (const [idx, payload] of [
      "null",
      "[]",
      '"text"',
      JSON.stringify({ botcheck: "spam" }),
      JSON.stringify({ name: "A", email: "bad", subject: "Hi", message: "Too short" }),
    ].entries()) {
      const res = await POST(postContact(payload, { "x-vercel-forwarded-for": `198.51.100.${10 + idx}` }));
      expect(res.status).toBe(400);
    }
  });

  it("rate limits after 5 requests per IP with 429", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const ip = "203.0.113.50";
    for (let i = 0; i < 5; i++) {
      const res = await POST(postContact("null", { "x-vercel-forwarded-for": ip }));
      expect(res.status).toBe(400);
    }
    const throttled = await POST(postContact("null", { "x-vercel-forwarded-for": ip }));
    expect(throttled.status).toBe(429);
  });
});

describe("/api/dev/r2-metrics environment gating", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("returns 404 for GET and DELETE outside development", async () => {
    for (const env of ["production", "test"]) {
      vi.resetModules();
      vi.stubEnv("NODE_ENV", env);
      const { GET, DELETE } = await import("@/app/api/dev/r2-metrics/route");
      expect((await GET()).status).toBe(404);
      expect((await DELETE()).status).toBe(404);
    }
  });
});
