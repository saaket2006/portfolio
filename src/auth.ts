import "server-only";
import NextAuth, { type DefaultSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import Google from "next-auth/providers/google";
import { cache } from "react";
import { headers } from "next/headers";
import { adminEmail, verifiedGoogleEmail } from "@/lib/cms/access";
import { checkAdminSession, createAdminSession, revokeAdminSession, touchAdminSession } from "@/lib/cms/admin-session";

declare module "next-auth" {
  interface Session extends DefaultSession {
    adminDeadline?: number;
  }
}

function configurationReady() {
  return Boolean(process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim()
    && (process.env.AUTH_SECRET?.trim().length ?? 0) >= 32
    && process.env.ADMIN_EMAIL?.split(",").some(email => adminEmail(email)));
}

const { auth, unstable_update, ...authHandlers } = NextAuth({
  providers: [Google({ authorization: { params: { prompt: "select_account" } } })],
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/admin/sign-in", error: "/admin/sign-in" },
  callbacks: {
    signIn({ account, profile }) {
      return configurationReady() && Boolean(verifiedGoogleEmail(account?.provider, profile?.email_verified, profile?.email));
    },
    async jwt({ token, account, profile }) {
      if (!configurationReady()) return null;
      if (account) {
        const email = verifiedGoogleEmail(account.provider, profile?.email_verified, profile?.email);
        if (!email) return null;
        const session = await createAdminSession(email);
        return { ...token, email, adminSessionId: session.id, adminDeadline: session.deadline };
      }
      const email = adminEmail(token.email);
      if (!email) return null;
      const deadline = await checkAdminSession(token.adminSessionId, email).catch(() => null);
      return deadline ? { ...token, adminDeadline: deadline } : null;
    },
    session({ session, token }) {
      // Keep the server-side record identifier out of the public session response.
      return { ...session, adminDeadline: typeof token.adminDeadline === "number" ? token.adminDeadline : undefined };
    },
  },
  events: {
    async signOut(message) {
      if ("token" in message && typeof message.token?.email === "string") {
        await revokeAdminSession(message.token.adminSessionId, message.token.email);
      }
    },
  },
});

export const { handlers, signIn, signOut } = authHandlers;

const checkedAdministratorSession = cache(async () => {
  if (!configurationReady()) return null;
  const session = await auth();
  const email = adminEmail(session?.user?.email);
  const deadline = session?.adminDeadline;
  return email && deadline ? { email, deadline } : null;
});

export async function getAdministratorSession() {
  const session = await checkedAdministratorSession();
  return session && Date.now() < session.deadline ? session : null;
}

export async function getAdministrator() {
  return (await getAdministratorSession())?.email ?? null;
}

async function sessionToken() {
  if (!configurationReady() || !process.env.AUTH_SECRET) return null;
  const request = await headers();
  const configuredOrigin = process.env.AUTH_URL || process.env.NEXTAUTH_URL;
  const secureCookie = configuredOrigin ? new URL(configuredOrigin).protocol === "https:" : request.get("x-forwarded-proto") === "https";
  return getToken({
    req: { headers: new Headers({ cookie: request.get("cookie") ?? "" }) },
    secureCookie,
    secret: process.env.AUTH_SECRET,
  });
}

export async function recordAdministratorActivity() {
  const token = await sessionToken();
  const email = adminEmail(token?.email);
  if (!token || !email || typeof token.exp !== "number" || token.exp * 1000 <= Date.now()) return null;
  const deadline = await touchAdminSession(token.adminSessionId, email);
  // Refresh the transport cookie only during deliberate activity, before its Auth.js lifetime ends.
  if (deadline && token.exp * 1000 - Date.now() < 60 * 60 * 1000) await unstable_update({});
  return deadline;
}

export async function revokeAdministrator() {
  const token = await sessionToken();
  if (typeof token?.email === "string") await revokeAdminSession(token.adminSessionId, token.email);
}
