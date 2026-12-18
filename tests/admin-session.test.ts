import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const store = vi.hoisted(() => new Map<string, { data: unknown; etag: string }>());
const beforeWrite = vi.hoisted(() => vi.fn<() => Promise<void>>());
vi.mock("server-only", () => ({}));
vi.mock("@/lib/cms/storage", () => ({
  getJson: async (key: string) => structuredClone(store.get(key) ?? null),
  putJson: async (key: string, data: unknown, etag?: string) => {
    await beforeWrite();
    if (store.get(key)?.etag !== etag) return false;
    store.set(key, { data: structuredClone(data), etag: randomUUID() });
    return true;
  },
}));

import { checkAdminSession, createAdminSession, idleWindow, revokeAdminSession, touchAdminSession } from "@/lib/cms/admin-session";

const actor = "admin@example.com";
const epoch = Date.UTC(2026, 0, 1);
const advance = (milliseconds: number) => vi.setSystemTime(epoch + milliseconds);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  advance(0);
  beforeWrite.mockReset();
  store.clear();
});
afterEach(() => vi.useRealTimers());

it("supports active editing beyond five minutes while throttling rapid activity writes", async () => {
  const { id } = await createAdminSession(actor);
  advance(9000);
  expect(await touchAdminSession(id, actor)).toBe(epoch + idleWindow);
  expect(beforeWrite).toHaveBeenCalledTimes(1);
  for (let time = 15_000; time <= 600_000; time += 15_000) {
    advance(time);
    expect(await touchAdminSession(id, actor)).toBe(epoch + time + idleWindow);
  }
  advance(899_999);
  expect(await checkAdminSession(id, actor)).toBe(epoch + 900_000);
  advance(900_000);
  expect(await touchAdminSession(id, actor)).toBeNull();
});

it("preserves reopening and refreshes inside the window without extending it through passive checks", async () => {
  const { id, deadline } = await createAdminSession(actor);
  for (const time of [1, 100_000, 200_000, 299_999]) {
    advance(time);
    expect(await checkAdminSession(id, actor)).toBe(deadline);
  }
  expect(beforeWrite).toHaveBeenCalledTimes(1);
  advance(300_000);
  expect(await checkAdminSession(id, actor)).toBeNull();
  expect(await touchAdminSession(id, actor)).toBeNull();
});

it("allows concurrent tabs to share state and reads durable state after a module restart", async () => {
  const { id } = await createAdminSession(actor);
  advance(20_000);
  expect(await Promise.all([touchAdminSession(id, actor), touchAdminSession(id, actor)])).toEqual([epoch + 320_000, epoch + 320_000]);
  vi.resetModules();
  const secondInstance = await import("@/lib/cms/admin-session");
  advance(310_000);
  expect(await secondInstance.checkAdminSession(id, actor)).toBe(epoch + 320_000);
  expect(await secondInstance.checkAdminSession(id, "outsider@example.com")).toBeNull();
  expect(await secondInstance.checkAdminSession("not-a-session-id", actor)).toBeNull();
});

it("uses CAS so an in-flight update cannot undo explicit logout", async () => {
  const { id } = await createAdminSession(actor);
  advance(20_000);
  let release!: () => void;
  let entered!: () => void;
  const waiting = new Promise<void>(resolve => { entered = resolve; });
  beforeWrite.mockImplementationOnce(() => new Promise<void>(resolve => { release = resolve; entered(); }));
  const activity = touchAdminSession(id, actor);
  await waiting;
  await revokeAdminSession(id, actor);
  release();
  expect(await activity).toBeNull();
  expect(await checkAdminSession(id, actor)).toBeNull();
});

it("rechecks expiration on a conditional-write conflict before accepting delayed activity", async () => {
  const { id } = await createAdminSession(actor);
  advance(299_000);
  beforeWrite.mockImplementationOnce(async () => {
    const entry = [...store.values()][0]!;
    entry.etag = randomUUID();
    advance(300_001);
  });
  expect(await touchAdminSession(id, actor)).toBeNull();
  expect(await checkAdminSession(id, actor)).toBeNull();
});
