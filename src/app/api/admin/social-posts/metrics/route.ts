import { NextRequest, NextResponse } from "next/server";
import { incrementSocialPost } from "@/lib/services/socialPosts";
const buckets = new Map<string, { count: number; start: number }>();
export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const bucket = buckets.get(ip);
  if (bucket && now - bucket.start < 60000 && bucket.count >= 60)
    return NextResponse.json({ error: "Rate limited." }, { status: 429 });
  const next =
    bucket && now - bucket.start < 60000
      ? { ...bucket, count: bucket.count + 1 }
      : { count: 1, start: now };
  buckets.set(ip, next);
  const body = (await request.json().catch(() => null)) as {
    id?: string;
    kind?: string;
  } | null;
  if (!body?.id || !(body.kind === "viewCount" || body.kind === "clickCount"))
    return NextResponse.json({ error: "Invalid metric." }, { status: 400 });
  try {
    await incrementSocialPost(body.id, body.kind);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Metric unavailable." }, { status: 404 });
  }
}
