import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { adminEmail, verifiedGoogleEmail } from "@/lib/cms/access";
import { mapMedia, portfolioSchema } from "@/lib/cms/schema";
import { seedPortfolio as referencePortfolio } from "@/lib/cms/seed";

const memory = vi.hoisted(() => new Map<string, { data: unknown; etag: string; type?: string }>());
const getAdministrator = vi.hoisted(() => vi.fn());
const updateTag = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn, updateTag, revalidatePath: vi.fn() }));
vi.mock("@/auth", () => ({ getAdministrator }));
vi.mock("next/navigation", () => ({ redirect: () => { throw new Error("Redirect to sign-in"); } }));
vi.mock("@/lib/cms/storage", () => {
  function put(key: string, data: unknown, etag?: string, type?: string) {
    const current = memory.get(key);
    if (current?.etag !== etag) {
      return JSON.stringify(current?.data) === JSON.stringify(data);
    }
    memory.set(key, { data, etag: randomUUID(), type });
    return true;
  }
  return {
    checksum: (body: string | Uint8Array) => createHash("sha256").update(body).digest("hex"),
    getJson: async (key: string) => memory.get(key) ?? null,
    putJson: async (key: string, data: unknown, etag?: string) => put(key, structuredClone(data), etag),
    putObject: async (key: string, bytes: Uint8Array, type: string) => put(key, bytes, undefined, type),
    headObject: async (key: string) => {
      const value = memory.get(key);
      if (!value) throw { status: 404 };
      return { ContentLength: (value.data as Uint8Array).length, ContentType: value.type, Metadata: { sha256: key.match(/([a-f0-9]{64})\.[^.]+$/)?.[1] } };
    },
    getObject: async (key: string) => {
      const value = memory.get(key);
      if (!value) throw { status: 404 };
      const bytes = value.data as Uint8Array;
      return {
        Body: {
          transformToWebStream: () => new Blob([Buffer.from(bytes)]).stream(),
          async *[Symbol.asyncIterator]() { yield bytes; },
        },
        ContentType: value.type, ContentLength: bytes.length, Metadata: { sha256: key.match(/([a-f0-9]{64})\.[^.]+$/)?.[1] },
      };
    },
    storageStatus: (error: { status?: number }) => error?.status,
  };
});

import { publishRevision, readPublished, readState, revisionKey, revisionSchema, saveRevision } from "@/lib/cms/content";
import { createBackup, verifyBackup } from "@/lib/cms/recovery";
import { readMediaEntry, retiredMediaKey } from "@/lib/cms/media-storage";
import { detectType, storeMedia, uploadMedia } from "@/lib/cms/uploads";
import { GET } from "@/app/api/media/[id]/route";
import sitemap from "@/app/sitemap";
import { homeMetadata, projectMetadata } from "@/lib/seo";
import { publishDraft, readSectionHead, runMaintenance, saveSection } from "@/app/admin/actions";

const fixtureAssets = new Map<string, { bytes: Buffer; type: "application/pdf" | "image/png"; folder: "certificates" | "profile" }>();
function seedPortfolio() {
  const original = referencePortfolio();
  const certificates = new Set(original.certificates.items.flatMap(item => [item.thumbnailUrl, item.documentUrl]));
  return mapMedia(original, (path, kind) => {
    const bytes = Buffer.from("test fixture " + path);
    const id = createHash("sha256").update(bytes).digest("hex");
    fixtureAssets.set(id, { bytes, type: kind === "pdf" ? "application/pdf" : "image/png", folder: certificates.has(path) ? "certificates" : "profile" });
    return "/api/media/" + id;
  });
}
seedPortfolio();

function fixtureImage() {
  return sharp({ create: { width: 8, height: 8, channels: 3, background: "#456789" } }).jpeg().toBuffer();
}

function fixturePdf() {
  const stream = "0 0 16 16 re f\n";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 16 16] /Resources <<>> /Contents 4 0 R >>",
    "<< /Length " + stream.length + " >>\nstream\n" + stream + "endstream",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += (index + 1) + " 0 obj\n" + object + "\nendobj\n";
    return offset;
  });
  const xref = pdf.length;
  pdf += "xref\n0 5\n0000000000 65535 f \n";
  for (const offset of offsets) pdf += String(offset).padStart(10, "0") + " 00000 n \n";
  return Buffer.from(pdf + "trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
}

const actor = "admin@example.com";
beforeEach(async () => {
  vi.unstubAllEnvs();
  vi.stubEnv("ADMIN_EMAIL", " Admin@example.com , owner@example.com ");
  vi.stubEnv("CMS_ENABLED", "true");
  memory.clear();
  getAdministrator.mockReset();
  updateTag.mockReset();
  await Promise.all([...fixtureAssets.values()].map(asset => storeMedia(asset.bytes, asset.type, asset.folder)));
});

