import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { authorizeSuperadmin } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getAdminSecuritySettings } from "@/lib/auth/settings";
import { auditAdminAction } from "@/lib/admin-audit";
export const runtime = "nodejs";
const schema = z
  .object({
    idleTimeoutMs: z.number().int().min(300_000).max(14_400_000),
    absoluteTimeoutMs: z.number().int().min(3_600_000).max(86_400_000),
    maxSessions: z.number().int().min(1).max(10),
    otpExpiryMs: z.number().int().min(120_000).max(1_800_000),
    failedLoginThreshold: z.number().int().min(3).max(20),
    logRetentionDays: z.number().int().min(30).max(3650),
    googleLoginEnabled: z.boolean(),
  })
  .strict();
export async function GET() {
  const auth = await authorizeSuperadmin();
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  return NextResponse.json(await getAdminSecuritySettings());
}
export async function PATCH(request: NextRequest) {
  const auth = await authorizeSuperadmin();
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Provide valid security settings." },
      { status: 400 },
    );
  await getFirebaseAdminFirestore()
    .collection("adminSecuritySettings")
    .doc("security")
    .set(
      {
        ...parsed.data,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: auth.admin.uid,
      },
      { merge: true },
    );
  await auditAdminAction(
    auth.admin,
    "security.settings.updated",
    "adminSecuritySettings/security",
    {
      idleTimeoutMs: parsed.data.idleTimeoutMs,
      absoluteTimeoutMs: parsed.data.absoluteTimeoutMs,
      maxSessions: parsed.data.maxSessions,
      otpExpiryMs: parsed.data.otpExpiryMs,
      failedLoginThreshold: parsed.data.failedLoginThreshold,
      logRetentionDays: parsed.data.logRetentionDays,
      googleLoginEnabled: parsed.data.googleLoginEnabled,
    },
  );
  return NextResponse.json({ saved: true });
}
