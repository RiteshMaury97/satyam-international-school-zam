import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAboutPageSlug, isInfoPageSlug } from "@/lib/page-content";
import { safeEqual } from "@/lib/api-security";
import { revalidatePageRequestSchema } from "@/lib/validation/api-inputs";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  const authorization = request.headers.get("authorization");

  const bearer = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";
  if (!secret || !safeEqual(bearer, secret)) {
    return NextResponse.json(
      { error: "Unauthorized revalidation request." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide a valid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = revalidatePageRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a page slug." },
      { status: 400 },
    );
  }

  if (!isAboutPageSlug(parsed.data.slug) && !isInfoPageSlug(parsed.data.slug)) {
    return NextResponse.json(
      { error: "This page slug cannot be revalidated." },
      { status: 400 },
    );
  }

  const path = isAboutPageSlug(parsed.data.slug)
    ? `/about/${parsed.data.slug}`
    : `/school-info/${parsed.data.slug}`;
  revalidateTag("school-pages");
  revalidatePath(path);

  return NextResponse.json({ revalidated: true, path });
}
