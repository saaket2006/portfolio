import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdministrator, getAdministratorSession } from "@/auth";

export async function requireAdministrator() {
  const actor = await getAdministrator();
  if (!actor) redirect("/admin/sign-in");
  return actor;
}

export async function requireAdministratorSession() {
  const session = await getAdministratorSession();
  if (!session) {
    const jar = await cookies();
    const hadSession = jar.getAll().some(cookie => /^(?:__Secure-)?authjs\.session-token(?:\.\d+)?$/.test(cookie.name));
    redirect(hadSession ? "/admin/sign-in?session=expired" : "/admin/sign-in");
  }
  return { ...session, serverNow: Date.now() };
}