describe("identity and content", () => {
  it("accepts exact normalized verified Google email addresses only", () => {
    expect(adminEmail(" ADMIN@example.com ")).toBe(actor);
    expect(adminEmail("fakeadmin@example.com")).toBeNull();
    expect(verifiedGoogleEmail("google", false, actor)).toBeNull();
    expect(verifiedGoogleEmail("github", true, actor)).toBeNull();
    expect(verifiedGoogleEmail("google", true, actor)).toBe(actor);
  });

  it("validates the complete working-tree seed and rejects duplicate IDs and unsafe references", () => {
    const seed = seedPortfolio();
    expect(seed.projects.length).toBeGreaterThan(1);
    const project = seed.projects[0]!;
    expect(portfolioSchema.safeParse({ ...seed, projects: [project, project] }).success).toBe(false);
    expect(portfolioSchema.safeParse({ ...seed, projects: [{ ...project, repositoryUrl: "javascript:alert(1)" }] }).success).toBe(false);
    expect(portfolioSchema.safeParse(mapMedia(seed, () => "/images/me/../secret.png")).success).toBe(false);
    expect(portfolioSchema.safeParse({ ...seed, certificates: { ...seed.certificates, categories: [] } }).success).toBe(false);
  });

  it("rejects an unauthorized direct mutation before writing anything", async () => {
    await expect(saveSection("projects", [], null, randomUUID())).rejects.toThrow("Redirect to sign-in");
    expect((await readState())).toBeNull();
  });
});

