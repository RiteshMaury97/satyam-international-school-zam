import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission, hasAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminAuth, getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { sendAdminInvitationEmail } from "@/lib/admin-email-notifications";
import { createPasswordSetupLink } from "@/lib/auth/password-setup";
import { normalizeEmail, reserveEmailTransaction, reserveUsernameTransaction } from "@/lib/auth/username-core";
import { userCreateSchema } from "@/features/users/schema";
import { listMasterData } from "@/lib/services/masterDataService";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { notify } from "@/lib/notifications/service";
import { z } from "zod";
import { normalizePermissions } from "@/lib/permissions";

export const runtime = "nodejs";

const querySchema = z.object({ search: z.string().trim().max(160).default(""), role: z.string().max(128).default("all"), status: z.enum(["all", "active", "inactive", "suspended"]).default("all"), page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(5).max(100).default(10) }).strict();

export async function GET(request: NextRequest) {
  const authorization = await authorizeAdminPermission("users.manage");
  if ("status" in authorization) return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  const options = request.nextUrl.searchParams.get("options") === "1";
  const db = getFirebaseAdminFirestore();
  if (options) {
    const [teachers, designations] = await Promise.all([db.collection("teachers").where("isActive", "==", true).get(), listMasterData("designations", false)]);
    return NextResponse.json({ teachers: teachers.docs.map((doc) => ({ id: doc.id, name: String(doc.get("name") ?? ""), designation: String(doc.get("designation") ?? ""), qualification: String(doc.get("qualification") ?? "") })), designations: designations.filter((item) => item.isActive) }, { headers: { "Cache-Control": "private, no-store" } });
  }
  const query = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!query.success) return validationErrorResponse(query.error, "Choose valid user filters.", 400);
  try {
    const auth = getFirebaseAdminAuth();
    const authUsers: Awaited<ReturnType<typeof auth.listUsers>>["users"] = [];
    let pageToken: string | undefined;
    do {
      const page = await auth.listUsers(1000, pageToken);
      authUsers.push(...page.users.filter((user) => user.customClaims?.admin === true || user.customClaims?.superadmin === true));
      pageToken = page.pageToken;
    } while (pageToken);
    const profiles = await Promise.all(authUsers.map((user) => db.collection("users").doc(user.uid).get()));
    const all = authUsers.flatMap((authUser, index) => {
      const profile = profiles[index].data() ?? {};
      const superadmin = authUser.customClaims?.superadmin === true;
      if (superadmin && !authorization.admin.superadmin) return [];
      const roleIds = Array.isArray(profile.roleIds) ? profile.roleIds.filter((id): id is string => typeof id === "string") : Array.isArray(authUser.customClaims?.roleIds) ? authUser.customClaims.roleIds.filter((id): id is string => typeof id === "string") : [];
      const status = authUser.disabled ? (profile.status === "suspended" ? "suspended" : "inactive") : "active";
      return [{ uid: authUser.uid, fullName: String(profile.fullName ?? profile.displayName ?? authUser.displayName ?? ""), displayName: String(profile.displayName ?? authUser.displayName ?? ""), email: authUser.email ?? "", phone: String(profile.phone ?? ""), username: String(profile.username ?? ""), accountType: profile.accountType === "teacher" || profile.accountType === "staff" ? profile.accountType : "admin", roleIds, status, isActive: status === "active", superadmin, teacherId: typeof profile.teacherId === "string" ? profile.teacherId : undefined, employeeId: typeof profile.employeeId === "string" ? profile.employeeId : undefined, department: typeof profile.department === "string" ? profile.department : undefined, designationId: typeof profile.designationId === "string" ? profile.designationId : undefined, joiningDate: typeof profile.joiningDate === "string" ? profile.joiningDate : undefined, createdAt: profile.createdAt?.toDate?.()?.toISOString?.() ?? "", lastLoginAt: profile.lastLoginAt?.toDate?.()?.toISOString?.() ?? "" }];
    });
    const filtered = all.filter((user) => {
      const term = query.data.search.toLocaleLowerCase();
      const matchesSearch = !term || [user.fullName, user.email, user.phone, user.username].some((value) => value.toLocaleLowerCase().includes(term));
      return matchesSearch && (query.data.role === "all" || user.roleIds.includes(query.data.role)) && (query.data.status === "all" || user.status === query.data.status);
    }).sort((a, b) => a.fullName.localeCompare(b.fullName));
    const start = (query.data.page - 1) * query.data.pageSize;
    return NextResponse.json({ users: filtered.slice(start, start + query.data.pageSize), total: filtered.length, page: query.data.page, pageSize: query.data.pageSize }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("User list could not be loaded:", error);
    return NextResponse.json({ error: "Users could not be loaded." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authorization = await authorizeAdminPermission("users.manage");
  if ("status" in authorization) return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  const parsed = userCreateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationErrorResponse(parsed.error, "Check the user details.", 400);
  const input = parsed.data;
  if (input.roleIds.includes("super_admin")) return NextResponse.json({ error: "A superadmin account cannot be created from this form." }, { status: 403 });
  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const [roles, teacher, designation] = await Promise.all([
    Promise.all(input.roleIds.map(async (id) => { const role = await db.collection("roles").doc(id).get(); return role.exists ? role : db.collection("adminRoles").doc(id).get(); })),
    input.accountType === "teacher" ? db.collection("teachers").doc(input.teacherId).get() : Promise.resolve(null),
    input.accountType === "staff" ? db.collection("designations").doc(input.designationId).get() : Promise.resolve(null),
  ]);
  if (roles.some((role) => !role.exists || role.data()?.isActive === false)) return NextResponse.json({ error: "Choose active roles that exist." }, { status: 400 });
  if (roles.some((role) => (role.data()?.accountType ?? (role.id === "teacher" ? "teacher" : ["admin", "principal"].includes(role.id) ? "admin" : "staff")) !== input.accountType)) return NextResponse.json({ error: "All selected roles must match the selected account type." }, { status: 400 });
  if (!authorization.admin.superadmin) {
    for (const role of roles) for (const permission of normalizePermissions(role.data()?.permissions)) if (!(await hasAdminPermission(authorization.admin, permission as never))) return NextResponse.json({ error: "You cannot assign permissions that your own role does not include." }, { status: 403 });
  }
  if (input.accountType === "teacher" && (!teacher?.exists || teacher.data()?.isActive === false)) return NextResponse.json({ error: "Choose an active teacher profile." }, { status: 400 });
  if (input.accountType === "staff" && (!designation?.exists || designation.data()?.isActive === false)) return NextResponse.json({ error: "Choose an active designation." }, { status: 400 });
  const email = normalizeEmail(input.email);
  const usernameBase = email.split("@")[0].replace(/[^a-z0-9._-]/g, "").slice(0, 22) || "school-user";
  let uid = "";
  let username = "";
  try {
    const created = await auth.createUser({ email, displayName: input.fullName, emailVerified: false, disabled: input.status !== "active" });
    uid = created.uid;
    username = `${usernameBase}-${uid.slice(0, 5).toLowerCase()}`;
    const claims = { ...(created.customClaims ?? {}), admin: true, roleIds: input.roleIds, ...(input.roleIds.length === 1 ? { roleId: input.roleIds[0] } : {}), permissionVersion: 2 };
    await auth.setCustomUserClaims(uid, claims);
    const now = FieldValue.serverTimestamp();
    const profile = { fullName: input.fullName, displayName: input.fullName, email, phone: input.phone, username, accountType: input.accountType, roleIds: input.roleIds, status: input.status, isActive: input.status === "active", ...(input.accountType === "teacher" ? { teacherId: input.teacherId } : {}), ...(input.accountType === "staff" ? { employeeId: input.employeeId, department: input.department, designationId: input.designationId, joiningDate: input.joiningDate } : {}), extraPermissions: [], deniedPermissions: [], mustChangePassword: true, failedLoginCount: 0, lockedUntil: 0, createdAt: now, updatedAt: now, createdBy: authorization.admin.uid, lastLoginAt: null };
    await db.runTransaction(async (transaction) => {
      const emailRef = db.collection("userEmails").doc(email);
      const usernameRef = db.collection("usernames").doc(username);
      await reserveEmailTransaction(email, uid, { getUid: async () => (await transaction.get(emailRef)).data()?.uid as string | undefined, createMapping: () => transaction.create(emailRef, { uid, createdAt: now }) });
      await reserveUsernameTransaction(username, uid, { getUid: async () => (await transaction.get(usernameRef)).data()?.uid as string | undefined, createMapping: () => transaction.create(usernameRef, { uid, createdAt: now }) });
      transaction.create(db.collection("users").doc(uid), profile);
    });
    const resetLink = await createPasswordSetupLink(email);
    await sendAdminInvitationEmail({ to: email, name: input.fullName, role: roles.map((role) => String(role.data()?.name ?? "Staff")).join(", "), resetLink });
    await auditAdminAction(authorization.admin, "user.created", uid, { email, accountType: input.accountType, roleIds: input.roleIds.join(","), status: input.status });
    void notify({ type: "user.access_changed", referenceId: uid, dedupeKey: `user:created:${uid}`, actorUid: authorization.admin.uid });
    return NextResponse.json({ created: true, uid, invitationSent: true }, { status: 201 });
  } catch (error) {
    if (uid) {
      await db.collection("users").doc(uid).delete().catch(() => undefined);
      for (const [collection, key] of [["userEmails", email], ["usernames", username]] as const) {
        const ref = db.collection(collection).doc(key);
        await db.runTransaction(async (transaction) => { const mapped = await transaction.get(ref); if (mapped.data()?.uid === uid) transaction.delete(ref); }).catch(() => undefined);
      }
      await auth.deleteUser(uid).catch(() => undefined);
    }
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    if (code === "auth/email-already-exists" || (error instanceof Error && error.message === "email-taken")) return NextResponse.json({ error: "An account already exists for this email address." }, { status: 409 });
    console.error("User account could not be created:", error);
    return NextResponse.json({ error: "The account could not be created or invited." }, { status: 500 });
  }
}
