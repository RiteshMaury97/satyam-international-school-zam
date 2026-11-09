import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdminAuth, getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { authorizeSuperadmin } from "@/lib/admin-rbac";
import { auditAdminAction } from "@/lib/admin-audit";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization) {
    return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Provide a user UID and role." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Provide a user UID and role." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const uid = typeof data.uid === "string" ? data.uid.trim() : "";
  const roleId = data.roleId === null ? null : typeof data.roleId === "string" ? data.roleId.trim() : undefined;
  if (!uid || uid.length > 128 || roleId === undefined || (roleId !== null && !roleId)) {
    return NextResponse.json({ error: "Provide a valid user UID and role selection." }, { status: 400 });
  }

  try {
    const auth = getFirebaseAdminAuth();
    const user = await auth.getUser(uid);
    if (user.customClaims?.superadmin === true) {
      return NextResponse.json({ error: "Superadmin accounts cannot be changed through role assignment." }, { status: 409 });
    }

    if (roleId) {
      const role = await getFirebaseAdminFirestore().collection("adminRoles").doc(roleId).get();
      if (!role.exists) return NextResponse.json({ error: "That role was not found." }, { status: 404 });
      await auth.setCustomUserClaims(uid, {
        ...(user.customClaims ?? {}),
        admin: true,
        roleId,
      });
    } else {
      const claims = { ...(user.customClaims ?? {}) };
      delete claims.admin;
      delete claims.roleId;
      await auth.setCustomUserClaims(uid, claims);
    }

    await auditAdminAction(authorization.admin, "user.role_changed", uid, { roleId: roleId ?? "removed" });

    return NextResponse.json({ assigned: true, uid, roleId, requiresSignIn: true });
  } catch (error) {
    console.error("Admin role assignment failed:", error);
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : "";
    if (code === "auth/user-not-found") return NextResponse.json({ error: "No Firebase Authentication user exists with that UID." }, { status: 404 });
    return NextResponse.json({ error: "The role assignment could not be saved." }, { status: 500 });
  }
}
