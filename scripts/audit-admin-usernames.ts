import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "../src/lib/firebase-admin";
import { normalizeUsername } from "../src/lib/auth/username-core";
import { usernameSchema } from "../src/features/users/username";

type AuditRow = {
  issue: string;
  uid: string;
  username: string;
  detail: string;
};
function csv(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

async function main() {
  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const authUsers: Awaited<ReturnType<typeof auth.listUsers>>["users"] = [];
  let token: string | undefined;
  do {
    const page = await auth.listUsers(1000, token);
    authUsers.push(
      ...page.users.filter(
        (user) =>
          user.customClaims?.admin === true ||
          user.customClaims?.superadmin === true,
      ),
    );
    token = page.pageToken;
  } while (token);

  const [profileSnapshots, mappingSnapshots, primaryRoles, legacyRoles] = await Promise.all([
    db.collection("users").get(),
    db.collection("usernames").get(),
    db.collection("roles").get(),
    db.collection("adminRoles").get(),
  ]);
  const profiles = new Map(
    profileSnapshots.docs.map((doc) => [doc.id, doc.data()]),
  );
  const mappings = new Map(
    mappingSnapshots.docs.map((doc) => [doc.id, String(doc.data().uid ?? "")]),
  );
  const admins = new Map(authUsers.map((user) => [user.uid, user]));
  const rows: AuditRow[] = [];
  const normalizedOwners = new Map<string, string[]>();

  for (const user of authUsers) {
    const profile = profiles.get(user.uid);
    const username = String(profile?.username ?? "");
    if (!username) {
      rows.push({
        issue: "missing_username",
        uid: user.uid,
        username: "",
        detail: user.email ?? "No email",
      });
      continue;
    }
  }

  for (const [uid, profile] of profiles) {
    const username = String(profile.username ?? "");
    if (!username) continue;
    const normalized = normalizeUsername(username);
    normalizedOwners.set(normalized, [
      ...(normalizedOwners.get(normalized) ?? []),
      uid,
    ]);
    const valid = usernameSchema.safeParse(username);
    const validationMessage = valid.success
      ? ""
      : (valid.error.issues[0]?.message ?? "Invalid username");
    if (username !== normalized || !valid.success)
      rows.push({
        issue: "malformed_or_non_normalized",
        uid,
        username,
        detail:
          username !== normalized
            ? "Stored value is not normalized"
            : validationMessage,
      });
    if (mappings.get(normalized) !== uid)
      rows.push({
        issue: "profile_without_matching_mapping",
        uid,
        username,
        detail: mappings.has(normalized)
          ? `Mapping points to ${mappings.get(normalized)}`
          : "No mapping document",
      });
  }

  for (const [username, uids] of normalizedOwners)
    if (uids.length > 1)
      rows.push({
        issue: "duplicate_normalized_username",
        uid: uids.join("|"),
        username,
        detail: `${uids.length} Auth admin profiles normalize to the same value`,
      });
  for (const [username, uid] of mappings) {
    if (!profiles.has(uid))
      rows.push({
        issue: "mapping_to_missing_user",
        uid,
        username,
        detail: "No matching users/{uid} profile",
      });
    else if (!admins.has(uid))
      rows.push({
        issue: "mapping_to_missing_auth_admin",
        uid,
        username,
        detail: "Profile has no matching Auth admin account",
      });
    const profile = profiles.get(uid);
    if (
      profile &&
      normalizeUsername(String(profile.username ?? "")) !== username
    )
      rows.push({
        issue: "mapping_profile_disagreement",
        uid,
        username,
        detail: `Profile stores ${String(profile.username ?? "(missing username)")}`,
      });
  }

  const primaryRoleIds = new Set(primaryRoles.docs.map((role) => role.id));
  const legacyOnlyRoles = legacyRoles.docs.filter((role) => !primaryRoleIds.has(role.id));

  const headers = ["issue", "uid", "username", "detail"];
  console.info(headers.join(","));
  for (const role of legacyOnlyRoles)
    console.info(["legacy_role_not_in_roles", role.id, String(role.get("name") ?? ""), "Report only; no migration performed"].map(csv).join(","));
  for (const row of rows)
    console.info(
      [row.issue, row.uid, row.username, row.detail].map(csv).join(","),
    );
  console.info(
    `Audit complete. Auth admin users=${authUsers.length}; profiles=${profileSnapshots.size}; mappings=${mappingSnapshots.size}; findings=${rows.length}. No data was modified.`,
  );
}
main().catch((error: unknown) => {
  console.error(
    "Username audit failed.",
    error instanceof Error ? error.message : "unknown",
  );
  process.exitCode = 1;
});
