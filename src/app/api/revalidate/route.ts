import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { authorizeAnyAdminPermission } from "@/lib/admin-rbac";
import { isAboutPageSlug, isInfoPageSlug } from "@/lib/page-content";
import { revalidateRequestSchema } from "@/lib/validation/api-inputs";

export const runtime = "nodejs";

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

  const parsed = revalidateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "A supported content type is required." },
      { status: 400 },
    );
  }

  const { type, slug } = parsed.data;
  if (
    type === "page" &&
    slug &&
    !isAboutPageSlug(slug) &&
    !isInfoPageSlug(slug)
  ) {
    return NextResponse.json(
      { error: "This page slug cannot be revalidated." },
      { status: 400 },
    );
  }
  const permissionByType = {
    page: ["pages.create", "pages.edit", "pages.publish"],
    settings: ["settings.manage"],
    news: ["notices.create", "notices.edit", "notices.publish"],
    calendar: ["calendar.create", "calendar.edit", "calendar.publish"],
    gallery: ["gallery.create", "gallery.edit", "gallery.publish"],
    social: ["socialPosts.create", "socialPosts.edit", "socialPosts.publish"],
    staff: ["staff.manage"],
    disclosure: ["disclosure.manage"],
  } as const;
  const authorization = await authorizeAnyAdminPermission(permissionByType[type]);
  if ("status" in authorization) {
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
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
