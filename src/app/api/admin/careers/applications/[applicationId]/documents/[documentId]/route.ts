import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getCloudinary } from "@/lib/cloudinary";
import { careerDocumentRouteParamsSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";

export const runtime = "nodejs";
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ applicationId: string; documentId: string }> },
) {
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = careerDocumentRouteParamsSchema.safeParse(await context.params);
  if (!parsed.success) return validationErrorResponse(parsed.error, "A valid application document is required.", 400);
  const { applicationId, documentId } = parsed.data;
  try {
    const doc = await getFirebaseAdminFirestore()
      .collection("careerApplications")
      .doc(applicationId)
      .get();
    const data = doc.data();
    const files = Array.isArray(data?.documents) ? data.documents : [];
    const file = files.find(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "id" in item &&
        item.id === documentId,
    ) as { publicId?: string; format?: string; name?: string } | undefined;
    if (!doc.exists || !file?.publicId || !file.format)
      return NextResponse.json(
        { error: "Document was not found." },
        { status: 404 },
      );
    const url = getCloudinary().utils.private_download_url(
      file.publicId,
      file.format,
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 180,
        attachment: true,
      },
    );
    return NextResponse.redirect(url, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Career document download failed:", error);
    return NextResponse.json(
      { error: "Document could not be downloaded." },
      { status: 500 },
    );
  }
}
