import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { authorizeAdminPermission } from "@/lib/admin-rbac";

export const runtime = "nodejs";

const validTypes = [
  "page",
  "settings",
  "news",
  "calendar",
  "gallery",
  "documents",
  "staff",
  "disclosure",
] as const;

export async function POST(request: NextRequest) {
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

  const type = body.type as (typeof validTypes)[number];
  const permissionByType = {
    page: "pages",
    settings: "settings",
    news: "news",
    calendar: "calendar",
    gallery: "gallery",
    documents: "documents",
    staff: "staff",
    disclosure: "disclosure",
  } as const;
  const authorization = await authorizeAdminPermission(permissionByType[type]);
  if ("status" in authorization) {
    return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  }

  if (type === "page" && "slug" in body && typeof body.slug === "string") {
    revalidatePath(`/about/${body.slug}`);
    revalidatePath(`/school-info/${body.slug}`);
    revalidateTag("school-pages");
  } else {
    revalidatePath("/");
    revalidatePath("/news");
    revalidatePath("/notices");
    revalidatePath("/school-info/academic-calendar");
    revalidatePath("/gallery");
    revalidatePath("/sis-memories");
    revalidatePath("/school-info");
    revalidateTag("school-pages");
    if (type === "gallery") revalidateTag("school-gallery");
    if (type === "calendar") {
      revalidateTag("school-calendar");
      revalidatePath("/notices");
      revalidatePath("/school-info/academic-calendar");
    }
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
