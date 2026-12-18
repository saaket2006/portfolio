import { beforeEach, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@aws-sdk/client-s3", async importOriginal => ({
  ...await importOriginal<typeof import("@aws-sdk/client-s3")>(),
  S3Client: class { send = send; },
}));

import { HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { checksum, putObject } from "@/lib/cms/storage";

beforeEach(() => {
  vi.stubEnv("R2_ACCOUNT_ID", "0".repeat(32));
  vi.stubEnv("R2_ENDPOINT", "");
  vi.stubEnv("R2_BUCKET_NAME", "test-bucket");
  vi.stubEnv("R2_ACCESS_KEY_ID", "mock");
  vi.stubEnv("R2_SECRET_ACCESS_KEY", "mock");
  vi.stubEnv("CMS_PREFIX", "isolated-test");
  send.mockReset();
});

it("writes immutable keys and state updates with explicit R2 preconditions", async () => {
  send.mockResolvedValue({});
  await putObject("content/state.json", "{}", "application/json");
  await putObject("content/state.json", "{}", "application/json", '"previous"');
  const first = send.mock.calls[0]?.[0] as PutObjectCommand;
  const second = send.mock.calls[1]?.[0] as PutObjectCommand;
  expect(first).toBeInstanceOf(PutObjectCommand);
  expect(first.input).toMatchObject({ Key: "isolated-test/content/state.json", IfNoneMatch: "*" });
  expect(second.input.IfMatch).toBe('"previous"');
  expect(second.input.IfNoneMatch).toBeUndefined();
});

it("recovers a timed-out write only when a HEAD confirms the exact intended checksum", async () => {
  send.mockRejectedValueOnce(new Error("Connection closed")).mockResolvedValueOnce({ Metadata: { sha256: checksum("draft") } });
  await expect(putObject("revisions/test.json", "draft", "application/json")).resolves.toBe(true);
  expect(send.mock.calls[1]?.[0]).toBeInstanceOf(HeadObjectCommand);

  send.mockRejectedValueOnce({ $metadata: { httpStatusCode: 412 } }).mockResolvedValueOnce({ Metadata: { sha256: checksum("different") } });
  await expect(putObject("content/state.json", "draft", "application/json", '"stale"')).resolves.toBe(false);
});
