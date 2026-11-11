import { NextRequest, NextResponse } from "next/server";
import { listModelPapers } from "@/lib/services/cbseModelPapers";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const p = request.nextUrl.searchParams;
    const result = await listModelPapers({
      sessionId: p.get("sessionId") || undefined,
      classId: p.get("classId") || undefined,
      subjectId: p.get("subjectId") || undefined,
      paperType: p.get("paperType") || undefined,
      difficulty: p.get("difficulty") || undefined,
      hasMarkingScheme: p.get("hasMarkingScheme") === "true" || undefined,
      search: p.get("search") || undefined,
      cursor: p.get("cursor") || undefined,
      pageSize: Number(p.get("pageSize") || 20),
      status: "published",
    });
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("Public CBSE model paper list failed:", error);
    return NextResponse.json(
      { error: "Papers could not be loaded." },
      { status: 500 },
    );
  }
}
