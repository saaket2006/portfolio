import type { NextRequest } from "next/server";
import { handlers } from "@/auth";

export const runtime = "nodejs";
type AuthContext = { params: Promise<{ nextauth: string[] }> };

export async function GET(request: NextRequest, { params }: AuthContext) {
  if ((await params).nextauth[0] === "signout") return Response.redirect(new URL("/admin", request.url), 303);
  return handlers.GET(request);
}

export async function POST(request: NextRequest, { params }: AuthContext) {
  // The dashboard sign-out action revokes the durable record before clearing its cookie.
  if ((await params).nextauth[0] === "signout") return new Response(null, { status: 405 });
  return handlers.POST(request);
}
