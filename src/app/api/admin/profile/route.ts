import { NextRequest, NextResponse } from "next/server";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { ADMIN_PERMISSION_CATALOG } from "@/lib/admin-permissions";
import { auditAdminAction } from "@/lib/admin-audit";
import { profileUpdateSchema } from "@/features/profile/schema";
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
      return NextResponse.json(
        { error: "Your administrator access is inactive." },
        { status: 403 },
      );
    const db = getFirebaseAdminFirestore();
    const profile =
      (await db.collection("users").doc(session.uid).get()).data() ?? {};
    const roleIds = Array.isArray(profile.roleIds)
      ? profile.roleIds.filter((id): id is string => typeof id === "string")
      : Array.isArray(user.customClaims?.roleIds)
        ? user.customClaims.roleIds.filter(
            (id): id is string => typeof id === "string",
          )
        : typeof user.customClaims?.roleId === "string"
          ? [user.customClaims.roleId]
          : [];
    const roleSnapshots = await Promise.all(
      roleIds.map(async (roleId) => {
        const current = await db.collection("roles").doc(roleId).get();
        return current.exists
          ? current
          : db.collection("adminRoles").doc(roleId).get();
      }),
    );
    const roleNames = roleSnapshots
      .filter((role) => role.exists)
      .map((role) => String(role.data()?.name ?? "Administrator"));
    const teacherId =
      typeof profile.teacherId === "string" ? profile.teacherId : "";
    const teacherSnapshot = teacherId
      ? await db.collection("teachers").doc(teacherId).get()
      : null;
    const teacherData = teacherSnapshot?.data();
    const subjectIds = Array.isArray(teacherData?.subjectIds)
      ? teacherData.subjectIds
          .filter((id): id is string => typeof id === "string")
          .slice(0, 20)
      : [];
    const classIds = Array.isArray(teacherData?.classIds)
      ? teacherData.classIds
          .filter((id): id is string => typeof id === "string")
          .slice(0, 20)
      : [];
    const [subjectSnapshots, classSnapshots, designationSnapshot] =
      await Promise.all([
        Promise.all(
          subjectIds.map((id) => db.collection("subjects").doc(id).get()),
        ),
        Promise.all(
          classIds.map((id) => db.collection("classes").doc(id).get()),
        ),
        typeof profile.designationId === "string"
          ? db.collection("designations").doc(profile.designationId).get()
          : Promise.resolve(null),
      ]);
    return NextResponse.json({
      uid: user.uid,
      email: user.email ?? "",
      displayName: user.displayName ?? "",
      photoURL: user.photoURL ?? "",
      username: String(profile.username ?? ""),
      phone: String(profile.phone ?? "")
        .replace(/\D/g, "")
        .slice(-10),
      gender: String(profile.gender ?? ""),
      dateOfBirth: String(profile.dateOfBirth ?? ""),
      address: String(profile.address ?? ""),
      emergencyContactName: String(profile.emergencyContactName ?? ""),
      emergencyContactPhone: String(profile.emergencyContactPhone ?? "")
        .replace(/\D/g, "")
        .slice(-10),
      status:
        user.disabled || profile.isActive === false ? "Inactive" : "Active",
      designation: String(
        designationSnapshot?.data()?.name ?? profile.designation ?? "",
      ),
      employeeId: String(profile.employeeId ?? ""),
      department: String(profile.department ?? ""),
      joiningDate: String(profile.joiningDate ?? ""),
      teacher: teacherData
        ? {
            name: String(teacherData.name ?? ""),
            subjects: subjectSnapshots
              .filter((item) => item.exists)
              .map((item) => String(item.data()?.name ?? "")),
            classes: classSnapshots
              .filter((item) => item.exists)
              .map((item) => String(item.data()?.name ?? "")),
          }
        : null,
      passwordChangedAt:
        profile.passwordChangedAt?.toDate?.()?.toISOString?.() ?? "",
      createdAt: user.metadata.creationTime ?? "",
      lastSignInAt: user.metadata.lastSignInTime ?? "",
      emailVerified: user.emailVerified,
      disabled: user.disabled,
      mfaEnabled: (user.multiFactor?.enrolledFactors.length ?? 0) > 0,
      googleLinked: user.providerData.some(
        (provider) => provider.providerId === "google.com",
      ),
      roles: roleNames,
      role:
        user.customClaims?.superadmin === true
          ? "Superadmin"
          : roleNames.length
            ? roleNames.join(", ")
            : user.customClaims?.admin === true
              ? "Administrator"
              : "",
      superadmin: user.customClaims?.superadmin === true,
      accessLevel: access.superadmin
        ? "Full access"
        : `${access.permissions.length} section${access.permissions.length === 1 ? "" : "s"}`,
      permissions: access.permissions.map((permission) => ({
        id: permission,
        label:
          ADMIN_PERMISSION_CATALOG.find((item) => item.id === permission)
            ?.label ?? permission,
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
    return NextResponse.json(
      { error: "Your administrator access is inactive." },
      { status: 403 },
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
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success)
    return validationErrorResponse(
      parsed.error,
      "Check your profile details.",
      400,
    );
  const { displayName, photoURL, ...profileFields } = parsed.data;
  try {
    const auth = getFirebaseAdminAuth();
    const db = getFirebaseAdminFirestore();
    const profileRef = db.collection("users").doc(session.uid);
    const [before, currentUser] = await Promise.all([
      profileRef.get(),
      auth.getUser(session.uid),
    ]);
    await auth.updateUser(session.uid, {
      displayName,
      photoURL: photoURL || null,
    });
    await profileRef.set(
      {
        ...profileFields,
        displayName,
        photoURL: photoURL || "",
        updatedAt: new Date(),
      },
      { merge: true },
    );
    const previous = before.data() ?? {};
    const changedFields: string[] = (
      Object.keys(profileFields) as (keyof typeof profileFields)[]
    ).filter(
      (key) => String(previous[key] ?? "") !== String(profileFields[key] ?? ""),
    );
    if (currentUser.displayName !== displayName)
      changedFields.push("displayName");
    if ((currentUser.photoURL ?? "") !== photoURL)
      changedFields.push("photoURL");
    await auditAdminAction(session, "profile.updated", session.uid, {
      changedFields: [...new Set(changedFields)].join(","),
    });
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Administrator profile could not be updated:", error);
    return NextResponse.json(
      { error: "Your profile could not be saved." },
      { status: 500 },
    );
  }
}
