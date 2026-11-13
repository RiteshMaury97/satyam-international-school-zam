import { NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { sendAdminInvitationEmail } from "@/lib/admin-email-notifications";
import { createPasswordSetupLink } from "@/lib/auth/password-setup";
import { auditAdminAction } from "@/lib/admin-audit";
export const runtime = "nodejs";
export async function POST(
  _request: Request,
  context: { params: Promise<{ uid: string }> },
) {
  const auth = await authorizeAdminPermission("users.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { uid } = await context.params;
  try {
    const user = await getFirebaseAdminAuth().getUser(uid);
    const profile = await getFirebaseAdminFirestore()
      .collection("users")
      .doc(uid)
      .get();
    if (
      !profile.exists ||
      profile.data()?.isActive === false ||
      user.customClaims?.superadmin === true ||
      !user.email
    )
      return NextResponse.json(
        { error: "This administrator cannot be reset." },
        { status: 409 },
      );
    const link = await createPasswordSetupLink(user.email);
    await sendAdminInvitationEmail({
      to: user.email,
      name: user.displayName ?? "Administrator",
      role: "Administrator",
      resetLink: link,
    });
    await getFirebaseAdminAuth().revokeRefreshTokens(uid);
    await auditAdminAction(auth.admin, "user.password_reset_sent", uid);
    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error(
      "Administrator reset email failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Password reset email could not be sent." },
      { status: 503 },
    );
  }
}
