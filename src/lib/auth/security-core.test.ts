import test from "node:test";
import assert from "node:assert/strict";
import {
  canResendOtp,
  compareOtpHash,
  createOtp,
  hashOtp,
  isAllowedPassword,
  isOtpChallengeId,
  isOtpChallengeUsable,
  isSessionRecordActive,
} from "./security-core.ts";
import {
  isValidUsername,
  classifyLoginIdentifier,
  genericAuthError,
  loginRateLimitKey,
  normalizeEmail,
  normalizeUsername,
  reserveEmailTransaction,
  reserveUsernameTransaction,
} from "./username-core.ts";

test("OTP is six digits and stores a keyed hash that verifies in constant-time helper", () => {
  const code = createOtp();
  const challengeId = "challenge-123";
  const secret = "a".repeat(48);
  assert.match(code, /^\d{6}$/);
  assert.notEqual(hashOtp(challengeId, code, secret), code);
  assert.equal(
    compareOtpHash(
      hashOtp(challengeId, code, secret),
      challengeId,
      code,
      secret,
    ),
    true,
  );
  assert.equal(
    compareOtpHash(
      hashOtp(challengeId, code, secret),
      challengeId,
      "000000",
      secret,
    ),
    code === "000000",
  );
});
test("Firestore-generated OTP challenge IDs accept mixed-case alphanumeric IDs", () => {
  assert.equal(isOtpChallengeId("w4t6C6OIkSr3waT9iRvb"), true);
  assert.equal(isOtpChallengeId("../invalid-challenge-id"), false);
});
test("OTP expiry, attempt and resend caps are enforced", () => {
  const now = 100_000;
  const challenge = {
    expiresAt: now + 1_000,
    attempts: 0,
    lastSentAt: now - 60_000,
    resends: 0,
  };
  assert.equal(isOtpChallengeUsable(challenge, now), true);
  assert.equal(isOtpChallengeUsable({ ...challenge, attempts: 5 }, now), false);
  assert.equal(isOtpChallengeUsable(challenge, now + 1_000), false);
  assert.equal(canResendOtp(challenge, now), true);
  assert.equal(
    canResendOtp({ ...challenge, lastSentAt: now - 1_000 }, now),
    false,
  );
  assert.equal(canResendOtp({ ...challenge, resends: 3 }, now), false);
});
test("session validation requires an active, MFA verified record", () => {
  const session = {
    uid: "u1",
    expiresAt: 20_000,
    idleExpiresAt: 15_000,
    mfaVerifiedAt: 1,
  };
  assert.equal(isSessionRecordActive(session, "u1", 10_000), true);
  assert.equal(
    isSessionRecordActive({ ...session, revokedAt: 2 }, "u1", 10_000),
    false,
  );
  assert.equal(
    isSessionRecordActive({ ...session, mfaVerifiedAt: null }, "u1", 10_000),
    false,
  );
  assert.equal(isSessionRecordActive(session, "u1", 16_000), false);
});
test("username normalization and password policy reject unsafe values", () => {
  assert.equal(normalizeUsername("  John.Doe "), "john.doe");
  assert.equal(isValidUsername("john.doe-1"), true);
  assert.equal(isValidUsername("bad name"), false);
  assert.equal(isAllowedPassword("long-uncommon-passphrase"), true);
  assert.equal(isAllowedPassword("password1234"), false);
  assert.equal(isAllowedPassword("short"), false);
});
test("username reservation rejects a competing UID in the transaction", async () => {
  let owner: string | undefined;
  let writes = 0;
  const transaction = {
    getUid: async () => owner,
    createMapping: () => {
      writes += 1;
      owner = "uid-a";
    },
  };
  await reserveUsernameTransaction("staff.one", "uid-a", transaction);
  assert.equal(writes, 1);
  await reserveUsernameTransaction("staff.one", "uid-a", transaction);
  assert.equal(writes, 1);
  await assert.rejects(
    () => reserveUsernameTransaction("staff.one", "uid-b", transaction),
    /username-taken/,
  );
});
test("login identifier classification and email normalization are consistent", () => {
  assert.equal(classifyLoginIdentifier("  STAFF.One "), "username");
  assert.equal(classifyLoginIdentifier("  Staff@School.IN "), "email");
  assert.equal(normalizeEmail(" Staff+tag@School.IN "), "staff+tag@school.in");
  assert.notEqual(normalizeEmail("first.last@gmail.com"), normalizeEmail("firstlast@gmail.com"));
});
test("email index reservation rejects duplicate email owners", async () => {
  let owner: string | undefined;
  const transaction = { getUid: async () => owner, createMapping: () => { owner = "uid-a"; } };
  await reserveEmailTransaction("staff@school.in", "uid-a", transaction);
  await assert.rejects(() => reserveEmailTransaction("staff@school.in", "uid-b", transaction), /email-taken/);
});
test("login failure message is identical for credential, account, captcha, and lock failures", () => {
  const messages = ["wrong-password", "unknown-account", "inactive", "locked", "captcha", "google"].map(genericAuthError);
  assert.equal(new Set(messages).size, 1);
  assert.equal(messages[0], "Invalid credentials");
});
test("username and email attempts resolve to a shared per-account rate key", () => {
  const usernameKey = loginRateLimitKey("staff.one", "uid-123");
  const emailKey = loginRateLimitKey("staff@school.in", "uid-123");
  assert.equal(usernameKey, emailKey);
  assert.notEqual(loginRateLimitKey("staff.one"), loginRateLimitKey("staff@school.in"));
});
