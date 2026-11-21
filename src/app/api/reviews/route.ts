import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  deleteImageKitFile,
  ImageKitUploadError,
  uploadImageKitFile,
} from "@/lib/imagekit";
import { getClientIp } from "@/lib/server/request";
import { publicReviewSchema } from "@/lib/review-schema";

export const runtime = "nodejs";

const reviewCollection = "communityReviews";
const reviewVideoTypes = new Set(["video/mp4", "video/webm"]);
const reviewImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 30 * 1024 * 1024;
const WINDOW_MS = 60 * 60 * 1000;

async function verifyTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("Turnstile server secret is not configured.");
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      cache: "no-store",
    },
  );
  if (!response.ok) return false;
  const result: { success?: boolean } = await response.json();
  return result.success === true;
}

async function withinRateLimit(ip: string) {
  const key = createHash("sha256").update(ip).digest("hex");
  const ref = getFirebaseAdminFirestore()
    .collection("reviewRateLimits")
    .doc(key);
  const now = Date.now();
  return getFirebaseAdminFirestore().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.data();
    const start =
      typeof data?.windowStart === "number" ? data.windowStart : now;
    const count = typeof data?.count === "number" ? data.count : 0;
    if (!snapshot.exists || now - start >= WINDOW_MS) {
      transaction.set(ref, { windowStart: now, count: 1, updatedAt: now });
      return true;
    }
    if (count >= 3) return false;
    transaction.update(ref, { count: count + 1, updatedAt: now });
    return true;
  });
}

function hasValidSignature(type: string, data: Buffer) {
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
  if (type === "video/mp4") return data.subarray(4, 8).toString() === "ftyp";
  if (type === "video/webm")
    return data.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  return false;
}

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

export async function GET() {
  try {
    const collection = getFirebaseAdminFirestore().collection(reviewCollection);
    let snapshot;
    try {
      snapshot = await collection
        .where("status", "==", "approved")
        .orderBy("approvedAt", "desc")
        .limit(60)
        .get();
    } catch (error) {
      // Keep public reviews available while the composite index is deploying.
      const firestoreError = error as { code?: number | string };
      if (firestoreError.code !== 9 && firestoreError.code !== "9") throw error;
      const approved = await collection.where("status", "==", "approved").get();
      const docs = approved.docs
        .sort((left, right) => {
          const leftDate = left.get("approvedAt");
          const rightDate = right.get("approvedAt");
          const leftMillis = leftDate?.toMillis?.() ?? 0;
          const rightMillis = rightDate?.toMillis?.() ?? 0;
          return rightMillis - leftMillis;
        })
        .slice(0, 60);
      snapshot = { docs };
    }
    const { createImageKitSignedUrl } = await import("@/lib/imagekit");
    const reviews = snapshot.docs.map((doc) => {
      const data = doc.data();
      const file = data.media as { url?: string; type?: string } | undefined;
      return {
        id: doc.id,
        name: data.displayName,
        role: data.role,
        classStream: data.classStream || "",
        rating: data.rating,
        review: data.review,
        media: file?.url
          ? { type: file.type, url: createImageKitSignedUrl(file.url, 3600) }
          : null,
        createdAt: isoDate(data.approvedAt),
      };
    });
    return NextResponse.json(
      { reviews },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Public reviews could not be loaded:", error);
    return NextResponse.json(
      { error: "Reviews could not be loaded." },
      { status: 503 },
    );
  }
}

export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Complete the review form and try again." },
      { status: 400 },
    );
  }
  const parsed = publicReviewSchema.safeParse({
    role: form.get("role"),
    name: form.get("name"),
    classStream: form.get("classStream"),
    rating: form.get("rating"),
    review: form.get("review"),
    email: form.get("email"),
    consent: form.get("consent"),
    turnstileToken: form.get("turnstileToken"),
    website: form.get("website"),
  });
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Check the review details." },
      { status: 400 },
    );

  const ip = getClientIp(request);
  try {
    if (!(await verifyTurnstile(parsed.data.turnstileToken, ip)))
      return NextResponse.json(
        { error: "Complete the security check and try again." },
        { status: 400 },
      );
    if (!(await withinRateLimit(ip)))
      return NextResponse.json(
        {
          error:
            "You have reached the review submission limit. Please try again later.",
        },
        { status: 429 },
      );
  } catch (error) {
    console.error("Review security check failed:", error);
    return NextResponse.json(
      { error: "Review submission is temporarily unavailable." },
      { status: 503 },
    );
  }

  const media = form.get("media");
  let uploaded: {
    fileId: string;
    url: string;
    type: string;
    name: string;
    size: number;
  } | null = null;
  if (media instanceof File && media.size > 0) {
    const isVideo = reviewVideoTypes.has(media.type);
    const isImage = reviewImageTypes.has(media.type);
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_PHOTO_BYTES;
    if ((!isVideo && !isImage) || media.size > maxBytes)
      return NextResponse.json(
        {
          error:
            "Choose a JPG, PNG, WEBP photo up to 5 MB or MP4/WEBM video up to 30 MB.",
        },
        { status: 400 },
      );
    const buffer = Buffer.from(await media.arrayBuffer());
    if (!hasValidSignature(media.type, buffer))
      return NextResponse.json(
        { error: "The uploaded file does not match its file type." },
        { status: 400 },
      );
    try {
      const asset = await uploadImageKitFile(
        buffer,
        media.name,
        "sis-school/reviews",
        true,
      );
      uploaded = {
        fileId: asset.fileId,
        url: asset.url,
        type: isVideo ? "video" : "image",
        name: media.name.slice(0, 160),
        size: asset.size,
      };
    } catch (error) {
      console.error("Review media upload failed:", error);
      return NextResponse.json(
        {
          error:
            error instanceof ImageKitUploadError
              ? "The media upload could not be completed."
              : "Media storage is unavailable.",
        },
        { status: 503 },
      );
    }
  }

  try {
    const { turnstileToken, website, consent, ...fields } = parsed.data;
    void turnstileToken;
    void website;
    const saved = await getFirebaseAdminFirestore()
      .collection(reviewCollection)
      .add({
        role: fields.role,
        displayName: fields.name,
        classStream: fields.classStream,
        rating: fields.rating,
        review: fields.review,
        contactEmail: fields.email || "",
        consent: {
          granted: consent === "true",
          purpose: "review-moderation-and-publication",
          policyPath: "/privacy-policy",
          recordedAt: new Date(),
        },
        ...(uploaded ? { media: { ...uploaded, isPrivateFile: true } } : {}),
        status: "pending",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        createdBy: "public",
      });
    return NextResponse.json(
      {
        id: saved.id,
        message:
          "Thank you. Your review has been sent to the school for approval.",
      },
      { status: 201 },
    );
  } catch (error) {
    if (uploaded?.fileId) {
      try {
        await deleteImageKitFile(uploaded.fileId);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up orphaned review media:",
          cleanupError,
        );
      }
    }
    console.error("Review submission failed:", error);
    return NextResponse.json(
      { error: "Your review could not be saved. Please try again later." },
      { status: 503 },
    );
  }
}
