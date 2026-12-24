import { NextResponse } from "next/server";
import { getGithubCalendar } from "@/lib/github-calendar";

export async function GET() {
  const calendar = await getGithubCalendar();
  return calendar
    ? NextResponse.json(calendar, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } })
    : NextResponse.json({ error: "GitHub contributions are temporarily unavailable." }, { status: 503 });
}
