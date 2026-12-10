import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import {
  SYSTEM_ROLE_DEFAULTS,
  normalizePermissions,
} from "../src/lib/permissions";

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} before running the RBAC migration.`);
  return value;
}

const projectId = required("FIREBASE_ADMIN_PROJECT_ID");
const clientEmail = required("FIREBASE_ADMIN_CLIENT_EMAIL");
const privateKey = required("FIREBASE_ADMIN_PRIVATE_KEY").replace(/\\n/g, "\n");
const applyChanges = process.env.APPLY_ADMIN_RBAC_MIGRATION === "true";
const app =
  getApps()[0] ??
  initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const auth = getAuth(app);
const db = getFirestore(app);

async function migrate() {
  let rolesCreated = 0;
  let rolesUpdated = 0;
  let usersUpdated = 0;
  let pageToken: string | undefined;
  const legacyRoles = await db.collection("adminRoles").get();

  // Built-ins are available for future assignment. Existing accounts are never
  // assigned a built-in role automatically.
  for (const [key, role] of Object.entries(SYSTEM_ROLE_DEFAULTS)) {
    if (key === "super_admin") continue;
    const ref = db.collection("roles").doc(key);
    const existing = await ref.get();
    if (existing.exists) {
      const current = normalizePermissions(existing.data()?.permissions);
      const merged = [...new Set([...current, ...role.permissions])];
      const hostScopeNeedsUpdate =
        key === "meeting_host" &&
        existing.data()?.restrictAssignedCreated !== true;
      if (merged.length !== current.length || hostScopeNeedsUpdate) {
        rolesUpdated += 1;
        process.stdout.write(
          `Would update system role ${key}: add ${merged.length - current.length} permissions${hostScopeNeedsUpdate ? ", enable assigned-only Class B scope" : ""}.\n`,
        );
        if (applyChanges)
          await ref.update({
            permissions: merged,
            ...(hostScopeNeedsUpdate ? { restrictAssignedCreated: true } : {}),
            updatedAt: FieldValue.serverTimestamp(),
          });
      }
      continue;
    }
    rolesCreated += 1;
    if (applyChanges)
      await ref.create({
        ...role,
        key,
        isSystem: true,
        restrictAssignedCreated: key === "meeting_host",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        migratedBy: "migrate-admin-rbac",
      });
  }

  for (const legacy of legacyRoles.docs) {
    const source = legacy.data();
    const target = db.collection("roles").doc(legacy.id);
    const targetSnapshot = await target.get();
    if (targetSnapshot.exists) {
      const targetData = targetSnapshot.data() ?? {};
      const key =
        typeof targetData.key === "string" ? targetData.key : legacy.id;
      const systemRole =
        SYSTEM_ROLE_DEFAULTS[key as keyof typeof SYSTEM_ROLE_DEFAULTS];
      if (systemRole && targetData.isSystem === true) {
        const current = normalizePermissions(targetData.permissions);
        const merged = [...new Set([...current, ...systemRole.permissions])];
        const hostScopeNeedsUpdate =
          key === "meeting_host" && targetData.restrictAssignedCreated !== true;
        if (merged.length !== current.length || hostScopeNeedsUpdate) {
          rolesUpdated += 1;
          process.stdout.write(
            `Would update system role ${legacy.id}: add ${merged.length - current.length} permissions${hostScopeNeedsUpdate ? ", enable assigned-only Class B scope" : ""}.\n`,
          );
          if (applyChanges)
            await target.update({
              permissions: merged,
              ...(hostScopeNeedsUpdate
                ? { restrictAssignedCreated: true }
                : {}),
              updatedAt: FieldValue.serverTimestamp(),
            });
        }
      }
      continue;
    }
    const name = String(source.name ?? legacy.id);
    const key = typeof source.key === "string" ? source.key : legacy.id;
    const migrated = {
      ...source,
      key,
      name,
      description: String(source.description ?? ""),
      permissions: normalizePermissions(source.permissions),
      isSystem: source.isSystem === true,
      migratedFrom: "adminRoles",
      migratedAt: FieldValue.serverTimestamp(),
    };
    rolesCreated += 1;
    if (applyChanges) await target.create(migrated);
  }

  do {
    const page = await auth.listUsers(1000, pageToken);
    for (const user of page.users) {
      const claims = user.customClaims ?? {};
      if (claims.admin !== true && claims.superadmin !== true) continue;
      const profileRef = db.collection("users").doc(user.uid);
      const profileSnapshot = await profileRef.get();
      const profile = profileSnapshot.data() ?? {};
      if (Array.isArray(profile.roleIds)) continue;
      const roleIds = Array.isArray(claims.roleIds)
        ? claims.roleIds.filter((id): id is string => typeof id === "string")
        : typeof claims.roleId === "string"
          ? [claims.roleId]
          : [];
      // Preserve unassigned legacy admins without fabricating an unknown role.
      if (!roleIds.length) continue;
      usersUpdated += 1;
      if (applyChanges) {
        await profileRef.set(
          {
            email: user.email ?? "",
            displayName: user.displayName ?? "",
            roleIds,
            extraPermissions: normalizePermissions(profile.extraPermissions),
            deniedPermissions: normalizePermissions(profile.deniedPermissions),
            isActive: profile.isActive !== false && !user.disabled,
            updatedAt: FieldValue.serverTimestamp(),
            migrationVersion: 1,
          },
          { merge: true },
        );
        await auth.setCustomUserClaims(user.uid, {
          ...claims,
          roleIds,
          ...(roleIds.length === 1 ? { roleId: roleIds[0] } : {}),
          permissionVersion: 2,
        });
      }
    }
    pageToken = page.pageToken;
  } while (pageToken);

  process.stdout.write(
    `${applyChanges ? "Applied" : "Dry run"}: ${rolesCreated} roles to create/migrate, ${rolesUpdated} system roles to update; ${usersUpdated} admin profiles to migrate.\n`,
  );
  if (!applyChanges)
    process.stdout.write(
      "Review the counts, then rerun with APPLY_ADMIN_RBAC_MIGRATION=true to write changes.\n",
    );
}

migrate().catch((error: unknown) => {
  process.stderr.write(`RBAC migration failed: ${String(error)}\n`);
  process.exitCode = 1;
});
