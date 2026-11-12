import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import type { AdminSession } from "@/lib/admin-auth";
import { getClientIp } from "@/lib/server/request";

export type ActivityInput = {
  actor?: AdminSession | null;
  actorUsername?: string;
  category:
    | "auth"
    | "session"
    | "user"
    | "role"
    | "content"
    | "submission"
    | "settings"
    | "upload"
    | "security";
  action: string;
  targetType?: string;
  targetId?: string;
  summary: string;
  status?: "success" | "failure";
  request?: Request;
  sessionId?: string;
  metadata?: Record<string, string | number | boolean | null>;
};

export async function logActivity(input: ActivityInput): Promise<void> {
  try {
    const request = input.request;
    const uid = input.actor?.uid;
    let username = input.actorUsername ?? "";
    let roleIds: string[] = [];
    if (uid) {
      const profile = await getFirebaseAdminFirestore()
        .collection("users")
        .doc(uid)
        .get();
      username = username || String(profile.data()?.username ?? "");
      const savedRoles: unknown = profile.data()?.roleIds;
      roleIds = Array.isArray(savedRoles)
        ? savedRoles.filter(
            (role: unknown): role is string => typeof role === "string",
          )
        : [];
    }
    const safeMetadata = Object.fromEntries(
      Object.entries(input.metadata ?? {})
        .filter(
          ([key, value]) =>
            !/(password|otp|token|secret|email)/i.test(key) &&
            (typeof value === "string" ||
              typeof value === "number" ||
              typeof value === "boolean" ||
              value === null),
        )
        .slice(0, 12),
    );
    await getFirebaseAdminFirestore()
      .collection("activityLogs")
      .add({
        actorUid: uid ?? null,
        actorUsername: username.slice(0, 30),
        actorRoleIds: roleIds.slice(0, 20),
        category: input.category,
        action: input.action.slice(0, 100),
        targetType: (input.targetType ?? "").slice(0, 80),
        targetId: (input.targetId ?? "").slice(0, 180),
        summary: input.summary.slice(0, 240),
        ip: request ? getClientIp(request).slice(0, 80) : "",
        userAgent: request?.headers.get("user-agent")?.slice(0, 300) ?? "",
        sessionId: input.sessionId ?? null,
        status: input.status ?? "success",
        metadata: safeMetadata,
        createdAt: FieldValue.serverTimestamp(),
      });
  } catch (error) {
    console.error(
      "Activity log write failed.",
      error instanceof Error ? error.name : "unknown",
    );
  }
}
