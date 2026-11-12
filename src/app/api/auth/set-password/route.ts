import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { readBoundedJson, consumeAdminAuthAttempt } from "@/lib/api-security";
import { getClientIp } from "@/lib/server/request";
import { isAllowedPassword } from "@/lib/auth/security-core";
import { logActivity } from "@/lib/services/activityLog";
import { getFirebaseWebApiKey } from "@/lib/auth/firebase-web-api-key";
export const runtime = "nodejs";
const schema = z
  .object({
    code: z.string().min(10).max(4096),
    password: z.string().min(12).max(128),
  })
  .strict();
export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (!(await consumeAdminAuthAttempt(ip, "password-setup")))
    return NextResponse.json(
      { error: "Password setup link is invalid or expired." },
      { status: 400 },
    );
  const parsed = schema.safeParse(
    await readBoundedJson(request).catch(() => null),
  );
  if (!parsed.success || !isAllowedPassword(parsed.data?.password ?? ""))
    return NextResponse.json(
      { error: "Use a unique password with at least 12 characters." },
      { status: 400 },
    );
  const apiKey = getFirebaseWebApiKey();
  if (!apiKey)
    return NextResponse.json(
      { error: "Password setup is temporarily unavailable." },
      { status: 503 },
    );
  try {
    const verification = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:resetPassword?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oobCode: parsed.data.code }),
        cache: "no-store",
      },
    );
    if (!verification.ok)
      return NextResponse.json(
        { error: "Password setup link is invalid or expired." },
        { status: 400 },
      );
    const identity = (await verification.json()) as { email?: string };
    if (!identity.email)
      return NextResponse.json(
        { error: "Password setup link is invalid or expired." },
        { status: 400 },
      );
    const auth = getFirebaseAdminAuth();
    const existingUser = await auth.getUserByEmail(identity.email);
    const profile = await getFirebaseAdminFirestore()
      .collection("users")
      .doc(existingUser.uid)
      .get();
    if (
      !profile.exists ||
      profile.data()?.isActive !== true ||
      (existingUser.customClaims?.admin !== true &&
        existingUser.customClaims?.superadmin !== true)
    )
      return NextResponse.json(
        { error: "Password setup link is invalid or expired." },
        { status: 400 },
      );
    const result = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:resetPassword?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oobCode: parsed.data.code,
          newPassword: parsed.data.password,
        }),
        cache: "no-store",
      },
    );
    if (!result.ok)
      return NextResponse.json(
        { error: "Password setup link is invalid or expired." },
        { status: 400 },
      );
    await getFirebaseAdminFirestore()
      .collection("users")
      .doc(existingUser.uid)
      .set({ mustChangePassword: false }, { merge: true });
    await auth.revokeRefreshTokens(existingUser.uid);
    await logActivity({
      actor: {
        uid: existingUser.uid,
        email: existingUser.email,
        superadmin: existingUser.customClaims?.superadmin === true,
        roleId:
          typeof existingUser.customClaims?.roleId === "string"
            ? existingUser.customClaims.roleId
            : null,
      },
      category: "security",
      action: "password.changed",
      targetType: "user",
      targetId: existingUser.uid,
      summary: "Administrator password was set using an emailed one-time link",
      request,
    });
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error(
      "Password setup failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Password setup link is invalid or expired." },
      { status: 400 },
    );
  }
}
