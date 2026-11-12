import { NextRequest, NextResponse } from "next/server";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { createImageKitSignedUrl } from "@/lib/imagekit";
import { submissionAttachmentQuerySchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import {
  getAdminCollectionName,
  getAdminResource,
} from "@/lib/admin-resource-registry";
import { requireScopedAccess } from "@/lib/workspace/scope";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const parsed = submissionAttachmentQuerySchema.safeParse({
    id: request.nextUrl.searchParams.get("id"),
    collection: request.nextUrl.searchParams.get("collection"),
    kind: request.nextUrl.searchParams.get("kind") ?? undefined,
  });
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "A valid submission attachment is required.",
      400,
    );
  const { id, collection: collectionName, kind } = parsed.data;
  const permission =
    collectionName === "admissionEnquiries"
      ? "submissions.admission.view"
      : "submissions.complaints.view";
  const authorization = await authorizeAdminPermission(permission);
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );

  try {
    const snapshot = await getFirebaseAdminFirestore()
      .collection(getAdminCollectionName(collectionName)!)
      .doc(id)
      .get();
    const data = snapshot.data();
    const scopeUser = await getAdminScopeContext(authorization.admin);
    const definition = getAdminResource(collectionName);
    if (
      !snapshot.exists ||
      !definition ||
      !requireScopedAccess(
        scopeUser,
        definition.permissionBase,
        data ?? {},
        definition.scopeField,
        "B",
      )
    )
      return NextResponse.json(
        { error: "The attachment could not be found." },
        { status: 404 },
      );
    const attachment =
      collectionName === "admissionEnquiries" && typeof kind === "string"
        ? Array.isArray(data?.attachments)
          ? data.attachments.find(
              (item: unknown) =>
                typeof item === "object" &&
                item !== null &&
                "kind" in item &&
                item.kind === kind,
            )
          : undefined
        : data?.attachment;
    if (
      !snapshot.exists ||
      typeof attachment !== "object" ||
      attachment === null ||
      attachment.storageProvider !== "imagekit" ||
      typeof attachment.url !== "string"
    ) {
      return NextResponse.json(
        { error: "The attachment could not be found." },
        { status: 404 },
      );
    }

    const downloadUrl = createImageKitSignedUrl(
      attachment.url,
      300,
      true,
      typeof attachment.originalName === "string"
        ? attachment.originalName
        : undefined,
    );
    return NextResponse.redirect(downloadUrl, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Submission attachment request failed:", error);
    return NextResponse.json(
      { error: "The attachment could not be opened." },
      { status: 500 },
    );
  }
}
