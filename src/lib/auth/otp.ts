import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getAdminSecuritySettings } from "@/lib/auth/settings";
import { createOtp, hashOtp, OTP_MAX_ATTEMPTS, OTP_MAX_RESENDS, OTP_RESEND_COOLDOWN_MS } from "@/lib/auth/security-core";
export { compareOtpHash, createOtp, hashOtp } from "@/lib/auth/security-core";

const COLLECTION = "authChallenges";
const OTP_MS = 10 * 60_000;
export async function invalidateUserChallenges(uid: string, exceptId?: string) {
  const db = getFirebaseAdminFirestore();
  const records = await db.collection(COLLECTION).where("uid", "==", uid).get();
  const batch = db.batch();
  let deleted = 0;
  for (const record of records.docs)
    if (record.id !== exceptId) { batch.delete(record.ref); deleted += 1; }
  if (deleted) await batch.commit();
}
export async function createLoginChallenge(input: {
  uid: string;
  email: string;
  ip: string;
  userAgent: string;
  method?: "username" | "email" | "google";
}) {
  const db = getFirebaseAdminFirestore();
  await invalidateUserChallenges(input.uid);
  const code = createOtp();
  const ref = db.collection(COLLECTION).doc();
  const now = Date.now();
  const settings = await getAdminSecuritySettings();
  await ref.create({
    uid: input.uid,
    otpHash: hashOtp(ref.id, code),
    email: input.email,
    ip: input.ip.slice(0, 80),
    userAgent: input.userAgent.slice(0, 300),
    method: input.method ?? "username",
    attempts: 0,
    resends: 0,
    createdAt: now,
    expiresAt: now + settings.otpExpiryMs,
    lastSentAt: now,
    used: false,
  });
  return { id: ref.id, code, expiresAt: now + settings.otpExpiryMs };
}
export const otpLimits = {
  OTP_MS,
  RESEND_MS: OTP_RESEND_COOLDOWN_MS,
  MAX_RESENDS: OTP_MAX_RESENDS,
  MAX_ATTEMPTS: OTP_MAX_ATTEMPTS,
} as const;
export { FieldValue };
