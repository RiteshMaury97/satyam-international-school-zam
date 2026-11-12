import { NextRequest, NextResponse } from "next/server";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { ADMIN_PERMISSION_CATALOG } from "@/lib/admin-permissions";
import { auditAdminAction } from "@/lib/admin-audit";
import { adminProfileUpdateSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";

export const runtime = "nodejs";

export async function GET() {
  const session = await verifyAdminSession();
  if (!session)
    return NextResponse.json(
      { error: "Your administrator session has expired." },
      { status: 401 },
    );
  try {
    const auth = getFirebaseAdminAuth();
    const user = await auth.getUser(session.uid);
    const access = await getAdminAccess(session);
    if (!access.superadmin && access.permissions.length === 0)
      return NextResponse.json({ error: "Your administrator access is inactive." }, { status: 403 });
    const db = getFirebaseAdminFirestore();
    const profile = (await db.collection("users").doc(session.uid).get()).data() ?? {};
    const roleIds = Array.isArray(profile.roleIds) ? profile.roleIds.filter((id): id is string => typeof id === "string") : Array.isArray(user.customClaims?.roleIds) ? user.customClaims.roleIds.filter((id): id is string => typeof id === "string") : typeof user.customClaims?.roleId === "string" ? [user.customClaims.roleId] : [];
    const roleSnapshots = await Promise.all(roleIds.map(async (roleId) => {
      const current = await db.collection("roles").doc(roleId).get();
      return current.exists ? current : db.collection("adminRoles").doc(roleId).get();
    }));
    const roleNames = roleSnapshots.filter((role) => role.exists).map((role) => String(role.data()?.name ?? "Administrator"));
    return NextResponse.json({
      uid: user.uid,
      email: user.email ?? "",
      displayName: user.displayName ?? "",
      photoURL: user.photoURL ?? "",
      createdAt: user.metadata.creationTime ?? "",
      lastSignInAt: user.metadata.lastSignInTime ?? "",
      emailVerified: user.emailVerified,
      disabled: user.disabled,
      mfaEnabled: (user.multiFactor?.enrolledFactors.length ?? 0) > 0,
      role:
        user.customClaims?.superadmin === true
          ? "Superadmin"
          : roleNames.length ? roleNames.join(", ") : user.customClaims?.admin === true ? "Administrator" : "",
      superadmin: user.customClaims?.superadmin === true,
      accessLevel: access.superadmin ? "Full access" : `${access.permissions.length} section${access.permissions.length === 1 ? "" : "s"}`,
      permissions: access.permissions.map((permission) => ({
        id: permission,
        label: ADMIN_PERMISSION_CATALOG.find((item) => item.id === permission)?.label ?? permission,
      })),
    });
  } catch (error) {
    console.error("Administrator profile could not be loaded:", error);
    return NextResponse.json(
      { error: "Your profile could not be loaded." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await verifyAdminSession();
  if (!session)
    return NextResponse.json(
      { error: "Your administrator session has expired." },
      { status: 401 },
    );
  const access = await getAdminAccess(session);
  if (!access.superadmin && access.permissions.length === 0)
    return NextResponse.json({ error: "Your administrator access is inactive." }, { status: 403 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide valid profile details." },
      { status: 400 },
    );
  }
  const parsed = adminProfileUpdateSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error, "Check your profile details.", 400);
  const { displayName, photoURL } = parsed.data;
  try {
    await getFirebaseAdminAuth().updateUser(session.uid, {
      displayName,
      photoURL: photoURL || null,
    });
    await auditAdminAction(session, "profile.updated", session.uid);
    return NextResponse.json({ saved: true, displayName, photoURL });
  } catch (error) {
    console.error("Administrator profile could not be updated:", error);
    return NextResponse.json(
      { error: "Your profile could not be saved." },
      { status: 500 },
    );
  }
}
