import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  authorizeAdminPermission,
  authorizeAllAdminPermissions,
  authorizeAnyAdminPermission,
  hasAdminPermission,
} from "@/lib/admin-rbac";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { sendAdminInvitationEmail } from "@/lib/admin-email-notifications";
import { createPasswordSetupLink } from "@/lib/auth/password-setup";
import { normalizeEmail, normalizeUsername } from "@/lib/auth/username-core";
import { userCreateSchema } from "@/features/users/schema";
import { listMasterData } from "@/lib/services/masterDataService";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { notify } from "@/lib/notifications/service";
import { z } from "zod";
import { normalizePermissions } from "@/lib/permissions";

export const runtime = "nodejs";

const querySchema = z
  .object({
    search: z.string().trim().max(160).default(""),
    role: z.string().max(128).default("all"),
    status: z
      .enum(["all", "active", "inactive", "suspended", "profile-missing"])
      .default("all"),
    sort: z
      .enum([
        "fullName",
        "email",
        "username",
        "accountType",
        "status",
        "lastLoginAt",
      ])
      .default("fullName"),
    direction: z.enum(["asc", "desc"]).default("asc"),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(5).max(100).default(10),
  })
  .strict();
type DirectoryRow = {
  uid: string;
  fullName: string;
  displayName: string;
  email: string;
  phone: string;
  username: string;
  accountType: string;
  roleIds: string[];
  status: string;
  isActive: boolean;
  superadmin: boolean;
  teacherId?: string;
  employeeId?: string;
  department?: string;
  designationId?: string;
  joiningDate?: string;
  createdAt: string;
  lastLoginAt: string;
  lastSignInTime: string;
  disabled: boolean;
  profileMissing: boolean;
};

