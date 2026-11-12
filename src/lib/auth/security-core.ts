import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_MAX_RESENDS = 3;
export const OTP_RESEND_COOLDOWN_MS = 60_000;
export function isOtpChallengeId(value: string): boolean {
  return /^[A-Za-z0-9_-]{20,40}$/.test(value);
}
export function createOtp(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}
export function hashOtp(
  challengeId: string,
  code: string,
  secret = process.env.OTP_PEPPER ?? "",
): string {
  if (secret.length < 32) throw new Error("OTP service is not configured.");
  return createHmac("sha256", secret)
    .update(`${challengeId}:${code}`)
    .digest("hex");
}
export function compareOtpHash(
  expected: string,
  challengeId: string,
  code: string,
  secret?: string,
): boolean {
  const actual = Buffer.from(hashOtp(challengeId, code, secret), "hex");
  const saved = Buffer.from(expected, "hex");
  return saved.length === actual.length && timingSafeEqual(saved, actual);
}
export function isOtpChallengeUsable(
  value: { used?: boolean; expiresAt: number; attempts: number },
  now: number,
  maxAttempts = OTP_MAX_ATTEMPTS,
): boolean {
  return !value.used && value.expiresAt > now && value.attempts < maxAttempts;
}
export function canResendOtp(
  value: {
    used?: boolean;
    expiresAt: number;
    lastSentAt: number;
    resends: number;
  },
  now: number,
  maxResends = OTP_MAX_RESENDS,
): boolean {
  return (
    !value.used &&
    value.expiresAt > now &&
    value.resends < maxResends &&
    now - value.lastSentAt >= OTP_RESEND_COOLDOWN_MS
  );
}
export function isSessionRecordActive(
  value: {
    uid?: string;
    revokedAt?: unknown;
    expiresAt: number;
    idleExpiresAt: number;
    mfaVerifiedAt?: unknown;
  },
  uid: string,
  now: number,
): boolean {
  return (
    value.uid === uid &&
    !value.revokedAt &&
    Boolean(value.mfaVerifiedAt) &&
    value.expiresAt > now &&
    value.idleExpiresAt > now
  );
}
export function isAllowedPassword(password: string): boolean {
  const common = new Set([
    "password1234",
    "password123456",
    "qwerty123456",
    "admin123456",
    "welcome12345",
    "changeme1234",
    "letmein123456",
    "iloveyou12345",
    "abc123456789",
    "school123456",
    "satyam123456",
  ]);
  return (
    password.length >= 12 &&
    password.length <= 128 &&
    !common.has(password.toLowerCase())
  );
}
