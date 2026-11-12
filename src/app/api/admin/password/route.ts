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
    password: z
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
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Choose a password with at least 12 characters.",
      },
      { status: 400 },
    );
  try {
    await getFirebaseAdminAuth().updateUser(session.uid, {
      password: parsed.data.password,
    });
    const db = getFirebaseAdminFirestore();
    await db.collection("users").doc(session.uid).set(
      {
        mustChangePassword: false,
        passwordChangedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    const records = await db
      .collection("adminSessions")
      .where("uid", "==", session.uid)
      .get();
    for (let index = 0; index < records.docs.length; index += 450) {
      const batch = db.batch();
      records.docs.slice(index, index + 450).forEach((doc) =>
        batch.update(doc.ref, {
          revokedAt: Date.now(),
          revokeReason: "password_changed",
        }),
      );
      await batch.commit();
    }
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
      "Administrator password update failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Password could not be changed." },
      { status: 500 },
    );
  }
}