describe("publish and recovery", () => {
  it("isolates draft changes, persists ordering, and invalidates after publication", async () => {
    const edited = seedPortfolio();
    edited.projects.reverse();
    edited.profile.name = "Draft name";
    const baseline = randomUUID();
    const id = randomUUID();
    getAdministrator.mockResolvedValue(actor);
    await saveRevision(seedPortfolio(), actor, null, baseline);
    await publishRevision(baseline, actor, randomUUID(), null);
    await saveRevision(edited, actor, baseline, id);
    expect((await readPublished()).profile.name).not.toBe("Draft name");
    expect((await publishDraft(id, baseline, randomUUID())).message).toBe("Draft published.");
    expect(updateTag).toHaveBeenCalledWith("portfolio-published");
    expect((await readPublished()).projects.map(item => item.slug)).toEqual(edited.projects.map(item => item.slug));
    expect((await readPublished()).profile.name).toBe("Draft name");
  });

  it("reads sitemap entries and metadata from the published revision through a draft, publish, and rollback", async () => {
    getAdministrator.mockResolvedValue(actor);
    const original = seedPortfolio();
    const originalId = await saveRevision(original, actor, null, randomUUID());
    await publishDraft(originalId, null, randomUUID());
    const baseline = await sitemap();
    expect(baseline).toHaveLength(6 + original.projects.length);
    expect(baseline.every(entry => /^https:\/\/saaketbaldawa\.com(?:$|\/(?!admin|api))/.test(entry.url) && !entry.lastModified)).toBe(true);

    const edit = structuredClone(original);
    const [editedProject] = edit.projects;
    if (!editedProject) throw new Error("Expected a project fixture.");
    const oldSlug = editedProject.slug;
    editedProject.slug = "revised-project";
    editedProject.shortDescription = "Published project summary";
    edit.settings.description = "A revised portfolio description";
    const editId = await saveRevision(edit, actor, originalId, randomUUID());
    expect(await sitemap()).toEqual(baseline);
    expect(homeMetadata(await readPublished()).description).toBe(homeMetadata(original).description);

    await publishDraft(editId, originalId, randomUUID());
    const published = await readPublished();
    const [publishedProject] = published.projects;
    if (!publishedProject) throw new Error("Expected a published project.");
    expect(projectMetadata(publishedProject, published.profile.name).description).toBe("Published project summary");
    expect(homeMetadata(published).description).toBe("A revised portfolio description");
    const updated = await sitemap();
    expect(updated).toContainEqual({ url: "https://saaketbaldawa.com/projects/revised-project" });
    expect(updated).not.toContainEqual({ url: `https://saaketbaldawa.com/projects/${oldSlug}` });

    const restored = randomUUID();
    expect((await runMaintenance("restore", originalId, editId, restored)).message).toContain("new draft");
    expect(await sitemap()).toEqual(updated);
    expect((await publishDraft(restored, editId, randomUUID())).message).toBe("Draft published.");
    expect(await sitemap()).toEqual(baseline);
    expect(homeMetadata(await readPublished()).description).toBe(homeMetadata(original).description);
  });

  it("requires an R2 publication even when a legacy fallback flag is present", async () => {
    vi.stubEnv("CMS_ENABLED", "false");
    await expect(readPublished()).rejects.toThrow("No published portfolio");
    await expect(sitemap()).rejects.toThrow("No published portfolio");
  });

  it("rejects lost updates when two editors race and supports retrying the winner", async () => {
    const seed = seedPortfolio();
    const first = randomUUID();
    const second = randomUUID();
    const edits = await Promise.allSettled([saveRevision(seed, actor, null, first), saveRevision(seed, actor, null, second)]);
    expect(edits.filter(result => result.status === "fulfilled")).toHaveLength(1);
    const winner = (await readState())!.state.draft;
    expect(await saveRevision(seed, actor, null, winner)).toBe(winner);
    await expect(saveRevision(seed, actor, null, randomUUID())).rejects.toThrow("draft changed");
  });

  it("rejects publication when media disappears after saving", async () => {
    const file = await fixtureImage();
    const uploaded = await uploadMedia(new File([file], "portrait.jpg", { type: "image/jpeg" }));
    const data = seedPortfolio();
    data.profile.me!.portrait.src = "/api/media/" + uploaded.id;
    const id = randomUUID();
    await saveRevision(data, actor, null, id);
    memory.delete((await readMediaEntry(uploaded.id))!.key);
    await expect(publishRevision(id, actor, randomUUID(), null)).rejects.toThrow("missing");
    expect((await readState())!.state.published).toBeNull();
  });

  it("verifies backup checksums and recovers as a new draft", async () => {
    const migrated = seedPortfolio();
    const id = randomUUID();
    await saveRevision(migrated, actor, null, id);
    await publishRevision(id, actor, randomUUID(), null);
    const backup = await createBackup(id);
    expect(Object.keys(backup.media).length).toBeGreaterThan(50);
    expect(Object.values(backup.media).some(entry => entry.key.startsWith("media/certificates/"))).toBe(true);
    expect(Object.values(backup.media).every(entry => /^media\/(projects|certificates|fun|profile)\//.test(entry.key))).toBe(true);
    expect(memory.has("content/draft.json")).toBe(true);
    expect(memory.has("content/published.json")).toBe(true);
    memory.delete(revisionKey(id));
    const recovered = await verifyBackup(id);
    const newId = randomUUID();
    await saveRevision(revisionSchema.parse(recovered.revision).content, actor, id, newId);
    expect((await readState())!.state).toMatchObject({ draft: newId, published: id });
    const mediaId = Object.keys(backup.media)[0]!;
    const stored = memory.get(backup.media[mediaId]!.key)!;
    const bytes = stored.data as Uint8Array;
    bytes[0] = (bytes[0] ?? 0) ^ 1;
    await expect(verifyBackup(id)).rejects.toThrow("checksum");
  });
});

describe("media", () => {
  it("rejects invalid signatures and generates PDF and image thumbnails", async () => {
    expect(() => detectType(Buffer.from("not a file"))).toThrow();
    const pdf = new File([fixturePdf()], "certificate.pdf", { type: "application/pdf" });
    const result = await uploadMedia(pdf);
    expect(result.warning).toBeUndefined();
    expect(result.thumbnail).not.toBe(result.id);
    expect((await uploadMedia(pdf)).thumbnail).toBe(result.thumbnail);
    await expect(uploadMedia(new File([Buffer.from("fake")], "fake.png", { type: "image/png" }))).rejects.toThrow();
  }, 30000);

  it("authorizes only current published references, including conditional requests", async () => {
    const file = await fixtureImage();
    const { id } = await uploadMedia(new File([file], "portrait.jpg", { type: "image/jpeg" }));
    const params = Promise.resolve({ id });
    const request = (query = "", tag?: string) => new Request("https://example.com/api/media/" + id + query, {
      headers: tag ? { "If-None-Match": tag } : {},
    });
    expect((await GET(request(), { params })).status).toBe(404);
    expect((await GET(request("?draft=1"), { params })).status).toBe(404);
    getAdministrator.mockResolvedValue(actor);
    expect((await GET(request("?draft=1"), { params })).headers.get("Cache-Control")).toBe("private, no-store");
    const seed = seedPortfolio();
    seed.profile.me!.portrait.src = "/api/media/" + id;
    const first = randomUUID();
    await saveRevision(seed, actor, null, first);
    await publishRevision(first, actor, randomUUID(), null);
    const response = await GET(request(), { params });
    expect(response.status).toBe(200);
    expect(Buffer.from(await response.arrayBuffer())).toEqual(file);
    const tag = response.headers.get("etag")!;
    expect((await GET(request("", tag), { params })).status).toBe(304);
    const second = randomUUID();
    await saveRevision(seedPortfolio(), actor, first, second);
    await publishRevision(second, actor, randomUUID(), first);
    expect((await GET(request("", tag), { params })).status).toBe(404);
    expect((await GET(request(), { params: Promise.resolve({ id: "../backups" }) })).status).toBe(404);
  });
});

describe("visual CMS workflow", () => {
  it("restores an R2 backup when the local draft and original revision are missing", async () => {
    getAdministrator.mockResolvedValue(actor);
    const content = seedPortfolio();
    const saved = randomUUID();
    await saveRevision(content, actor, null, saved);
    await publishRevision(saved, actor, randomUUID(), null);
    await createBackup(saved);
    memory.delete("content/draft.json");
    memory.delete(revisionKey(saved));
    expect((await readSectionHead("projects")).error).toContain("No R2 draft");
    const restored = randomUUID();
    expect((await runMaintenance("recover", saved, null, restored)).message).toContain("new draft");
    expect((await readState())?.state).toMatchObject({ draft: restored, published: saved });
    expect((await readPublished()).projects).toEqual(content.projects);
  });

  it("keeps the existing revision for an identical save and restores a selected revision to a new draft", async () => {
    getAdministrator.mockResolvedValue(actor);
    const seed = seedPortfolio();
    const base = randomUUID();
    await saveRevision(seed, actor, null, base);
    expect((await saveSection("projects", seed.projects, base, randomUUID())).id).toBe(base);
    const edit = await saveSection("projects", [...seed.projects].reverse(), base, randomUUID());
    expect(edit.id).not.toBe(base);
    expect((await readSectionHead("projects")).id).toBe(edit.id);
    expect((await saveSection("projects", seed.projects, base, randomUUID())).error).toContain("draft changed");
    expect((await runMaintenance("restore", base, edit.id!, randomUUID())).message).toContain("new draft");
    expect((await readSectionHead("projects")).value).toEqual(seed.projects);
    expect((await readState())?.state.published).toBeNull();
  });
});

it("denies protected publish, recovery, and private media access for an expired session", async () => {
  const { createAdminSession, checkAdminSession, idleWindow } = await import("@/lib/cms/admin-session");
  const clock = vi.spyOn(Date, "now").mockReturnValue(100_000);
  try {
    const { id } = await createAdminSession(actor);
    getAdministrator.mockImplementation(async () => await checkAdminSession(id, actor) ? actor : null);
    const draft = randomUUID();
    await saveRevision(seedPortfolio(), actor, null, draft);
    clock.mockReturnValue(100_000 + idleWindow);
    await expect(publishDraft(draft, null, randomUUID())).rejects.toThrow("Redirect to sign-in");
    await expect(runMaintenance("restore", draft, draft, randomUUID())).rejects.toThrow("Redirect to sign-in");
    const media = "a".repeat(64);
    const response = await GET(new Request("https://example.com/api/media/" + media + "?draft=1"), { params: Promise.resolve({ id: media }) });
    expect(response.status).toBe(404);
    expect((await readState())?.state.published).toBeNull();
  } finally { clock.mockRestore(); }
});

it("verifies a legacy backup with retired media without restoring removed Fun collections", async () => {
  const id = randomUUID();
  const content = seedPortfolio();
  await saveRevision(content, actor, null, id);
  const backup = await createBackup(id);
  const file = await fixtureImage();
  const asset = await uploadMedia(new File([file], "historical.webp", { type: "image/jpeg" }));
  const entry = (await readMediaEntry(asset.id))!;
  const stored = memory.get(entry.key)!;
  memory.set(retiredMediaKey(asset.id), stored);
  memory.delete(entry.key);

  const legacy = {
    ...backup.revision as ReturnType<typeof revisionSchema.parse>,
    content: { ...content, fun: { ...content.fun, athletes: [{ id: "historical", image: "/api/media/" + asset.id }] } },
  };
  const record = memory.get("backups/snapshots/" + id + ".json")!;
  record.data = {
    ...backup, revision: legacy, media: { ...backup.media, [asset.id]: entry },
    sha256: createHash("sha256").update(JSON.stringify(legacy)).digest("hex"),
  };
  const verified = await verifyBackup(id);
  expect(verified.revision).toEqual(legacy);
  expect(revisionSchema.parse(verified.revision).content.fun).toEqual(content.fun);
});
