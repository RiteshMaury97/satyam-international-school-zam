import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import {
  ModelPaperError,
  uploadModelPaperPdf,
} from "@/lib/services/cbseModelPapers";
import { notifyUploadFailure } from "@/lib/notifications/service";
import { logActivity } from "@/lib/services/activityLog";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const auth = await authorizeAdminPermission("academics.modelPapers.create");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const form = await request.formData();
    const file = form.get("file");
    const sessionId = String(form.get("sessionId") || "");
    const classId = String(form.get("classId") || "");
    const subjectId = String(form.get("subjectId") || "");
    if (!(file instanceof File) || !sessionId || !classId || !subjectId)
      throw new ModelPaperError(
        "Choose the session, class, subject, and PDF first.",
      );
    const asset = await uploadModelPaperPdf(
      file,
      sessionId,
      classId,
      subjectId,
    );
    await logActivity({
      actor: auth.admin,
      category: "upload",
      action: "file.uploaded",
      targetType: "cbseModelPaper",
      targetId: asset.fileId ?? "",
      summary: "CBSE model paper file uploaded",
      request,
    });
    return NextResponse.json(asset, { status: 201 });
  } catch (error) {
    if (!(error instanceof ModelPaperError))
      void notifyUploadFailure("model-paper-upload", auth.admin.uid);
    const status = error instanceof ModelPaperError ? error.status : 503;
    if (!(error instanceof ModelPaperError))
      console.error("CBSE model paper PDF upload failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The PDF could not be uploaded.",
      },
      { status },
    );
  }
}
