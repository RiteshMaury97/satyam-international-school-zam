import "server-only";
import { cookies } from "next/headers";
import { getFirebaseAdminAuth } from "@/lib/firebase-admin";

export const ADMIN_SESSION_COOKIE = "__sis_admin_session";
const SESSION_MAX_AGE = 5 * 24 * 60 * 60 * 1000;

export async function verifyAdminSession(): Promise<{ uid: string; email: string | undefined } | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!sessionCookie) return null;

  try {
    const decoded = await getFirebaseAdminAuth().verifySessionCookie(sessionCookie, true);
    if (decoded.admin !== true) return null;
    return { uid: decoded.uid, email: decoded.email };
  } catch {
    return null;
  }
}

export function getAdminSessionMaxAge(): number {
  return SESSION_MAX_AGE;
}
