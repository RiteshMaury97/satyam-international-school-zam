import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { verifyAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";

const validTypes = [
  "page",
  "settings",
  "news",
  "gallery",
  "documents",
  "staff",
  "disclosure",
] as const;

export async function POST(request: NextRequest) {
  const admin = await verifyAdminSession();
  if (!admin)
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide a valid revalidation request." },
      { status: 400 },
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("type" in body) ||
    typeof body.type !== "string" ||
    !validTypes.includes(body.type as (typeof validTypes)[number])
  ) {
    return NextResponse.json(
      { error: "A supported content type is required." },
      { status: 400 },
    );
  }

  const type = body.type;
  if (type === "page" && "slug" in body && typeof body.slug === "string") {
    revalidatePath(`/about/${body.slug}`);
    revalidatePath(`/school-info/${body.slug}`);
    revalidateTag("school-pages");
  } else {
    revalidatePath("/");
    revalidatePath("/news");
    revalidatePath("/gallery");
    revalidatePath("/sis-memories");
    revalidatePath("/school-info");
    revalidateTag("school-pages");
    if (type === "gallery") revalidateTag("school-gallery");
    if (type === "documents") revalidateTag("school-documents");
    if (type === "staff") {
      revalidatePath("/school-info/staff-detail");
      revalidateTag("school-staff");
      revalidatePath("/school-info/mandatory-public-disclosure");
      revalidateTag("school-disclosure");
    }
    if (type === "disclosure") {
      revalidatePath("/mandatory-public-disclosure");
      revalidatePath("/school-info/mandatory-public-disclosure");
      revalidateTag("school-disclosure");
    }
    if (type === "documents") {
      revalidatePath("/mandatory-public-disclosure");
      revalidatePath("/school-info/mandatory-public-disclosure");
      revalidateTag("school-disclosure");
    }
  }

  return NextResponse.json({ revalidated: true, type });
}
