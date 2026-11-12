import { NextRequest, NextResponse } from "next/server";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { createImageKitSignedUrl } from "@/lib/imagekit";
import { careerDocumentRouteParamsSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { requireScopedAccess } from "@/lib/workspace/scope";
import { getAdminCollectionName } from "@/lib/admin-resource-registry";

export const runtime = "nodejs";
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ applicationId: string; documentId: string }> },
) {
  const auth = await authorizeAdminPermission("careers.applications.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = careerDocumentRouteParamsSchema.safeParse(
    await context.params,
  );
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "A valid application document is required.",
      400,
    );
  const { applicationId, documentId } = parsed.data;
  try {
    const doc = await getFirebaseAdminFirestore()
      .collection(getAdminCollectionName("careerApplications")!)
      .doc(applicationId)
      .get();
    const data = doc.data();
    const scopeUser = await getAdminScopeContext(auth.admin);
    if (
      !doc.exists ||
      !requireScopedAccess(
        scopeUser,
        "careers.applications",
        data ?? {},
        "ownerUid",
        "B",
      )
    )
      return NextResponse.json(
        { error: "Document was not found." },
        { status: 404 },
      );
    const files = Array.isArray(data?.documents) ? data.documents : [];
    const file = files.find(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "id" in item &&
        item.id === documentId,
    ) as
      | {
          fileId?: string;
          url?: string;
          name?: string;
          storageProvider?: string;
        }
      | undefined;
    if (
      !doc.exists ||
      !file ||
      file.storageProvider !== "imagekit" ||
      !file.url
    )
      return NextResponse.json(
        { error: "Document was not found." },
        { status: 404 },
      );
    const url = createImageKitSignedUrl(file.url, 180, true, file.name);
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
