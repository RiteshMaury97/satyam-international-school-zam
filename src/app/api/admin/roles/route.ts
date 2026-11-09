import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminAuth, getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { authorizeSuperadmin } from "@/lib/admin-rbac";
import { ADMIN_PERMISSION_CATALOG, isAdminPermission, type AdminPermission } from "@/lib/admin-permissions";
import { auditAdminAction } from "@/lib/admin-audit";

export const runtime = "nodejs";

type RoleInput = { name: string; description: string; permissions: AdminPermission[] };

function parseRoleInput(value: unknown): RoleInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (typeof data.name !== "string" || typeof data.description !== "string" || !Array.isArray(data.permissions)) return null;
  const name = data.name.trim();
  const description = data.description.trim();
  if (name.length < 2 || name.length > 60 || description.length > 240) return null;
  const permissions = data.permissions.filter(isAdminPermission);
  if (permissions.length !== data.permissions.length) return null;
  return { name, description, permissions: [...new Set(permissions)] };
}

async function listAdminUsers() {
  const auth = getFirebaseAdminAuth();
  const users = [];
  let pageToken: string | undefined;
  do {
    const page = await auth.listUsers(1000, pageToken);
    users.push(...page.users.filter((user) => user.customClaims?.admin === true || user.customClaims?.superadmin === true));
    pageToken = page.pageToken;
  } while (pageToken);

  return users.map((user) => ({
    uid: user.uid,
    email: user.email ?? "",
    displayName: user.displayName ?? "",
    disabled: user.disabled,
    superadmin: user.customClaims?.superadmin === true,
    roleId: typeof user.customClaims?.roleId === "string" ? user.customClaims.roleId : null,
  }));
}

export async function GET() {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization) {
    return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  }

  try {
    const db = getFirebaseAdminFirestore();
    const [roleSnapshot, users] = await Promise.all([
      db.collection("adminRoles").orderBy("name").get(),
      listAdminUsers(),
    ]);
    const roles = roleSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: String(data.name ?? ""),
        description: String(data.description ?? ""),
        permissions: Array.isArray(data.permissions) ? data.permissions.filter(isAdminPermission) : [],
      };
    });
    return NextResponse.json({ roles, users, permissions: ADMIN_PERMISSION_CATALOG });
  } catch (error) {
    console.error("Role management data could not be loaded:", error);
    return NextResponse.json({ error: "Role management data could not be loaded." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization) {
    return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Provide valid role data." }, { status: 400 });
  }
  const role = parseRoleInput(body);
  if (!role) return NextResponse.json({ error: "Role name, description or permissions are invalid." }, { status: 400 });

  try {
    const ref = getFirebaseAdminFirestore().collection("adminRoles").doc();
    await ref.create({ ...role, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(), createdBy: authorization.admin.uid });
    await auditAdminAction(authorization.admin, "role.created", ref.id, { name: role.name });
    return NextResponse.json({ role: { id: ref.id, ...role } }, { status: 201 });
  } catch (error) {
    console.error("Admin role could not be created:", error);
    return NextResponse.json({ error: "The role could not be created." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization) {
    return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Provide valid role data." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null || Array.isArray(body) || typeof (body as Record<string, unknown>).id !== "string") {
    return NextResponse.json({ error: "A role ID is required." }, { status: 400 });
  }
  const data = body as Record<string, unknown>;
  const role = parseRoleInput(data);
  if (!role) return NextResponse.json({ error: "Role name, description or permissions are invalid." }, { status: 400 });

  try {
    const ref = getFirebaseAdminFirestore().collection("adminRoles").doc(data.id as string);
    const snapshot = await ref.get();
    if (!snapshot.exists) return NextResponse.json({ error: "That role was not found." }, { status: 404 });
    await ref.update({ ...role, updatedAt: FieldValue.serverTimestamp(), updatedBy: authorization.admin.uid });
    await auditAdminAction(authorization.admin, "role.updated", ref.id, { name: role.name });
    return NextResponse.json({ role: { id: ref.id, ...role } });
  } catch (error) {
    console.error("Admin role could not be updated:", error);
    return NextResponse.json({ error: "The role could not be updated." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const authorization = await authorizeSuperadmin();
  if ("status" in authorization) {
    return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  }
  const roleId = new URL(request.url).searchParams.get("id");
  if (!roleId) return NextResponse.json({ error: "A role ID is required." }, { status: 400 });

  try {
    const db = getFirebaseAdminFirestore();
    const ref = db.collection("adminRoles").doc(roleId);
    const snapshot = await ref.get();
    if (!snapshot.exists) return NextResponse.json({ error: "That role was not found." }, { status: 404 });
    const users = await listAdminUsers();
    if (users.some((user) => user.roleId === roleId)) {
      return NextResponse.json({ error: "Reassign every user from this role before deleting it." }, { status: 409 });
    }
    await ref.delete();
    await auditAdminAction(authorization.admin, "role.deleted", roleId, { name: String(snapshot.data()?.name ?? "") });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Admin role could not be deleted:", error);
    return NextResponse.json({ error: "The role could not be deleted." }, { status: 500 });
  }
}
