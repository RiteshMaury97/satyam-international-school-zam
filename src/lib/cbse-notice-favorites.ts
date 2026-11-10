import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "__sis_cbse_favorites";

export async function getCbseFavoriteVisitor(): Promise<string> {
  const store = await cookies();
  const current = store.get(COOKIE_NAME)?.value;
  if (current && /^[0-9a-f-]{36}$/i.test(current)) return current;

  const visitorId = randomUUID();
  store.set(COOKIE_NAME, visitorId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return visitorId;
}

export function hashCbseFavoriteVisitor(visitorId: string): string {
  return createHash("sha256").update(visitorId).digest("hex");
}

export function cbseFavoriteDocumentId(
  visitorId: string,
  noticeId: string,
): string {
  return createHash("sha256").update(`${visitorId}:${noticeId}`).digest("hex");
}
