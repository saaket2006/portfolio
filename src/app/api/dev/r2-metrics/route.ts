import { getR2Metrics, resetR2Metrics } from "@/lib/cms/r2-metrics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }
  return Response.json(getR2Metrics(), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function DELETE() {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }
  resetR2Metrics();
  return Response.json({ reset: true }, {
    headers: { "Cache-Control": "no-store" },
  });
}
