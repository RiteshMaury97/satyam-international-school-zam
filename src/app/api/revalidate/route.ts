import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { authorizeAnyAdminPermission } from "@/lib/admin-rbac";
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

  const { type } = parsed.data;
  const permissionByType = {
    news: ["notices.create", "notices.edit", "notices.publish"],
    calendar: ["calendar.create", "calendar.edit", "calendar.publish"],
    gallery: ["gallery.create", "gallery.edit", "gallery.publish"],
    social: ["socialPosts.create", "socialPosts.edit", "socialPosts.publish"],
    staff: ["staff.manage"],
  } as const;
  const authorization = await authorizeAnyAdminPermission(
    permissionByType[type],
  );
  if ("status" in authorization) {
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  }

  revalidatePath("/");
  revalidatePath("/news");
  revalidatePath("/notices");
  revalidatePath("/school-info/academic-calendar");
  revalidatePath("/gallery");
  revalidatePath("/sis-memories");
  revalidatePath("/school-info");
  if (type === "gallery") revalidateTag("school-gallery");
  if (type === "news") revalidateTag("school-calendar");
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

  return NextResponse.json({ revalidated: true, type });
}
