import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

const JSON_BODY_LIMIT = 100 * 1024;
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 10;
const GOOGLE_FAILURE_LIMIT = 5;
const GOOGLE_LOCKOUT_MS = 15 * 60 * 1000;

export function safeEqual(left: string, right: string): boolean {
  const leftDigest = createHash("sha256").update(left).digest();
  const rightDigest = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftDigest, rightDigest);
}

/** Read small JSON payloads with a hard streaming limit, even when Content-Length is absent. */
export async function readBoundedJson(request: Request): Promise<unknown> {
  const type = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!type.includes("application/json")) throw new Error("content-type");

  const statedLength = Number(request.headers.get("content-length") ?? 0);
  if (statedLength > JSON_BODY_LIMIT) throw new Error("too-large");
  if (!request.body) throw new Error("invalid-json");

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > JSON_BODY_LIMIT) {
        await reader.cancel();
        throw new Error("too-large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  try {
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch (error) {
    if (error instanceof Error && error.message === "too-large") throw error;
    throw new Error("invalid-json");
  }
}

/** Durable per-IP login throttle shared across server instances. */
export async function consumeAdminAuthAttempt(
  ip: string,
  identifier?: string,
): Promise<boolean> {
  const db = getFirebaseAdminFirestore();
  const keys = [ip, ...(identifier ? [`identifier:${identifier}`] : [])].map(
    (value) => createHash("sha256").update(value).digest("hex"),
  );
  const refs = keys.map((key) => db.collection("adminAuthRateLimits").doc(key));
  const now = Date.now();

  return db.runTransaction(async (transaction) => {
    const snapshots = await Promise.all(
      refs.map((ref) => transaction.get(ref)),
    );
    const next = snapshots.map((snapshot) => {
      const data = snapshot.data();
      const windowStart = Number(data?.windowStart ?? 0);
      const attempts =
        now - windowStart < AUTH_WINDOW_MS ? Number(data?.attempts ?? 0) : 0;
      return {
        windowStart: attempts === 0 ? now : windowStart,
        attempts: attempts + 1,
        blocked: attempts >= AUTH_MAX_ATTEMPTS,
      };
    });
    if (next.some((entry) => entry.blocked)) return false;
    next.forEach((entry, index) =>
      transaction.set(refs[index], {
        windowStart: entry.windowStart,
        attempts: entry.attempts,
        updatedAt: now,
      }),
    );
    return true;
  });
}

function googleRateLimitRef(key: string) {
  const digest = createHash("sha256").update(key).digest("hex");
  return getFirebaseAdminFirestore()
    .collection("adminGoogleAuthFailures")
    .doc(digest);
}

/** Check temporary Google sign-in lockouts by source IP and (when known) account email. */
export async function isGoogleAuthLocked(
  ip: string,
  email?: string,
): Promise<boolean> {
  const refs = [
    googleRateLimitRef(`ip:${ip}`),
    ...(email ? [googleRateLimitRef(`email:${email}`)] : []),
  ];
  const snapshots = await Promise.all(refs.map((ref) => ref.get()));
  const now = Date.now();
  return snapshots.some(
    (snapshot) => Number(snapshot.data()?.lockedUntil ?? 0) > now,
  );
}

/** Count failed Google attempts and apply a shared 15 minute lockout after five failures. */
export async function recordGoogleAuthFailure(
  ip: string,
  email?: string,
): Promise<void> {
  const db = getFirebaseAdminFirestore();
  const refs = [
    googleRateLimitRef(`ip:${ip}`),
    ...(email ? [googleRateLimitRef(`email:${email}`)] : []),
  ];
  const now = Date.now();
  await db.runTransaction(async (transaction) => {
    const snapshots = await Promise.all(
      refs.map((ref) => transaction.get(ref)),
    );
    snapshots.forEach((snapshot, index) => {
      const data = snapshot.data() ?? {};
      const failures =
        Number(data.windowStart ?? 0) + GOOGLE_LOCKOUT_MS > now
          ? Number(data.failures ?? 0)
          : 0;
      const nextFailures = failures + 1;
      transaction.set(
        refs[index],
        {
          windowStart: failures === 0 ? now : Number(data.windowStart ?? now),
          failures: nextFailures,
          lockedUntil:
            nextFailures >= GOOGLE_FAILURE_LIMIT ? now + GOOGLE_LOCKOUT_MS : 0,
          updatedAt: now,
        },
        { merge: true },
      );
    });
  });
}

export async function clearGoogleAuthFailures(
  ip: string,
  email: string,
): Promise<void> {
  const refs = [
    googleRateLimitRef(`ip:${ip}`),
    googleRateLimitRef(`email:${email}`),
  ];
  await Promise.all(refs.map((ref) => ref.delete()));
}
