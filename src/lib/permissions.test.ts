import assert from "node:assert/strict";
import test from "node:test";
import { ALL_PERMISSIONS, LEGACY_PERMISSION_MAP, SYSTEM_ROLE_DEFAULTS, isPermission, normalizePermissions, resolveEffectivePermissions } from "./permissions.ts";

test("permission catalog contains unique granular permission IDs", () => {
  assert.equal(new Set(ALL_PERMISSIONS).size, ALL_PERMISSIONS.length);
  assert.ok(ALL_PERMISSIONS.includes("submissions.admission.export"));
  assert.ok(ALL_PERMISSIONS.includes("academics.modelPapers.manage"));
  assert.ok(ALL_PERMISSIONS.includes("notifications.broadcast"));
});

test("legacy role powers migrate to granular permissions", () => {
  assert.deepEqual(normalizePermissions(["academics"]), LEGACY_PERMISSION_MAP.academics);
  assert.ok(normalizePermissions(["news"]).includes("notices.publish"));
});

test("manage permission grants actions in its module, but notification preferences stay superadmin-only", () => {
  const academic = normalizePermissions(["academics.modelPapers.manage"]);
  assert.ok(academic.includes("academics.modelPapers.create"));
  assert.ok(academic.includes("academics.modelPapers.delete"));
  const notifications = normalizePermissions(["notifications.manage"]);
  assert.ok(notifications.includes("notifications.broadcast"));
  assert.ok(!notifications.includes("notifications.settings"));
});

test("unknown or malformed permission IDs are rejected", () => {
  assert.equal(isPermission("notifications.drop_database"), false);
  assert.deepEqual(normalizePermissions(["not-a-permission", 42, null]), []);
});

test("built-in roles cannot grant role administration", () => {
  assert.ok(SYSTEM_ROLE_DEFAULTS.super_admin.permissions.includes("roles.assign"));
  assert.ok(!SYSTEM_ROLE_DEFAULTS.admin.permissions.includes("roles.assign"));
});

test("unassigned administrators receive no role permissions; explicit grants and denials still apply", () => {
  assert.deepEqual(resolveEffectivePermissions([], [], []), []);
  assert.deepEqual(
    resolveEffectivePermissions([], ["overview.view", "not-a-permission"], ["overview.view"]),
    [],
  );
  assert.deepEqual(
    resolveEffectivePermissions([["overview.view", "pages.view"]], ["pages.edit"], ["pages.view"]),
    ["overview.view", "pages.edit"],
  );
});
