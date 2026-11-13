import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { z } from "zod";

const schema = z
  .object({ uids: z.array(z.string().trim().min(1).max(128)).min(1).max(100) })
  .strict();
export async function POST(request: NextRequest) {
  const authorization = await authorizeAdminPermission("users.manage");
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose valid user accounts." },
      { status: 400 },
    );
  const db = getFirebaseAdminFirestore();
  const auth = getFirebaseAdminAuth();
  const uids = [...new Set(parsed.data.uids)];
  const outcomes = await Promise.allSettled(
    uids.map(async (uid) => {
      if (uid === authorization.admin.uid)
        throw new Error("Cannot deactivate your own account.");
      const [user, profile] = await Promise.all([
        auth.getUser(uid),
        db.collection("users").doc(uid).get(),
      ]);
      if (!profile.exists) throw new Error("User profile is missing.");
      if (
        user.customClaims?.superadmin === true &&
        !authorization.admin.superadmin
      )
        throw new Error("Only a superadmin can change this account.");
      await auth.updateUser(uid, { disabled: true });
      try {
        await db.collection("users").doc(uid).set(
          {
            isActive: false,
            status: "inactive",
            updatedAt: FieldValue.serverTimestamp(),
            updatedBy: authorization.admin.uid,
          },
          { merge: true },
        );
      } catch (error) {
        await auth
          .updateUser(uid, { disabled: user.disabled })
          .catch(() => undefined);
        throw error;
      }
      await auth.revokeRefreshTokens(uid);
      await auditAdminAction(authorization.admin, "user.deactivated", uid, {
        bulk: true,
      });
      return uid;
    }),
  );
  const succeeded = outcomes.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : [],
  );
  const failed = outcomes.flatMap((result, index) =>
    result.status === "rejected"
      ? [
          {
            uid: uids[index],
            error:
              result.reason instanceof Error
                ? result.reason.message
                : "Action failed.",
          },
        ]
      : [],
  );
  return NextResponse.json(
    { succeeded, failed },
    { status: failed.length ? 207 : 200 },
  );
}
