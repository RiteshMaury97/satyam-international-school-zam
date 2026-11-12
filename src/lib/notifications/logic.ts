import { createHash } from "node:crypto";
import type { NotificationTypeKey } from "./registry.ts";

export type RecipientCandidate = {
  uid: string;
  permissions: readonly string[];
  active: boolean;
  disabled?: boolean;
  prefs?: Record<string, boolean>;
  roleIds?: string[];
  restrictedClassB?: boolean;
};
export function filterNotificationRecipients(
  candidates: readonly RecipientCandidate[],
  permission: string,
  actorUid?: string,
) {
  const unique = new Map<string, RecipientCandidate>();
  for (const user of candidates) {
    if (
      !user.uid ||
      user.uid === actorUid ||
      !user.active ||
      user.disabled ||
      !user.permissions.includes(permission)
    )
      continue;
    unique.set(user.uid, user);
  }
  return [...unique.values()];
}
export const notificationDedupeId = (
  type: NotificationTypeKey,
  dedupeKey: string,
) =>
  createHash("sha256")
    .update(`${type}:${dedupeKey}`)
    .digest("hex")
    .slice(0, 40);
