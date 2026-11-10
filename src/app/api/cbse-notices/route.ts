import { NextRequest, NextResponse } from "next/server";
import { getPublicCbseNoticePage } from "@/lib/cbse-notice-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const cursor = request.nextUrl.searchParams.get("cursor") ?? undefined;
  if (cursor && !/^[a-f0-9]{64}$/.test(cursor))
    return NextResponse.json(
      { error: "Invalid page cursor." },
      { status: 400 },
    );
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
