import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { hashOtp } from "@/lib/auth/security-core";
import { sendSecurityCode } from "@/lib/auth/mailer";
import { consumeAdminAuthAttempt } from "@/lib/api-security";
import { getClientIp } from "@/lib/server/request";
import { normalizeEmail } from "@/lib/auth/username-core";
export const runtime = "nodejs";
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ uid: string }> },
) {
  const auth = await authorizeAdminPermission("users.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { uid } = await context.params;
  if (
    !(await consumeAdminAuthAttempt(
      getClientIp(request),
      `email-change:${uid}`,
    ))
  )
    return NextResponse.json(
      { error: "Please wait before trying again." },
      { status: 429 },
    );
  const schema = z
    .object({ email: z.string().trim().toLowerCase().max(254).pipe(z.email()) })
    .strict();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  try {
    const db = getFirebaseAdminFirestore();
    const profile = await db.collection("users").doc(uid).get();
    if (!profile.exists)
      return NextResponse.json(
        { error: "Administrator account not found." },
        { status: 404 },
      );
    const owner = (
      await db
        .collection("userEmails")
        .doc(normalizeEmail(parsed.data.email))
        .get()
    ).data()?.uid;
    if (typeof owner === "string" && owner !== uid)
      return NextResponse.json(
        { error: "An account already exists for this email address." },
        { status: 409 },
      );
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await db
      .collection("emailChangeChallenges")
      .doc(uid)
      .set({
        email: parsed.data.email,
        otpHash: hashOtp(`${uid}:${parsed.data.email}`, code),
        attempts: 0,
        expiresAt: Date.now() + 10 * 60_000,
        used: false,
        createdAt: FieldValue.serverTimestamp(),
      });
    await sendSecurityCode(
      parsed.data.email,
      code,
      "administrator email change",
    );
    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error(
      "Email verification delivery failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Verification code could not be sent." },
      { status: 503 },
    );
  }
}
