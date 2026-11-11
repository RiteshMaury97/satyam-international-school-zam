import { NextResponse } from "next/server";
import { listPublishedJobs } from "@/features/careers/services/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    return NextResponse.json(
      { jobs: await listPublishedJobs() },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (error) {
    console.error("Career jobs could not be loaded:", error);
    return NextResponse.json(
      { error: "Career opportunities are temporarily unavailable." },
      { status: 503 },
    );
  }
}
