import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getJson, putJson } from "./storage";

export const idleWindow = 300_000;
const writeInterval = 10_000;
const idSchema = z.uuid();
const recordSchema = z.object({
  email: z.email(),
  lastActivity: z.number().int().nonnegative(),
  revoked: z.boolean(),
});
const key = (id: string) => "backups/admin-sessions/" + idSchema.parse(id) + ".json";

async function read(id: unknown, email: string) {
  if (!idSchema.safeParse(id).success || typeof id !== "string") return null;
  const object = await getJson(key(id));
  if (!object?.etag) return null;
  const record = recordSchema.parse(object.data);
  return record.email === email ? { record, etag: object.etag, id } : null;
}

export async function createAdminSession(email: string) {
  const id = randomUUID();
  const lastActivity = Date.now();
  if (!await putJson(key(id), { email, lastActivity, revoked: false })) throw new Error("Could not create the administrator session.");
  return { id, deadline: lastActivity + idleWindow };
}

export async function checkAdminSession(id: unknown, email: string) {
  const state = await read(id, email);
  if (!state || state.record.revoked || Date.now() >= state.record.lastActivity + idleWindow) return null;
  return state.record.lastActivity + idleWindow;
}

export async function touchAdminSession(id: unknown, email: string) {
  const activity = Date.now();
  for (let attempt = 0; attempt < 5; attempt++) {
    const state = await read(id, email);
    if (!state || state.record.revoked) return null;
    const deadline = state.record.lastActivity + idleWindow;
    if (Date.now() >= deadline) return null;
    if (activity - state.record.lastActivity < writeInterval) return deadline;
    if (await putJson(key(state.id), { ...state.record, lastActivity: activity }, state.etag)) {
      return activity + idleWindow;
    }
  }
  throw new Error("Concurrent administrator activity could not be recorded.");
}

export async function revokeAdminSession(id: unknown, email: string) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const state = await read(id, email);
    if (!state || state.record.revoked) return;
    if (await putJson(key(state.id), { ...state.record, revoked: true }, state.etag)) return;
  }
  throw new Error("Could not confirm server-side sign-out. Please retry.");
}
