import { NextResponse } from "next/server";
import { listPublishedJobs } from "@/features/careers/services/jobs";

export const runtime = "nodejs";
export async function GET() {
  try {
    return NextResponse.json(
      { jobs: await listPublishedJobs() },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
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
