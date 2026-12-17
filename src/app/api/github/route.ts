import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      error: "Not Implemented",
      message: "GitHub API integration is deferred to a future phase.",
    },
    { status: 501 },
  );
}