export async function GET(request: NextRequest) {
  const authorization = await authorizeAnyAdminPermission([
    "users.view",
    "users.manage",
  ]);
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  const options = request.nextUrl.searchParams.get("options") === "1";
  const db = getFirebaseAdminFirestore();
  if (options) {
    if (!(await hasAdminPermission(authorization.admin, "users.manage")))
      return NextResponse.json(
        { error: "Your role does not allow this action." },
        { status: 403 },
      );
    const [teachers, designations] = await Promise.all([
      db.collection("teachers").where("isActive", "==", true).get(),
      listMasterData("designations", false),
    ]);
    return NextResponse.json(
      {
        teachers: teachers.docs.map((doc) => ({
          id: doc.id,
          name: String(doc.get("name") ?? ""),
          designation: String(doc.get("designation") ?? ""),
          qualification: String(doc.get("qualification") ?? ""),
        })),
        designations: designations.filter((item) => item.isActive),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }
  const query = querySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!query.success)
    return validationErrorResponse(
      query.error,
      "Choose valid user filters.",
      400,
    );
  try {
    const auth = getFirebaseAdminAuth();
    const profileSnapshot = await db.collection("users").limit(2001).get();
    const profileDocs = profileSnapshot.docs.slice(0, 2000);
    if (profileSnapshot.size > 2000)
      console.warn("Admin user directory reached the 2000 profile cap.");
    const authUsers: Awaited<ReturnType<typeof auth.getUsers>>["users"] = [];
    for (let offset = 0; offset < profileDocs.length; offset += 100) {
      const batch = await auth.getUsers(
        profileDocs.slice(offset, offset + 100).map((doc) => ({ uid: doc.id })),
      );
      authUsers.push(...batch.users);
    }
    const authByUid = new Map(authUsers.map((user) => [user.uid, user]));
    const missingClaimUsers: Awaited<
      ReturnType<typeof auth.listUsers>
    >["users"] = [];
    let pageToken: string | undefined;
    do {
      const page = await auth.listUsers(1000, pageToken);
      missingClaimUsers.push(
        ...page.users.filter(
          (user) =>
            (user.customClaims?.admin === true ||
              user.customClaims?.superadmin === true) &&
            !profileDocs.some((doc) => doc.id === user.uid),
        ),
      );
      pageToken = page.pageToken;
    } while (pageToken);
    const all: DirectoryRow[] = profileDocs.flatMap((doc) => {
      const profile = doc.data();
      const authUser = authByUid.get(doc.id);
      const superadmin = authUser?.customClaims?.superadmin === true;
      if (superadmin && !authorization.admin.superadmin) return [];
      const roleIds = Array.isArray(profile.roleIds)
        ? profile.roleIds.filter((id): id is string => typeof id === "string")
        : [];
      const status = authUser?.disabled
        ? profile.status === "suspended"
          ? "suspended"
          : "inactive"
        : String(profile.status ?? "active");
      return [
        {
          uid: doc.id,
          fullName: String(
            profile.fullName ??
              profile.displayName ??
              authUser?.displayName ??
              "",
          ),
          displayName: String(
            profile.displayName ?? authUser?.displayName ?? "",
          ),
          email: String(authUser?.email ?? profile.email ?? ""),
          phone: String(profile.phone ?? ""),
          username: String(profile.username ?? ""),
          accountType:
            profile.accountType === "teacher" || profile.accountType === "staff"
              ? profile.accountType
              : "admin",
          roleIds,
          status,
          isActive: status === "active",
          superadmin,
          teacherId:
            typeof profile.teacherId === "string"
              ? profile.teacherId
              : undefined,
          employeeId:
            typeof profile.employeeId === "string"
              ? profile.employeeId
              : undefined,
          department:
            typeof profile.department === "string"
              ? profile.department
              : undefined,
          designationId:
            typeof profile.designationId === "string"
              ? profile.designationId
              : undefined,
          joiningDate:
            typeof profile.joiningDate === "string"
              ? profile.joiningDate
              : undefined,
          createdAt: profile.createdAt?.toDate?.()?.toISOString?.() ?? "",
          lastLoginAt:
            profile.lastLoginAt?.toDate?.()?.toISOString?.() ??
            authUser?.metadata.lastSignInTime ??
            "",
          lastSignInTime: authUser?.metadata.lastSignInTime ?? "",
          disabled: authUser?.disabled ?? false,
          profileMissing: false,
        },
      ];
    });
    if (authorization.admin.superadmin)
      for (const user of missingClaimUsers)
        all.push({
          uid: user.uid,
          fullName: user.displayName ?? "",
          displayName: user.displayName ?? "",
          email: user.email ?? "",
          phone: "",
          username: "",
          accountType: "admin",
          roleIds: [],
          status: "profile-missing",
          isActive: false,
          superadmin: user.customClaims?.superadmin === true,
          createdAt: "",
          lastLoginAt: user.metadata.lastSignInTime ?? "",
          lastSignInTime: user.metadata.lastSignInTime ?? "",
          disabled: user.disabled,
          profileMissing: true,
        });
    const filtered = all
      .filter((user) => {
        const term = query.data.search.toLocaleLowerCase();
        const matchesSearch =
          !term ||
          [user.fullName, user.email, user.phone, user.username].some((value) =>
            value.toLocaleLowerCase().includes(term),
          );
        return (
          matchesSearch &&
          (query.data.role === "all" ||
            user.roleIds.includes(query.data.role)) &&
          (query.data.status === "all" || user.status === query.data.status)
        );
      })
      .sort((a, b) => {
        const left = String(a[query.data.sort] ?? "").toLocaleLowerCase();
        const right = String(b[query.data.sort] ?? "").toLocaleLowerCase();
        return (
          left.localeCompare(right) * (query.data.direction === "desc" ? -1 : 1)
        );
      });
    if (request.nextUrl.searchParams.get("export") === "csv") {
      if (!(await hasAdminPermission(authorization.admin, "users.manage")))
        return NextResponse.json(
          { error: "Your role does not allow this action." },
          { status: 403 },
        );
      const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
      const csv = [
        "Name,Email,Username,Account type,Roles,Status,Last login",
        ...filtered.map((user) =>
          [
            user.fullName,
            user.email,
            user.username,
            user.accountType,
            user.roleIds.join("|"),
            user.status,
            user.lastLoginAt,
          ]
            .map(escape)
            .join(","),
        ),
      ].join("\r\n");
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": "attachment; filename=users.csv",
          "Cache-Control": "private, no-store",
        },
      });
    }
    if (request.nextUrl.searchParams.get("lookup") === "1") {
      const term = query.data.search.trim().toLowerCase();
      const matches = term
        ? filtered
            .filter(
              (user) =>
                user.email.toLowerCase().includes(term) ||
                user.username.toLowerCase().includes(term) ||
                user.fullName.toLowerCase().includes(term),
            )
            .slice(0, 10)
            .map(({ uid, fullName, email, username }) => ({
              uid,
              fullName,
              email,
              username,
            }))
        : [];
      return NextResponse.json(
        { users: matches },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    }
    const start = (query.data.page - 1) * query.data.pageSize;
    const [primaryRoles, legacyRoles] = await Promise.all([
      db.collection("roles").get(),
      db.collection("adminRoles").get(),
    ]);
    const primaryRoleIds = new Set(primaryRoles.docs.map((doc) => doc.id));
    const roleOptions = [
      ...primaryRoles.docs,
      ...legacyRoles.docs.filter((doc) => !primaryRoleIds.has(doc.id)),
    ].map((doc) => ({ id: doc.id, name: String(doc.get("name") ?? doc.id) }));
    return NextResponse.json(
      {
        users: filtered.slice(start, start + query.data.pageSize),
        roles: roleOptions,
        total: filtered.length,
        page: query.data.page,
        pageSize: query.data.pageSize,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("User list could not be loaded:", error);
    return NextResponse.json(
      { error: "Users could not be loaded." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const authorization = await authorizeAllAdminPermissions([
    "users.manage",
    "roles.assign",
  ]);
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  const parsed = userCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "Check the user details.",
      400,
    );
  const input = parsed.data;
  if (input.roleIds.includes("super_admin"))
    return NextResponse.json(
      { error: "A superadmin account cannot be created from this form." },
      { status: 403 },
    );
  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const [roles, teacher, designation] = await Promise.all([
    Promise.all(
      input.roleIds.map(async (id) => {
        const role = await db.collection("roles").doc(id).get();
        return role.exists ? role : db.collection("adminRoles").doc(id).get();
      }),
    ),
    input.accountType === "teacher"
      ? db.collection("teachers").doc(input.teacherId).get()
      : Promise.resolve(null),
    input.designationId
      ? db.collection("designations").doc(input.designationId).get()
      : Promise.resolve(null),
  ]);
  if (roles.some((role) => !role.exists || role.data()?.isActive === false))
    return NextResponse.json(
      { error: "Choose active roles that exist." },
      { status: 400 },
    );
  if (
    roles.some(
      (role) =>
        (role.data()?.accountType ??
          (role.id === "teacher"
            ? "teacher"
            : ["admin", "principal"].includes(role.id)
              ? "admin"
              : "staff")) !== input.accountType,
    )
  )
    return NextResponse.json(
      { error: "All selected roles must match the selected account type." },
      { status: 400 },
    );
  if (!authorization.admin.superadmin) {
    for (const role of roles)
      for (const permission of normalizePermissions(role.data()?.permissions))
        if (
          !(await hasAdminPermission(authorization.admin, permission as never))
        )
          return NextResponse.json(
            {
              error:
                "You cannot assign permissions that your own role does not include.",
            },
            { status: 403 },
          );
  }
  if (
    input.accountType === "teacher" &&
    (!teacher?.exists || teacher.data()?.isActive === false)
  )
    return NextResponse.json(
      { error: "Choose an active teacher profile." },
      { status: 400 },
    );
  if (input.accountType === "teacher") {
    const linked = await db
      .collection("users")
      .where("teacherId", "==", input.teacherId)
      .limit(1)
      .get();
    if (!linked.empty)
      return NextResponse.json(
        {
          ok: false,
          message: "This teacher is already linked to a user account.",
          errors: {
            teacherId:
              "This teacher is already linked to another user account.",
          },
        },
        { status: 409 },
      );
  }
  if (
    input.designationId &&
    (!designation?.exists || designation.data()?.isActive === false)
  )
    return NextResponse.json(
      {
        ok: false,
        message: "Choose an active designation.",
        errors: { designationId: "Choose an active designation." },
      },
      { status: 400 },
    );
  if (input.employeeId) {
    const normalizedEmployeeId = input.employeeId.trim().toLowerCase();
    const [reservation, profiles] = await Promise.all([
      db.collection("employeeIds").doc(normalizedEmployeeId).get(),
      db.collection("users").select("employeeId").get(),
    ]);
    if (
      reservation.exists ||
      profiles.docs.some(
        (profile) =>
          String(profile.get("employeeId") ?? "")
            .trim()
            .toLowerCase() === normalizedEmployeeId,
      )
    )
      return NextResponse.json(
        {
          ok: false,
          message: "That employee ID is already in use.",
          errors: { employeeId: "That employee ID is already in use." },
        },
        { status: 409 },
      );
  }
  const email = normalizeEmail(input.email);
  const username = normalizeUsername(input.username);
  const profileEmailMatches = await db
    .collection("users")
    .select("email")
    .get();
  if (
    profileEmailMatches.docs.some(
      (profile) => normalizeEmail(String(profile.get("email") ?? "")) === email,
    )
  )
    return NextResponse.json(
      {
        ok: false,
        message: "An account with this email already exists.",
        errors: { email: "An account with this email already exists." },
      },
      { status: 409 },
    );
  try {
    await auth.getUserByEmail(email);
    return NextResponse.json(
      {
        ok: false,
        message: "An account with this email already exists.",
        errors: { email: "An account with this email already exists." },
      },
      { status: 409 },
    );
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "";
    if (code !== "auth/user-not-found") throw error;
  }
  let uid = "";
  try {
    const created = await auth.createUser({
      email,
      displayName: input.fullName,
      emailVerified: false,
      disabled: input.status !== "active",
    });
    uid = created.uid;
    const claims = {
      ...(created.customClaims ?? {}),
      admin: true,
      roleIds: input.roleIds,
      ...(input.roleIds.length === 1 ? { roleId: input.roleIds[0] } : {}),
      permissionVersion: 2,
    };
    await auth.setCustomUserClaims(uid, claims);
    const now = FieldValue.serverTimestamp();
    const profile = {
      fullName: input.fullName,
      displayName: input.fullName,
      email,
      phone: input.phone,
      username,
      accountType: input.accountType,
      roleIds: input.roleIds,
      status: input.status,
      isActive: input.status === "active",
      ...(input.accountType === "teacher"
        ? { teacherId: input.teacherId }
        : {}),
      ...(input.employeeId ? { employeeId: input.employeeId.trim() } : {}),
      ...(input.accountType === "staff"
        ? { department: input.department }
        : {}),
      ...(input.designationId ? { designationId: input.designationId } : {}),
      ...(input.joiningDate ? { joiningDate: input.joiningDate } : {}),
      extraPermissions: [],
      deniedPermissions: [],
      mustChangePassword: input.mustChangePassword,
      failedLoginCount: 0,
      lockedUntil: 0,
      createdAt: now,
      updatedAt: now,
      createdBy: authorization.admin.uid,
      lastLoginAt: null,
    };
    await db.runTransaction(async (transaction) => {
      if (input.accountType === "teacher") {
        const links = await transaction.get(
          db.collection("users").where("teacherId", "==", input.teacherId),
        );
        if (!links.empty) throw new Error("teacher-linked");
      }
      const emailRef = db.collection("userEmails").doc(email);
      const usernameRef = db.collection("usernames").doc(username);
      const employeeRef = input.employeeId
        ? db
            .collection("employeeIds")
            .doc(input.employeeId.trim().toLowerCase())
        : null;
      const [emailMapping, usernameMapping, employeeMapping] =
        await Promise.all([
          transaction.get(emailRef),
          transaction.get(usernameRef),
          employeeRef ? transaction.get(employeeRef) : Promise.resolve(null),
        ]);
      if (emailMapping.exists && emailMapping.data()?.uid !== uid)
        throw new Error("email-taken");
      if (usernameMapping.exists && usernameMapping.data()?.uid !== uid)
        throw new Error("username-taken");
      if (employeeMapping?.exists) throw new Error("employee-id-taken");
      if (!emailMapping.exists)
        transaction.create(emailRef, { uid, createdAt: now });
      if (!usernameMapping.exists)
        transaction.create(usernameRef, { uid, createdAt: now });
      if (employeeRef)
        transaction.create(employeeRef, {
          uid,
          employeeId: input.employeeId?.trim(),
          createdAt: now,
        });
      transaction.create(db.collection("users").doc(uid), profile);
    });
    const resetLink = await createPasswordSetupLink(email);
    await sendAdminInvitationEmail({
      to: email,
      name: input.fullName,
      role: roles
        .map((role) => String(role.data()?.name ?? "Staff"))
        .join(", "),
      resetLink,
    });
    await auditAdminAction(authorization.admin, "user.created", uid, {
      email,
      username,
      accountType: input.accountType,
      roleIds: input.roleIds.join(","),
      status: input.status,
    });
    void notify({
      type: "user.access_changed",
      referenceId: uid,
      dedupeKey: `user:created:${uid}`,
      actorUid: authorization.admin.uid,
    });
    return NextResponse.json(
      { created: true, uid, invitationSent: true },
      { status: 201 },
    );
  } catch (error) {
    if (uid) {
      await db
        .collection("users")
        .doc(uid)
        .delete()
        .catch(() => undefined);
      for (const [collection, key] of [
        ["userEmails", email],
        ["usernames", username],
      ] as const) {
        const ref = db.collection(collection).doc(key);
        await db
          .runTransaction(async (transaction) => {
            const mapped = await transaction.get(ref);
            if (mapped.data()?.uid === uid) transaction.delete(ref);
          })
          .catch(() => undefined);
      }
      if (input.employeeId) {
        const ref = db
          .collection("employeeIds")
          .doc(input.employeeId.trim().toLowerCase());
        await db
          .runTransaction(async (transaction) => {
            const reserved = await transaction.get(ref);
            if (reserved.data()?.uid === uid) transaction.delete(ref);
          })
          .catch(() => undefined);
      }
      await auth.deleteUser(uid).catch(() => undefined);
    }
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "";
    if (
      code === "auth/email-already-exists" ||
      (error instanceof Error && error.message === "email-taken")
    )
      return NextResponse.json(
        {
          ok: false,
          message: "An account with this email already exists.",
          errors: { email: "An account with this email already exists." },
        },
        { status: 409 },
      );
    if (error instanceof Error && error.message === "username-taken")
      return NextResponse.json(
        {
          ok: false,
          message: "This username is already taken.",
          errors: { username: "This username is already taken." },
        },
        { status: 409 },
      );
    if (error instanceof Error && error.message === "employee-id-taken")
      return NextResponse.json(
        {
          ok: false,
          message: "That employee ID is already in use.",
          errors: { employeeId: "That employee ID is already in use." },
        },
        { status: 409 },
      );
    if (error instanceof Error && error.message === "teacher-linked")
      return NextResponse.json(
        {
          ok: false,
          message: "This teacher is already linked to a user account.",
          errors: {
            teacherId:
              "This teacher is already linked to another user account.",
          },
        },
        { status: 409 },
      );
    console.error("User account could not be created:", error);
    return NextResponse.json(
      { error: "The account could not be created or invited." },
      { status: 500 },
    );
  }
}
