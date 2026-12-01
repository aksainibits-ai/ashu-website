import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Public liveness probe.
 * Deliberately does not expose environment variables, database status,
 * deployment secrets, or internal service diagnostics.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "ashu-website",
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
