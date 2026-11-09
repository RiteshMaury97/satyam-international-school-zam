import { NextRequest, NextResponse } from "next/server";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { authorizeSuperadmin } from "@/lib/admin-rbac";
import { sendAdminInvitationEmail } from "@/lib/admin-email-notifications";
import { auditAdminAction } from "@/lib/admin-audit";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide valid administrator details." },
      { status: 400 },
    );
  }
  if (typeof body !== "object" || body === null || Array.isArray(body))
    return NextResponse.json(
      { error: "Provide valid administrator details." },
      { status: 400 },
    );
  const data = body as Record<string, unknown>;
  const email =
    typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const displayName =
    typeof data.displayName === "string" ? data.displayName.trim() : "";
  const roleId = typeof data.roleId === "string" ? data.roleId.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  if (displayName.length < 2 || displayName.length > 80)
    return NextResponse.json(
      { error: "Name must be between 2 and 80 characters." },
      { status: 400 },
    );
  if (!roleId)
    return NextResponse.json(
      { error: "Choose an administrator role." },
      { status: 400 },
    );

  const auth = getFirebaseAdminAuth();
  const roleRef = getFirebaseAdminFirestore()
    .collection("adminRoles")
    .doc(roleId);
  const roleSnapshot = await roleRef.get();
  if (!roleSnapshot.exists)
    return NextResponse.json(
      { error: "That role was not found." },
      { status: 404 },
    );
  const roleName = String(roleSnapshot.data()?.name ?? "Administrator");
  let uid: string | null = null;
  try {
    const user = await auth.createUser({
      email,
      displayName,
      emailVerified: false,
      disabled: false,
    });
    uid = user.uid;
    await auth.setCustomUserClaims(uid, { admin: true, roleId });
    const siteOrigin = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://sischool.in"
    ).replace(/\/$/, "");
    const resetLink = await auth.generatePasswordResetLink(email, {
      url: `${siteOrigin}/admin/login`,
    });
    await sendAdminInvitationEmail({
      to: email,
      name: displayName,
      role: roleName,
      resetLink,
    });
    await auditAdminAction(authorization.admin, "user.created", uid, { email, roleId, roleName });
    return NextResponse.json(
      {
        created: true,
        user: { uid, email, displayName, roleId, roleName },
        invitationSent: true,
      },
      { status: 201 },
    );
  } catch (error) {
    if (uid)
      await auth
        .deleteUser(uid)
        .catch((cleanupError) =>
          console.error(
            "Failed to remove an administrator account after invitation failure:",
            cleanupError,
          ),
        );
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "";
    if (code === "auth/email-already-exists")
      return NextResponse.json(
        { error: "An account already exists for this email address." },
        { status: 409 },
      );
    if (
      error instanceof Error &&
      error.message.includes("SMTP invitation settings")
    )
      return NextResponse.json(
        {
          error:
            "Administrator invitation email is not configured. The account was not created.",
        },
        { status: 503 },
      );
    console.error("Administrator account could not be created:", error);
    return NextResponse.json(
      { error: "The administrator account could not be created or invited." },
      { status: 500 },
    );
  }
}
