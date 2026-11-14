import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { uploadImageKitFile } from "@/lib/imagekit";
import { auditAdminAction } from "@/lib/admin-audit";

export const runtime = "nodejs";
const MAX_BYTES = 2 * 1024 * 1024;

function validImage(type: string, bytes: Buffer): boolean {
  if (type === "image/jpeg")
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png")
    return bytes
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp")
    return (
      bytes.subarray(0, 4).toString() === "RIFF" &&
      bytes.subarray(8, 12).toString() === "WEBP"
    );
  return false;
}

export async function POST(request: NextRequest) {
  const session = await verifyAdminSession();
  if (!session)
    return NextResponse.json(
      { error: "Your session has expired." },
      { status: 401 },
    );
  const access = await getAdminAccess(session);
  if (!access.superadmin && access.permissions.length === 0)
    return NextResponse.json(
      { error: "Your account is inactive." },
      { status: 403 },
    );
  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return NextResponse.json(
      { error: "Choose an image to upload." },
      { status: 400 },
    );
  }
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_BYTES)
    return NextResponse.json(
      { error: "Choose a non-empty image no larger than 2 MB." },
      { status: 400 },
    );
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!validImage(file.type, bytes))
    return NextResponse.json(
      { error: "Upload a valid JPG, PNG, or WebP image." },
      { status: 400 },
    );
  try {
    const asset = await uploadImageKitFile(
      bytes,
      `profile-${session.uid}.${file.type.split("/")[1]}`,
      `sis-school/profile-photos/${session.uid}`,
      false,
    );
    await getFirebaseAdminAuth().updateUser(session.uid, {
      photoURL: asset.url,
    });
    await getFirebaseAdminFirestore()
      .collection("users")
      .doc(session.uid)
      .set({ photoURL: asset.url, updatedAt: new Date() }, { merge: true });
    await auditAdminAction(session, "profile.photo_uploaded", session.uid, {
      changedFields: "photoURL",
    });
    return NextResponse.json({ url: asset.url });
  } catch (error) {
    console.error(
      "Profile photo upload failed:",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "The profile photo could not be saved." },
      { status: 503 },
    );
  }
}
