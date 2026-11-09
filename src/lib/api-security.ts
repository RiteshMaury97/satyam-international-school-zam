import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

const JSON_BODY_LIMIT = 100 * 1024;
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 10;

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
export async function consumeAdminAuthAttempt(ip: string): Promise<boolean> {
  const key = createHash("sha256").update(ip).digest("hex");
  const db = getFirebaseAdminFirestore();
  const ref = db.collection("adminAuthRateLimits").doc(key);
  const now = Date.now();

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.data();
    const windowStart = Number(data?.windowStart ?? 0);
    const attempts =
      now - windowStart < AUTH_WINDOW_MS ? Number(data?.attempts ?? 0) : 0;
    if (attempts >= AUTH_MAX_ATTEMPTS) return false;
    transaction.set(ref, {
      windowStart: attempts === 0 ? now : windowStart,
      attempts: attempts + 1,
      updatedAt: now,
    });
    return true;
  });
}
