import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { auditAdminAction } from "@/lib/admin-audit";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { createImageKitSignedUrl } from "@/lib/imagekit";
import { reviewStatusSchema } from "@/lib/review-schema";

export const runtime = "nodejs";
const collection = "communityReviews";

function isoDate(value: unknown) {
  if (value instanceof Date) return value.toISOString();
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return (value.toDate() as Date).toISOString();
  return "";
}

export async function GET(request: NextRequest) {
  const auth = await authorizeAdminPermission("submissions.enquiries.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const status = request.nextUrl.searchParams.get("status");
  if (status && !["pending", "approved", "rejected"].includes(status))
    return NextResponse.json(
      { error: "Choose a valid review status." },
      { status: 400 },
    );
  try {
    const snapshot = await getFirebaseAdminFirestore()
      .collection(collection)
      .orderBy("createdAt", "desc")
      .limit(200)
      .get();
    const reviews = await Promise.all(
      snapshot.docs
        .filter((doc) => !status || doc.data().status === status)
        .map(async (doc) => {
          const data = doc.data();
          const media = data.media as
            | {
                url?: string;
                fileId?: string;
                type?: string;
                name?: string;
                size?: number;
              }
            | undefined;
          return {
            id: doc.id,
            role: data.role,
            name: data.displayName,
            email: data.contactEmail || "",
            classStream: data.classStream || "",
            rating: data.rating,
            review: data.review,
            status: data.status,
            media: media?.url
              ? { ...media, url: createImageKitSignedUrl(media.url, 600) }
              : null,
            consentGranted: data.consent?.granted === true,
            consentRecordedAt: isoDate(data.consent?.recordedAt),
            createdAt: isoDate(data.createdAt),
          };
        }),
    );
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Admin review queue could not be loaded:", error);
    return NextResponse.json(
      { error: "Reviews could not be loaded." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await authorizeAdminPermission("submissions.enquiries.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide valid review details." },
      { status: 400 },
    );
  }
  const parsed = reviewStatusSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Choose a valid review status.",
      },
      { status: 400 },
    );
  try {
    const db = getFirebaseAdminFirestore();
    const ref = db.collection(collection).doc(parsed.data.id);
    const snapshot = await ref.get();
    if (!snapshot.exists)
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    const now = FieldValue.serverTimestamp();
    await ref.update({
      status: parsed.data.status,
      ...(parsed.data.status === "approved"
        ? { approvedAt: now, approvedBy: auth.admin.uid }
        : { approvedAt: FieldValue.delete(), approvedBy: FieldValue.delete() }),
      updatedAt: now,
      updatedBy: auth.admin.uid,
    });
    await auditAdminAction(
      auth.admin,
      `review.${parsed.data.status}`,
      parsed.data.id,
    );
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Review moderation update failed:", error);
    return NextResponse.json(
      { error: "The review could not be updated." },
      { status: 500 },
    );
  }
}
