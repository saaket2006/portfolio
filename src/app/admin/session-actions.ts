"use server";

import { getAdministratorSession, recordAdministratorActivity, revokeAdministrator, signOut } from "@/auth";

export async function renewAdminActivity() {
  try {
    return { deadline: await recordAdministratorActivity(), now: Date.now() };
  } catch {
    return { unavailable: true as const };
  }
}

export async function adminSessionStatus() {
  const session = await getAdministratorSession();
  return { deadline: session?.deadline ?? null, now: Date.now() };
}

export async function logoutAdmin() {
  try {
    await revokeAdministrator();
  } catch {
    return { error: "Sign-out could not be confirmed. Please retry." };
  }
  await signOut({ redirectTo: "/admin/sign-in" });
}
