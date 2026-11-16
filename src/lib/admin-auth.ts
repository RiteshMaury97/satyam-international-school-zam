import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { getAdminSecuritySettings } from "@/lib/auth/settings";
import { isSessionRecordActive } from "@/lib/auth/security-core";

export const ADMIN_SESSION_COOKIE = "__Host-sis_admin_session";
export const ADMIN_SESSION_ID_COOKIE = "__Host-sis_admin_session_id";
const SESSION_MAX_AGE =
  Number(process.env.ADMIN_SESSION_ABSOLUTE_MS) || 12 * 60 * 60 * 1000;

export type AdminSession = {
  uid: string;
  email: string | undefined;
  superadmin: boolean;
  roleId: string | null;
  sessionId?: string;
  username?: string;
  displayName?: string;
  mustChangePassword?: boolean;
};

export const verifyAdminSession = cache(
  async (): Promise<AdminSession | null> => {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const sessionId = cookieStore.get(ADMIN_SESSION_ID_COOKIE)?.value;
    if (!sessionCookie || !sessionId) return null;

    try {
      const decoded = await getFirebaseAdminAuth().verifySessionCookie(
        sessionCookie,
        true,
      );
      const superadmin = decoded.superadmin === true;
      if (decoded.admin !== true && !superadmin) return null;
      const db = getFirebaseAdminFirestore();
      const sessionRef = db.collection("adminSessions").doc(sessionId);
      const sessionSnapshot = await sessionRef.get();
      const sessionData = sessionSnapshot.data();
      const now = Date.now();
      const settings = await getAdminSecuritySettings();
      if (
        !sessionData ||
        !isSessionRecordActive(
          {
            uid: sessionData.uid,
            revokedAt: sessionData.revokedAt,
            mfaVerifiedAt: sessionData.mfaVerifiedAt,
            expiresAt: Number(sessionData.expiresAt ?? 0),
            idleExpiresAt: Number(sessionData.idleExpiresAt ?? 0),
          },
          decoded.uid,
          now,
        )
      )
        return null;
      const [authUser, profileSnapshot] = await Promise.all([
        getFirebaseAdminAuth()
          .getUser(decoded.uid)
          .catch(() => null),
        db.collection("users").doc(decoded.uid).get(),
      ]);
      const profile = profileSnapshot.data();
      if (
        !authUser ||
        authUser.disabled ||
        !profileSnapshot.exists ||
        profile?.isActive !== true
      )
        return null;
      if (now - Number(sessionData.lastActiveAt ?? 0) > 60_000) {
        await sessionRef
          .update({
            lastActiveAt: now,
            idleExpiresAt: Math.min(
              now + settings.idleTimeoutMs,
              Number(sessionData.expiresAt),
            ),
          })
          .catch(() => undefined);
      }
      return {
        uid: decoded.uid,
        email: decoded.email,
        superadmin,
        roleId: typeof decoded.roleId === "string" ? decoded.roleId : null,
        sessionId,
        username:
          typeof profile?.username === "string" ? profile.username : undefined,
        displayName:
          typeof profile?.displayName === "string" && profile.displayName.trim()
            ? profile.displayName.trim()
            : typeof authUser.displayName === "string" && authUser.displayName.trim()
              ? authUser.displayName.trim()
              : undefined,
        mustChangePassword: profile?.mustChangePassword === true,
      };
    } catch {
      return null;
    }
  },
);

export function getAdminSessionMaxAge(): number {
  return SESSION_MAX_AGE;
}
