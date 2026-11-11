import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getCloudinary } from "@/lib/cloudinary";
import { z } from "zod";

export const runtime = "nodejs";
const uploadRequestSchema = z.object({
  folder: z.enum(["sis-school/images", "sis-school/notices", "sis-school/staff"]),
}).strict();

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid upload request." },
      { status: 400 },
    );
  }

  const parsed = uploadRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Choose a supported upload folder." }, { status: 400 });
  const { folder } = parsed.data;

  const authorization = await authorizeAdminPermission(
    folder === "sis-school/notices" ? "calendar" : "uploads",
  );
  if ("status" in authorization) {
    return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  }

  try {
    const cloudinary = getCloudinary();
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { timestamp, folder, overwrite: false };
    const signature = cloudinary.utils.api_sign_request(
      params,
      process.env.CLOUDINARY_API_SECRET || "",
    );
    return NextResponse.json({
      cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      timestamp,
      folder,
      signature,
      overwrite: false,
    });
  } catch (error) {
    console.error("Cloudinary signing failed:", error);
    return NextResponse.json(
      { error: "A signed upload could not be created." },
      { status: 500 },
    );
  }
}
