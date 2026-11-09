import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getFirebaseAdminAuth } from "@/lib/firebase-admin";

export const ADMIN_SESSION_COOKIE = "__sis_admin_session";
const SESSION_MAX_AGE = 5 * 24 * 60 * 60 * 1000;

export type AdminSession = {
  uid: string;
  email: string | undefined;
  superadmin: boolean;
  roleId: string | null;
};

export const verifyAdminSession = cache(
  async (): Promise<AdminSession | null> => {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!sessionCookie) return null;

    try {
      const decoded = await getFirebaseAdminAuth().verifySessionCookie(
        sessionCookie,
        true,
      );
      const superadmin = decoded.superadmin === true;
      if (decoded.admin !== true && !superadmin) return null;
      return {
        uid: decoded.uid,
        email: decoded.email,
        superadmin,
        roleId: typeof decoded.roleId === "string" ? decoded.roleId : null,
      };
    } catch {
      return null;
    }
  },
);

export function getAdminSessionMaxAge(): number {
  return SESSION_MAX_AGE;
}
