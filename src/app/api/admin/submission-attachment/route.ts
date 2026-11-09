import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getCloudinary } from "@/lib/cloudinary";

export const runtime = "nodejs";

const allowedCollections = ["studentComplaints", "admissionEnquiries"] as const;

export async function GET(request: NextRequest) {
  const authorization = await authorizeAdminPermission("submissions");
  if ("status" in authorization) {
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const collection = url.searchParams.get("collection");
  const kind = url.searchParams.get("kind");
  const collectionName = allowedCollections.find((candidate) => candidate === collection);
  if (!id || !collectionName) {
    return NextResponse.json(
      { error: "A valid submission attachment is required." },
      { status: 400 },
    );
  }

  try {
    const snapshot = await getFirebaseAdminFirestore()
      .collection(collectionName)
      .doc(id)
      .get();
    const data = snapshot.data();
    const attachment = collectionName === "admissionEnquiries" && typeof kind === "string"
      ? (Array.isArray(data?.attachments) ? data.attachments.find((item: unknown) => typeof item === "object" && item !== null && "kind" in item && item.kind === kind) : undefined)
      : data?.attachment;
    if (
      !snapshot.exists ||
      typeof attachment !== "object" ||
      attachment === null ||
      typeof attachment.publicId !== "string" ||
      typeof attachment.format !== "string"
    ) {
      return NextResponse.json(
        { error: "The attachment could not be found." },
        { status: 404 },
      );
    }

    const expiresAt = Math.floor(Date.now() / 1000) + 300;
    const resourceType = attachment.resourceType === "image" ? "image" : "raw";
    const downloadUrl = getCloudinary().utils.private_download_url(
      attachment.publicId,
      attachment.format,
      {
        resource_type: resourceType,
        type: "authenticated",
        expires_at: expiresAt,
        attachment: true,
      },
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
