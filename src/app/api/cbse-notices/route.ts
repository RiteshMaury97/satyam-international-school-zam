import { NextRequest, NextResponse } from "next/server";
import { getPublicCbseNoticePage } from "@/lib/cbse-notice-data";
import { noticeCursorSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const parsed = noticeCursorSchema.safeParse({
    cursor: request.nextUrl.searchParams.get("cursor") || undefined,
  });
  if (!parsed.success)
    return validationErrorResponse(parsed.error, "Invalid page cursor.", 400);
  const { cursor } = parsed.data;
  try {
    return NextResponse.json(await getPublicCbseNoticePage(cursor, 24), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Published CBSE notices could not be loaded:", error);
    return NextResponse.json(
      { error: "CBSE notices are temporarily unavailable." },
      { status: 503 },
    );
  }
}
