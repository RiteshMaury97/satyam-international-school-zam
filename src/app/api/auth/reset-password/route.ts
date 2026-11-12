import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { readBoundedJson } from "@/lib/api-security";
import { isAllowedPassword } from "@/lib/auth/security-core";
import { logActivity } from "@/lib/services/activityLog";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const body = z
    .object({ password: z.string().min(12).max(128).refine(isAllowedPassword) })
    .strict()
    .safeParse(await readBoundedJson(request).catch(() => null));
  const grantId = request.cookies.get("__Host-sis_password_reset")?.value ?? "";
  if (!body.success || !grantId)
    return NextResponse.json(
      { error: "Password reset verification has expired. Start again." },
      { status: 401 },
    );
  const db = getFirebaseAdminFirestore();
  const ref = db.collection("passwordResetGrants").doc(grantId);
  try {
    const grant = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const data = snapshot.data();
      if (!data || data.used || Number(data.expiresAt) <= Date.now())
        return null;
      transaction.update(ref, {
        used: true,
        usedAt: FieldValue.serverTimestamp(),
      });
      return data;
    });
    if (!grant || typeof grant.uid !== "string")
      return NextResponse.json(
        { error: "Password reset verification has expired. Start again." },
        { status: 401 },
      );
    const user = await getFirebaseAdminAuth().getUser(grant.uid);
    const profileRef = db.collection("users").doc(grant.uid);
    const profile = await profileRef.get();
    if (
      !profile.exists ||
      profile.data()?.isActive !== true ||
      user.disabled ||
      (user.customClaims?.admin !== true &&
        user.customClaims?.superadmin !== true)
    )
      return NextResponse.json(
        { error: "Password reset verification has expired. Start again." },
        { status: 401 },
      );
    await getFirebaseAdminAuth().updateUser(grant.uid, {
      password: body.data.password,
    });
    await profileRef.set(
      {
        mustChangePassword: false,
        failedLoginCount: 0,
        lockedUntil: 0,
        passwordChangedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    const sessions = await db
      .collection("adminSessions")
      .where("uid", "==", grant.uid)
      .get();
    for (const doc of sessions.docs)
      await doc.ref.update({
        revokedAt: Date.now(),
        revokeReason: "password_reset",
      });
    await getFirebaseAdminAuth().revokeRefreshTokens(grant.uid);
    await logActivity({
      actor: {
        uid: grant.uid,
        email: user.email,
        superadmin: user.customClaims?.superadmin === true,
        roleId:
          typeof user.customClaims?.roleId === "string"
            ? user.customClaims.roleId
            : null,
      },
      category: "security",
      action: "password.reset",
      targetType: "user",
      targetId: grant.uid,
      summary: "Administrator password reset after email OTP",
      request,
    });
    const response = NextResponse.json({ reset: true });
    response.cookies.set("__Host-sis_password_reset", "", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    console.error(
      "Password reset failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Password could not be reset." },
      { status: 500 },
    );
  }
}
