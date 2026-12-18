import "server-only";
import sharp from "sharp";
import { createRequire } from "node:module";
import { join } from "node:path";
import { checksum, getJson, headObject, putJson, putObject, storageStatus } from "./storage";
import { CmsInputError } from "./content";
import { archiveKey, catalogKey, mediaFolder, organizedMediaKey, readMediaEntry, uploadKey, type MediaFolder } from "./media-storage";

const requirePackage = createRequire(join(process.cwd(), "package.json"));
export const uploadLimit = 4_000_000;
const imageOptions = { limitInputPixels: 25_000_000, failOn: "error" as const };

export function detectType(bytes: Buffer): "application/pdf" | "image/png" | "image/jpeg" | "image/webp" {
  if (bytes.subarray(0, 5).toString() === "%PDF-") return "application/pdf";
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
  if (bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP") return "image/webp";
  throw new CmsInputError("Choose a PDF, PNG, JPEG, or WebP file.");
}

async function pdfThumbnail(bytes: Buffer) {
  const { createCanvas } = await import("@napi-rs/canvas");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const packageDir = join(requirePackage.resolve("pdfjs-dist/package.json"), "..");
  const task = pdfjs.getDocument({
    data: Uint8Array.from(bytes),
    standardFontDataUrl: join(packageDir, "standard_fonts") + "/",
    cMapUrl: join(packageDir, "cmaps") + "/",
    maxImageSize: 16_000_000,
    disableFontFace: true,
    useSystemFonts: false,
    stopAtErrors: true,
  });

  try {
    const pdf = await task.promise;
    const page = await pdf.getPage(1);
    const unit = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(1, 850 / Math.max(unit.width, unit.height)) });
    const canvas = createCanvas(Math.max(1, Math.ceil(viewport.width)), Math.max(1, Math.ceil(viewport.height)));
    const render = page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport });
    const timer = setTimeout(() => render.cancel(), 12000);
    try {
      await render.promise;
      return canvas.toBuffer("image/png");
    } finally {
      clearTimeout(timer);
    }
  } finally {
    await task.destroy();
  }
}

export async function storeMedia(bytes: Buffer, type: ReturnType<typeof detectType>, folder: MediaFolder = "profile", filename = "asset") {
  const id = checksum(bytes);
  const archive = await getJson(archiveKey(id));
  if ((archive?.data as { retired?: boolean } | undefined)?.retired) throw new CmsInputError("This media file has been retired.");
  let entry = await readMediaEntry(id);
  const alreadyRegistered = !!entry;
  if (!entry) {
    const name = filename.trim().slice(0, 150) || "Asset";
    const candidate = { key: organizedMediaKey(id, folder, name, type), type, size: bytes.length, name };
    entry = await putJson(catalogKey(id), candidate) ? candidate : await readMediaEntry(id);
  }
  if (!entry || entry.type !== type || entry.size !== bytes.length) throw new Error("Media checksum collision.");
  if (alreadyRegistered) {
    const existing = await headObject(entry.key).catch(error => {
      if (storageStatus(error) === 404) return null;
      throw error;
    });
    if (existing) {
      if (existing.Metadata?.sha256 !== id || existing.ContentLength !== bytes.length || existing.ContentType !== type) {
        throw new Error("Stored media does not match its catalog entry.");
      }
      return id;
    }
  }
  if (!await putObject(entry.key, bytes, type)) throw new Error("Media checksum collision.");
  return id;
}

export async function uploadMedia(file: File, category?: unknown) {
  if (!file.size || file.size > uploadLimit) throw new CmsInputError("Upload a file up to 4 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = detectType(bytes);
  if (file.type && file.type !== type) throw new CmsInputError("The file contents do not match its declared type.");
  const id = checksum(bytes);
  const folder = category ? mediaFolder.parse(category) : type === "application/pdf" ? "certificates" : "profile";
  const receipt = uploadKey(id);
  const previous = await getJson(receipt);
  if (previous) return previous.data as { id: string; thumbnail: string; warning?: string };
  let thumbnail: Buffer;
  let warning: string | undefined;
  if (type === "application/pdf") {
    if (!bytes.subarray(-2048).includes("%%EOF")) throw new CmsInputError("The PDF is incomplete.");
    try {
      thumbnail = await pdfThumbnail(bytes);
    } catch {
      warning = "The first page could not be rendered. A PDF placeholder was generated.";
      thumbnail = await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="450"><rect width="100%" height="100%" fill="#eeebfa"/><text x="320" y="235" text-anchor="middle" font-size="48" fill="#463578">PDF</text></svg>')).png().toBuffer();
    }
  } else {
    try {
      thumbnail = await sharp(bytes, imageOptions).rotate().resize(850, 850, { fit: "inside", withoutEnlargement: true }).png().toBuffer();
    } catch {
      throw new CmsInputError("The image is invalid or exceeds the 25 megapixel limit.");
    }
  }
  const thumbnailId = await storeMedia(thumbnail, "image/png", folder, file.name.replace(/\.[^.]+$/, "") + "-thumbnail.png");
  await storeMedia(bytes, type, folder, file.name);
  const result = { id, thumbnail: thumbnailId, warning, name: file.name.slice(0, 150), type, size: file.size };
  await putJson(receipt, result);
  return result;
}
