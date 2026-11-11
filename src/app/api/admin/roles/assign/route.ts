import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdminAuth, getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { authorizeSuperadmin } from "@/lib/admin-rbac";
import { auditAdminAction } from "@/lib/admin-audit";
import { adminRoleAssignmentSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";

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
  const parsed = adminRoleAssignmentSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error, "Provide a valid user UID and role selection.", 400);
  const { uid, roleId } = parsed.data;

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
