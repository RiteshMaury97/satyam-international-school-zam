import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { z } from "zod";
import { isAboutPageSlug, isInfoPageSlug } from "@/lib/page-content";

export const runtime = "nodejs";

const validTypes = [
  "page",
  "settings",
  "news",
  "calendar",
  "gallery",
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

  const parsed = z.object({
    type: z.enum(validTypes),
    slug: z.string().trim().min(1).max(120).optional(),
  }).strict().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "A supported content type is required." },
      { status: 400 },
    );
  }

  const { type, slug } = parsed.data;
  if (type === "page" && slug && !isAboutPageSlug(slug) && !isInfoPageSlug(slug)) {
    return NextResponse.json({ error: "This page slug cannot be revalidated." }, { status: 400 });
  }
  const permissionByType = {
    page: "pages",
    settings: "settings",
    news: "news",
    calendar: "calendar",
    gallery: "gallery",
    staff: "staff",
    disclosure: "disclosure",
  } as const;
  const authorization = await authorizeAdminPermission(permissionByType[type]);
  if ("status" in authorization) {
    return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  }

  if (type === "page" && slug) {
    revalidatePath(`/about/${slug}`);
    revalidatePath(`/school-info/${slug}`);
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
  }

  return NextResponse.json({ revalidated: true, type });
}
