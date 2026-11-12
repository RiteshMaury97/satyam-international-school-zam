import "server-only";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
export type AdminSecuritySettings = {
  idleTimeoutMs: number;
  absoluteTimeoutMs: number;
  maxSessions: number;
  otpExpiryMs: number;
  failedLoginThreshold: number;
  logRetentionDays: number;
  googleLoginEnabled: boolean;
};
export const DEFAULT_ADMIN_SECURITY_SETTINGS: AdminSecuritySettings = {
  idleTimeoutMs: 30 * 60_000,
  absoluteTimeoutMs: 12 * 60 * 60_000,
  maxSessions: 3,
  otpExpiryMs: 10 * 60_000,
  failedLoginThreshold: 5,
  logRetentionDays: 365,
  googleLoginEnabled: true,
};
export async function getAdminSecuritySettings(): Promise<AdminSecuritySettings> {
  try {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("adminSecuritySettings")
      .doc("security")
      .get();
    const data = snapshot.data() ?? {};
    return {
      idleTimeoutMs: numberOr(
        data.idleTimeoutMs,
        Number(process.env.ADMIN_SESSION_IDLE_MS) ||
          DEFAULT_ADMIN_SECURITY_SETTINGS.idleTimeoutMs,
        5 * 60_000,
        4 * 60 * 60_000,
      ),
      absoluteTimeoutMs: numberOr(
        data.absoluteTimeoutMs,
        Number(process.env.ADMIN_SESSION_ABSOLUTE_MS) ||
          DEFAULT_ADMIN_SECURITY_SETTINGS.absoluteTimeoutMs,
        60 * 60_000,
        24 * 60 * 60_000,
      ),
      maxSessions: numberOr(
        data.maxSessions,
        Number(process.env.ADMIN_SESSION_MAX_CONCURRENT) || 3,
        1,
        10,
      ),
      otpExpiryMs: numberOr(
        data.otpExpiryMs,
        DEFAULT_ADMIN_SECURITY_SETTINGS.otpExpiryMs,
        2 * 60_000,
        30 * 60_000,
      ),
      failedLoginThreshold: numberOr(data.failedLoginThreshold, 5, 3, 20),
      logRetentionDays: numberOr(
        data.logRetentionDays,
        Number(process.env.ACTIVITY_RETENTION_DAYS) || 365,
        30,
        3650,
      ),
      googleLoginEnabled: data.googleLoginEnabled !== false,
    };
  } catch {
    return DEFAULT_ADMIN_SECURITY_SETTINGS;
  }
}
function numberOr(
  value: unknown,
  fallback: number,
  minimum: number,
  maximum: number,
) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(maximum, Math.max(minimum, Math.floor(value)))
    : fallback;
}
