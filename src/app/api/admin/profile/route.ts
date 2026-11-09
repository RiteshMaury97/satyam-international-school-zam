import { NextRequest, NextResponse } from "next/server";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { ADMIN_PERMISSION_CATALOG } from "@/lib/admin-permissions";
import { auditAdminAction } from "@/lib/admin-audit";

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
    const roleId =
      typeof user.customClaims?.roleId === "string"
        ? user.customClaims.roleId
        : null;
    const role = roleId
      ? await getFirebaseAdminFirestore()
          .collection("adminRoles")
          .doc(roleId)
          .get()
      : null;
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
          : String(
              role?.data()?.name ??
                (user.customClaims?.admin === true ? "Administrator" : ""),
            ),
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
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide valid profile details." },
      { status: 400 },
    );
  }
  if (typeof body !== "object" || body === null || Array.isArray(body))
    return NextResponse.json(
      { error: "Provide valid profile details." },
      { status: 400 },
    );
  const data = body as Record<string, unknown>;
  const displayName =
    typeof data.displayName === "string" ? data.displayName.trim() : "";
  const photoURL =
    typeof data.photoURL === "string" ? data.photoURL.trim() : "";
  if (displayName.length < 2 || displayName.length > 80)
    return NextResponse.json(
      { error: "Name must be between 2 and 80 characters." },
      { status: 400 },
    );
  if (photoURL && (photoURL.length > 2048 || !/^https:\/\//i.test(photoURL)))
    return NextResponse.json(
      { error: "Profile image must use a secure HTTPS URL." },
      { status: 400 },
    );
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
