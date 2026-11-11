import { NextRequest, NextResponse } from "next/server";
import { createImageKitSignedUrl } from "@/lib/imagekit";
import {
  getModelPaper,
  incrementModelPaperCounter,
} from "@/lib/services/cbseModelPapers";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  const { id } = await params;
  const assetName = request.nextUrl.searchParams.get("asset");
  if (assetName !== "questionPaper" && assetName !== "markingScheme")
    return NextResponse.json(
      { error: "Choose a valid paper file." },
      { status: 400 },
    );
  const paper = await getModelPaper(id, true);
  if (!paper)
    return NextResponse.json({ error: "Paper not found." }, { status: 404 });
  const asset = paper[assetName] as {
    sourceType?: string;
    fileId?: string;
    url?: string;
  } | null;
  if (!asset)
    return NextResponse.json(
      { error: "This paper does not have that file." },
      { status: 404 },
    );
  if (asset.sourceType === "link" && asset.url) {
    if (request.nextUrl.searchParams.get("mode") === "download")
      await incrementModelPaperCounter(id, "downloadCount");
    return NextResponse.redirect(asset.url);
  }
  if (!asset.fileId || !asset.url)
    return NextResponse.json(
      { error: "Paper file is unavailable." },
      { status: 404 },
    );
  try {
    if (request.nextUrl.searchParams.get("mode") === "download")
      await incrementModelPaperCounter(id, "downloadCount");
    const url = createImageKitSignedUrl(asset.url, 300, request.nextUrl.searchParams.get("mode") === "download");
    return NextResponse.redirect(url);
  } catch (error) {
    console.error(
      "CBSE model paper file could not be served:",
      (error as Error).message,
    );
    return NextResponse.json(
      { error: "Paper file could not be opened." },
      { status: 503 },
    );
  }
}
