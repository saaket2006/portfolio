import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error: "Not Implemented",
      message: "Contact submission is deferred to a future phase.",
    },
    { status: 501 },
  );
}
