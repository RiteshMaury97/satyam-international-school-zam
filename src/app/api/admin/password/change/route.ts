import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import {
  verifyAdminSession,
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_ID_COOKIE,
} from "@/lib/admin-auth";
import { logActivity } from "@/lib/services/activityLog";
import { isAllowedPassword } from "@/lib/auth/security-core";
export const runtime = "nodejs";
const schema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z
      .string()
      .min(12)
      .max(128)
      .refine(isAllowedPassword, "Choose a less common password."),
  })
  .strict();
export async function POST(request: NextRequest) {
  const session = await verifyAdminSession();
  if (!session)
    return NextResponse.json(
      { error: "Your session has expired." },
      { status: 401 },
    );
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return NextResponse.json(
      {
        error:
          "Enter your current password and a new password of at least 12 characters.",
      },
      { status: 400 },
    );
  try {
    const apiKey = process.env.FIREBASE_WEB_API_KEY;
    if (!apiKey || !session.email)
      throw new Error("Password change is unavailable.");
    const check = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: session.email,
          password: body.data.currentPassword,
          returnSecureToken: false,
        }),
        cache: "no-store",
      },
    );
    if (!check.ok)
      return NextResponse.json(
        { error: "The current password is incorrect." },
        { status: 401 },
      );
    await getFirebaseAdminAuth().updateUser(session.uid, {
      password: body.data.newPassword,
    });
    const db = getFirebaseAdminFirestore();
    const docs = await db
      .collection("adminSessions")
      .where("uid", "==", session.uid)
      .get();
    for (let index = 0; index < docs.docs.length; index += 450) {
      const batch = db.batch();
      docs.docs.slice(index, index + 450).forEach((doc) =>
        batch.update(doc.ref, {
          revokedAt: Date.now(),
          revokeReason: "password_changed",
        }),
      );
      await batch.commit();
    }
    await db
      .collection("users")
      .doc(session.uid)
      .set(
        { passwordChangedAt: FieldValue.serverTimestamp() },
        { merge: true },
      );
    await getFirebaseAdminAuth().revokeRefreshTokens(session.uid);
    await logActivity({
      actor: session,
      category: "security",
      action: "password.changed",
      targetType: "user",
      targetId: session.uid,
      summary: "Administrator password changed",
      request,
    });
    const response = NextResponse.json({ changed: true });
    for (const name of [ADMIN_SESSION_COOKIE, ADMIN_SESSION_ID_COOKIE])
      response.cookies.set(name, "", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/",
        maxAge: 0,
      });
    return response;
  } catch (error) {
    console.error(
      "Administrator password change failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Password could not be changed." },
      { status: 500 },
    );
  }
}
