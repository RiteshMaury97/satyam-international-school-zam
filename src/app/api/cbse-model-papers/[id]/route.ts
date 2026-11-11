import { NextRequest, NextResponse } from "next/server";
import {
  getModelPaper,
  incrementModelPaperCounter,
} from "@/lib/services/cbseModelPapers";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const paper = await getModelPaper((await params).id, true);
  if (!paper)
    return NextResponse.json({ error: "Paper not found." }, { status: 404 });
  return NextResponse.json(
    { item: paper },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    },
  );
}

export async function POST(request: NextRequest, { params }: Context) {
  const paper = await getModelPaper((await params).id, true);
  if (!paper)
    return NextResponse.json({ error: "Paper not found." }, { status: 404 });
  const body = (await request.json().catch(() => ({}))) as { action?: string };
  if (body.action !== "view")
    return NextResponse.json(
      { error: "Invalid counter action." },
      { status: 400 },
    );
  await incrementModelPaperCounter(paper.id, "viewCount");
  return NextResponse.json({ counted: true });
}
