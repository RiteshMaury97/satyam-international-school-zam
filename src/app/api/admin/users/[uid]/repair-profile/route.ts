import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeSuperadmin } from "@/lib/admin-rbac";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";

export async function POST(
  _request: Request,
  context: { params: Promise<{ uid: string }> },
) {
  const auth = await authorizeSuperadmin();
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { uid } = await context.params;
  try {
    const user = await getFirebaseAdminAuth().getUser(uid);
    if (
      user.customClaims?.admin !== true &&
      user.customClaims?.superadmin !== true
    )
      return NextResponse.json(
        { error: "This account does not have an administrator claim." },
        { status: 409 },
      );
    const ref = getFirebaseAdminFirestore().collection("users").doc(uid);
    await getFirebaseAdminFirestore().runTransaction(async (transaction) => {
      const existing = await transaction.get(ref);
      if (existing.exists) throw new Error("profile-exists");
      transaction.create(ref, {
        fullName: user.displayName ?? "",
        displayName: user.displayName ?? "",
        email: user.email ?? "",
        username: "",
        accountType: "admin",
        roleIds: Array.isArray(user.customClaims?.roleIds)
          ? user.customClaims.roleIds
          : [],
        status: user.disabled ? "inactive" : "active",
        isActive: !user.disabled,
        failedLoginCount: 0,
        lockedUntil: 0,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        repairedBy: auth.admin.uid,
      });
    });
    await auditAdminAction(auth.admin, "user.profile_repaired", uid, {
      email: user.email ?? "",
    });
    return NextResponse.json({ repaired: true });
  } catch (error) {
    if (error instanceof Error && error.message === "profile-exists")
      return NextResponse.json(
        { error: "This user profile already exists." },
        { status: 409 },
      );
    console.error("Missing user profile could not be repaired:", error);
    return NextResponse.json(
      { error: "The missing user profile could not be repaired." },
      { status: 500 },
    );
  }
}
