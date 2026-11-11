import "server-only";

import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";

export function getClientIp(request: NextRequest): string {
  // Optional trusted platform header hook. Enable only when the host guarantees it.
  // return request.headers.get("cf-connecting-ip")?.trim() || "unknown";

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  // The first forwarded entry may be client-supplied; use the last proxy-appended entry.
  return (
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "unknown"
  );
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}
