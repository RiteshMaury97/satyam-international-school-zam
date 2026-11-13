import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getClientIp } from "@/lib/server/request";
import { normalizeUsername } from "@/lib/auth/username-core";
import { usernameSchema, usernameSuggestions } from "@/features/users/username";

export const runtime = "nodejs";

async function isTaken(username: string): Promise<boolean> {
  const db = getFirebaseAdminFirestore();
  const [mapping, exactProfiles, profiles] = await Promise.all([
    db.collection("usernames").doc(username).get(),
    db.collection("users").where("username", "==", username).limit(1).get(),
    db.collection("users").select("username").get(),
  ]);
  return (
    mapping.exists ||
    !exactProfiles.empty ||
    profiles.docs.some(
      (doc) =>
        normalizeUsername(String(doc.get("username") ?? "")) === username,
    )
  );
}

export async function GET(request: NextRequest) {
  const auth = await authorizeAdminPermission("users.manage");
  if ("status" in auth)
    return NextResponse.json({ state: "invalid" }, { status: auth.status });
  const raw = request.nextUrl.searchParams.get("u") ?? "";
  const parsed = usernameSchema.safeParse(raw);
  if (!parsed.success)
    return NextResponse.json({
      state: "invalid",
      message: parsed.error.issues[0]?.message ?? "Enter a valid username.",
    });
  const db = getFirebaseAdminFirestore();
  const hash = createHash("sha256")
    .update(`${auth.admin.uid}:${getClientIp(request)}`)
    .digest("hex")
    .slice(0, 40);
  const limitRef = db.collection("usernameCheckRateLimits").doc(hash);
  const now = Date.now();
  const allowed = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(limitRef);
    const data = snapshot.data();
    const windowStartedAt = Number(data?.windowStartedAt ?? now);
    const count =
      windowStartedAt + 60_000 <= now ? 0 : Number(data?.count ?? 0);
    if (count >= 30) return false;
    transaction.set(limitRef, {
      windowStartedAt: count ? windowStartedAt : now,
      count: count + 1,
      updatedAt: now,
    });
    return true;
  });
  if (!allowed)
    return NextResponse.json(
      {
        state: "invalid",
        message: "Please wait before checking another username.",
      },
      { status: 429 },
    );
  if (!(await isTaken(parsed.data)))
    return NextResponse.json(
      { state: "available" },
      { headers: { "Cache-Control": "no-store" } },
    );
  const candidates = [
    ...new Set([
      ...usernameSuggestions(
        parsed.data.includes(".")
          ? parsed.data.split(".").join(" ")
          : parsed.data,
      ),
      `${parsed.data.slice(0, 19)}1`,
    ]),
  ];
  const suggestions: string[] = [];
  for (const candidate of candidates)
    if (candidate !== parsed.data && !(await isTaken(candidate)))
      suggestions.push(candidate);
  return NextResponse.json(
    { state: "taken", suggestions: suggestions.slice(0, 3) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
