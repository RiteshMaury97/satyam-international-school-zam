import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { uploadImageKitFile } from "@/lib/imagekit";

export const runtime = "nodejs";

const allowedFolders = new Set([
  "sis-school/images",
  "sis-school/staff",
  "sis-school/notices",
  "sis-school/teachers",
]);

function hasValidFileSignature(type: string, data: Buffer) {
  if (type === "application/pdf")
    return data.subarray(0, 5).toString() === "%PDF-";
  if (type === "image/jpeg")
    return data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (type === "image/png")
    return data
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp")
    return (
      data.subarray(0, 4).toString() === "RIFF" &&
      data.subarray(8, 12).toString() === "WEBP"
    );
  return false;
}

export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Choose a file to upload." },
      { status: 400 },
    );
  }
  const folder = form.get("folder");
  const file = form.get("file");
  if (typeof folder !== "string" || !allowedFolders.has(folder))
    return NextResponse.json(
      { error: "Choose a supported upload folder." },
      { status: 400 },
    );
  if (!(file instanceof File) || file.size <= 0 || file.size > 50 * 1024 * 1024)
    return NextResponse.json(
      { error: "Choose a non-empty file no larger than 50 MB." },
      { status: 400 },
    );
  if (file.name.length > 180 || /[\\/\u0000-\u001f\u007f]/.test(file.name))
    return NextResponse.json(
      { error: "The file name is not supported." },
      { status: 400 },
    );

  const permission = folder === "sis-school/notices"
    ? "calendar"
    : folder === "sis-school/teachers"
      ? "academics"
      : "uploads";
  const authorization = await authorizeAdminPermission(permission);
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidFileSignature(file.type, buffer))
    return NextResponse.json(
      { error: "The selected file content does not match its file type." },
      { status: 400 },
    );

  try {
    const asset = await uploadImageKitFile(
      buffer,
      file.name,
      folder,
      false,
    );
    return NextResponse.json({
      secure_url: asset.url,
      public_id: asset.filePath,
      file_id: asset.fileId,
      format: asset.format,
      resource_type: asset.fileType === "image" ? "image" : "raw",
      bytes: asset.size,
      original_filename: file.name,
    });
  } catch (error) {
    console.error("ImageKit admin upload failed:", error);
    return NextResponse.json(
      { error: "The file could not be stored." },
      { status: 503 },
    );
  }
}
