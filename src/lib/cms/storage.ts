import "server-only";
import { createHash } from "node:crypto";
import { GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { recordR2Op } from "./r2-metrics";

function keyPurpose(key: string) {
  if (key.startsWith("content/")) return key;
  if (key.startsWith("media/")) return "media";
  if (key.startsWith("backups/media/catalog/")) return "media-catalog";
  if (key.startsWith("backups/media/archive/")) return "media-archive";
  if (key.startsWith("backups/media/uploads/")) return "media-uploads";
  if (key.startsWith("backups/revisions/")) return "revisions";
  if (key.startsWith("backups/")) return "backups";
  return "other";
}

export const checksum = (body: Uint8Array | string) => createHash("sha256").update(body).digest("hex");
export const storageStatus = (error: unknown) => (error as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;

let connection: { client: S3Client; bucket: string; prefix: string } | undefined;
function storage() {
  if (connection) return connection;
  const { R2_ACCOUNT_ID: account, R2_ENDPOINT: endpoint, R2_BUCKET_NAME: bucket,
    R2_ACCESS_KEY_ID: accessKeyId, R2_SECRET_ACCESS_KEY: secretAccessKey } = process.env;
  const prefix = process.env.CMS_PREFIX || "";
  if (!account || !/^[a-f0-9]{32}$/i.test(account) || !bucket || !accessKeyId?.trim() || !secretAccessKey?.trim()
      || !/^[a-z0-9-]{0,64}$/.test(prefix)) throw new Error("CMS storage configuration is incomplete.");
  const expected = `https://${account}.r2.cloudflarestorage.com`;
  const origin = endpoint?.replace(/\/$/, "") || expected;
  if (![expected, expected.replace(".r2.", ".eu.r2."), expected.replace(".r2.", ".fedramp.r2.")].includes(origin)) {
    throw new Error("CMS storage endpoint is invalid.");
  }
  const client = new S3Client({
    endpoint: origin, region: "auto", credentials: { accessKeyId, secretAccessKey },
    requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED",
    maxAttempts: 2,
  });
  return connection = { client, bucket, prefix: prefix ? prefix + "/" : "" };
}

const signal = () => ({ abortSignal: AbortSignal.timeout(20000) });

export async function getObject(key: string, range?: string) {
  recordR2Op("GET", keyPurpose(key));
  const { client, bucket, prefix } = storage();
  return client.send(new GetObjectCommand({ Bucket: bucket, Key: prefix + key, Range: range }), signal());
}

export async function headObject(key: string) {
  recordR2Op("HEAD", keyPurpose(key));
  const { client, bucket, prefix } = storage();
  return client.send(new HeadObjectCommand({ Bucket: bucket, Key: prefix + key }), signal());
}

export async function getJson(key: string) {
  try {
    const response = await getObject(key);
    if (!response.Body || !response.ContentLength || response.ContentLength > 2_000_000) {
      response.Body?.transformToWebStream().cancel().catch(() => {});
      throw new Error("Invalid stored document size.");
    }
    return { data: JSON.parse(await response.Body.transformToString()) as unknown, etag: response.ETag };
  } catch (error) {
    if (storageStatus(error) === 404) return null;
    throw error;
  }
}

export async function putObject(key: string, body: Uint8Array | string, type: string, etag?: string) {
  recordR2Op("PUT", keyPurpose(key));
  const { client, bucket, prefix } = storage();
  const hash = checksum(body);
  try {
    await client.send(new PutObjectCommand({
      Bucket: bucket, Key: prefix + key, Body: body, ContentType: type,
      IfMatch: etag, IfNoneMatch: etag ? undefined : "*", Metadata: { sha256: hash },
    }), signal());
    return true;
  } catch (error) {
    // A lost response can follow a successful write. Verify the exact intended bytes.
    const observed = await headObject(key).catch(() => null);
    if (observed?.Metadata?.sha256 === hash) return true;
    if (storageStatus(error) === 412) return false;
    throw error;
  }
}

export async function putJson(key: string, data: unknown, etag?: string) {
  const body = JSON.stringify(data);
  if (Buffer.byteLength(body) > 2_000_000) throw new Error("The content document exceeds the storage limit.");
  return putObject(key, body, "application/json", etag);
}

export async function listObjects(folder: string, limit = 100, cursor?: string) {
  recordR2Op("LIST", keyPurpose(folder));
  const { client, bucket, prefix } = storage();
  const result = await client.send(new ListObjectsV2Command({
    Bucket: bucket, Prefix: prefix + folder, MaxKeys: limit, ContinuationToken: cursor,
  }), signal());
  return {
    items: (result.Contents ?? []).flatMap(item => item.Key ? [{ key: item.Key.slice((prefix + folder).length), size: item.Size }] : []),
    cursor: result.NextContinuationToken,
  };
}
