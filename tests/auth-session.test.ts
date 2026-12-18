import { Auth } from "@auth/core";
import { encode } from "next-auth/jwt";
import type { NextAuthConfig } from "next-auth";
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const captured = vi.hoisted(() => ({ config: null as NextAuthConfig | null }));
const records = vi.hoisted(() => new Map<string, { etag: string; data: unknown }>());
vi.mock("server-only", () => ({}));
vi.mock("next-auth", () => ({
  default(config: NextAuthConfig) {
    captured.config = config;
    return { handlers: {}, auth: vi.fn(), signIn: vi.fn(), signOut: vi.fn(), unstable_update: vi.fn() };
  },
}));
vi.mock("@/lib/cms/storage", () => ({
  async getJson(key: string) { return structuredClone(records.get(key) ?? null); },
  async putJson(key: string, data: unknown, etag?: string) {
    if (records.get(key)?.etag !== etag) return false;
    records.set(key, { etag: randomUUID(), data: structuredClone(data) });
    return true;
  },
}));

import "@/auth";
import { createAdminSession, revokeAdminSession, touchAdminSession } from "@/lib/cms/admin-session";

const actor = "admin@example.com";
const secret = "test-only-cookie-secret-abcdefghijklmnopqrstuvwxyz";
const epoch = Date.UTC(2026, 0, 1);
const name = "authjs.session-token";

beforeEach(() => {
  vi.stubEnv("ADMIN_EMAIL", actor);
  vi.stubEnv("AUTH_SECRET", secret);
  vi.stubEnv("AUTH_GOOGLE_ID", "synthetic-client");
  vi.stubEnv("AUTH_GOOGLE_SECRET", "synthetic-secret");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(epoch);
  records.clear();
});
afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });

async function sessionRequest(cookie?: string) {
  const request = new Request("http://localhost/api/auth/session", {
    headers: cookie ? { cookie: name + "=" + cookie } : {},
  });
  const response = await Auth(request, { ...captured.config!, secret, trustHost: true, basePath: "/api/auth" });
  expect(response.ok).toBe(true);
  return response.json();
}

it("enforces the durable deadline on real Auth.js signed-cookie refreshes and hides the record ID", async () => {
  const { id } = await createAdminSession(actor);
  const cookie = await encode({ token: { email: actor, adminSessionId: id }, secret, salt: name, maxAge: 3600 });
  expect(await sessionRequest()).toBeNull();
  vi.setSystemTime(epoch + 299_999);
  const current = await sessionRequest(cookie);
  expect(current.user.email).toBe(actor);
  expect(current.adminDeadline).toBe(epoch + 300_000);
  expect(JSON.stringify(current)).not.toContain(id);
  vi.setSystemTime(epoch + 300_000);
  expect(await sessionRequest(cookie)).toBeNull();
});

it("rejects legacy and nonallowlisted cookies, accepts active renewal, and denies a revoked cookie immediately", async () => {
  const { id } = await createAdminSession(actor);
  const legacy = await encode({ token: { email: actor }, secret, salt: name });
  const denied = await encode({ token: { email: "other@example.com", adminSessionId: id }, secret, salt: name });
  expect(await sessionRequest(legacy)).toBeNull();
  expect(await sessionRequest(denied)).toBeNull();

  const current = await encode({ token: { email: actor, adminSessionId: id }, secret, salt: name });
  vi.setSystemTime(epoch + 280_000);
  await touchAdminSession(id, actor);
  vi.setSystemTime(epoch + 400_000);
  expect((await sessionRequest(current)).adminDeadline).toBe(epoch + 580_000);
  await revokeAdminSession(id, actor);
  expect(await sessionRequest(current)).toBeNull();
});
