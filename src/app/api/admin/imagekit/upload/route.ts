import { NextRequest, NextResponse } from "next/server";
import { authorizeAnyAdminPermission } from "@/lib/admin-rbac";
import { uploadImageKitFile } from "@/lib/imagekit";
import { notifyUploadFailure } from "@/lib/notifications/service";
import { logActivity } from "@/lib/services/activityLog";
import {
  CBSE_DOCUMENT_MAX_BYTES,
  validateCbseDocumentSignature,
} from "@/features/cbse-curriculum/validation";

export const runtime = "nodejs";

const allowedFolders = new Set([
  "sis-school/images",
  "sis-school/staff",
  "sis-school/notices",
  "sis-school/teachers",
  "sis-school/cbse-curriculum",
]);
const CBSE_FOLDER = "sis-school/cbse-curriculum";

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
  const isCbseDocument = folder === CBSE_FOLDER;
  const maxBytes = isCbseDocument ? CBSE_DOCUMENT_MAX_BYTES : 50 * 1024 * 1024;
  if (!(file instanceof File) || file.size <= 0 || file.size > maxBytes)
    return NextResponse.json(
      {
        error: `Choose a non-empty file no larger than ${isCbseDocument ? "20" : "50"} MB.`,
      },
      { status: 400 },
    );
  if (file.name.length > 180 || /[\\/\u0000-\u001f\u007f]/.test(file.name))
    return NextResponse.json(
      { error: "The file name is not supported." },
      { status: 400 },
    );

  const permissions =
    folder === "sis-school/notices"
      ? (["notices.create", "notices.edit"] as const)
      : folder === "sis-school/staff"
        ? (["staff.manage"] as const)
        : folder === "sis-school/teachers"
          ? ([
              "academics.teachers.create",
              "academics.teachers.edit",
              "academics.teachers.manage",
            ] as const)
          : isCbseDocument
            ? ([
                "academics.cbseCurriculum.create",
                "academics.cbseCurriculum.edit",
                "academics.cbseCurriculum.manage",
                "academics.cbseSyllabus.create",
                "academics.cbseSyllabus.edit",
                "academics.cbseSyllabus.manage",
              ] as const)
            : folder === "sis-school/images"
              ? ([
                  "uploads.manage",
                  "gallery.create",
                  "gallery.edit",
                  "gallery.manage",
                ] as const)
              : (["uploads.manage"] as const);
  const authorization = await authorizeAnyAdminPermission(permissions);
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );

  const buffer = Buffer.from(await file.arrayBuffer());
  const sanitizedFileName = file.name
    .normalize("NFKC")
    .replace(/[\\/\u0000-\u001f\u007f]/g, "_")
    .replace(/[^\p{L}\p{N} ._()-]/gu, "_")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+/, "")
    .slice(0, 150);
  const cbseFileError = isCbseDocument
    ? validateCbseDocumentSignature(sanitizedFileName, file.type, buffer)
    : null;
  if (
    (isCbseDocument && cbseFileError) ||
    (!isCbseDocument && !hasValidFileSignature(file.type, buffer))
  )
    return NextResponse.json(
      {
        error:
          cbseFileError ||
          "The selected file content does not match its file type.",
      },
      { status: 400 },
    );

  try {
    const asset = await uploadImageKitFile(
      buffer,
      sanitizedFileName,
      folder,
      false,
    );
    await logActivity({
      actor: authorization.admin,
      category: "upload",
      action: "file.uploaded",
      targetType: "imagekit",
      targetId: asset.filePath,
      summary: "An administrator uploaded a file",
      request,
      metadata: { bytes: asset.size, folder },
    });
    return NextResponse.json({
      secure_url: asset.url,
      public_id: asset.filePath,
      file_id: asset.fileId,
      format: asset.format,
      resource_type: asset.fileType === "image" ? "image" : "raw",
      bytes: asset.size,
      original_filename: sanitizedFileName,
      mime_type: file.type,
    });
  } catch (error) {
    void notifyUploadFailure("admin-imagekit-upload", authorization.admin.uid);
    console.error("ImageKit admin upload failed:", error);
    return NextResponse.json(
      { error: "The file could not be stored." },
      { status: 503 },
    );
  }
}
