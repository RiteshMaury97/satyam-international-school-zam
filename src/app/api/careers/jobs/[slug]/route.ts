import { NextResponse } from "next/server";
import { getPublicJob } from "@/features/careers/services/jobs";
import { careerJobSlugSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";

export const runtime = "nodejs";
export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const parsed = careerJobSlugSchema.safeParse(await context.params);
    if (!parsed.success) return validationErrorResponse(parsed.error, "A valid vacancy slug is required.", 400);
    const { slug } = parsed.data;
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
