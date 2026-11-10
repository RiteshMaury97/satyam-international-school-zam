import { NextResponse } from "next/server";
import { getPublicJob } from "@/features/careers/services/jobs";

export const runtime = "nodejs";
export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const job = await getPublicJob(slug);
    return job
      ? NextResponse.json({ job })
      : NextResponse.json(
          { error: "This vacancy is unavailable." },
          { status: 404 },
        );
  } catch (error) {
    console.error("Career job could not be loaded:", error);
    return NextResponse.json(
      { error: "This vacancy could not be loaded." },
      { status: 503 },
    );
  }
}
