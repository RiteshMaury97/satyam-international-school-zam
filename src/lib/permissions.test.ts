import assert from "node:assert/strict";
import test from "node:test";
import {
  ALL_PERMISSIONS,
  LEGACY_PERMISSION_MAP,
  SYSTEM_ROLE_DEFAULTS,
  isPermission,
  normalizePermissions,
  ownScopePermissionsForRole,
  resolveEffectivePermissions,
} from "./permissions.ts";
import {
  getAccessScope,
  applyOwnerScope,
  applyRecordScope,
  requireScopedAccess,
} from "./workspace/scope.ts";
import {
  ADMIN_RESOURCE_REGISTRY,
  getAdminResource,
} from "./admin-resource-registry.ts";
import type { Query } from "firebase-admin/firestore";
import { readFileSync } from "node:fs";
import { canGrantGlobalScopePermissions } from "./permissions.ts";

test("permission catalog contains unique granular permission IDs", () => {
  assert.equal(new Set(ALL_PERMISSIONS).size, ALL_PERMISSIONS.length);
  assert.ok(ALL_PERMISSIONS.includes("submissions.admission.export"));
  assert.ok(ALL_PERMISSIONS.includes("academics.modelPapers.manage"));
  assert.ok(ALL_PERMISSIONS.includes("notifications.broadcast"));
  assert.ok(ALL_PERMISSIONS.includes("workspace.viewAll"));
  assert.ok(ALL_PERMISSIONS.includes("careers.reports.view"));
  assert.ok(ALL_PERMISSIONS.includes("bookings.view"));
  assert.ok(ALL_PERMISSIONS.includes("bookings.view.own"));
  assert.ok(ALL_PERMISSIONS.includes("bookings.respond.own"));
});

test("booking manage expansion excludes separately prefixed hosts and settings", () => {
  const permissions = normalizePermissions(["bookings.manage"]);
  assert.ok(permissions.includes("bookings.respond"));
  assert.ok(permissions.includes("bookings.export"));
  assert.ok(!permissions.includes("bookingHosts.manage"));
  assert.ok(!permissions.includes("bookingSettings.manage"));
});

test("custom booking roles can be partial and explicit denials override role grants", () => {
  const permissions = resolveEffectivePermissions(
    [["bookings.view", "bookings.respond"]],
    ["bookings.export"],
    ["bookings.respond"],
  );
  assert.deepEqual(permissions, ["bookings.view", "bookings.export"]);
  assert.ok(!permissions.includes("bookingSettings.manage"));
});

test("Meeting Host class B access is restricted to assigned booking records", () => {
  const permissions = SYSTEM_ROLE_DEFAULTS.meeting_host.permissions;
  const user = { uid: "host-1", permissions, restrictedClassB: true };
  assert.equal(getAccessScope(user, "bookings", "B"), "own");
  assert.equal(
    requireScopedAccess(
      user,
      "bookings",
      { assignedToUid: ["host-1"] },
      "ownerUid",
      "B",
    ),
    true,
  );
  assert.equal(
    requireScopedAccess(
      user,
      "bookings",
      { assignedToUid: ["host-2"] },
      "ownerUid",
      "B",
    ),
    false,
  );
});

test("legacy role powers migrate to granular permissions", () => {
  assert.deepEqual(
    normalizePermissions(["academics"]),
    LEGACY_PERMISSION_MAP.academics,
  );
  assert.ok(normalizePermissions(["news"]).includes("notices.publish"));
});

test("stored custom roles with careers.view retain historical reports access", () => {
  const resolved = normalizePermissions(["careers.view"]);
  assert.equal(resolved.includes("careers.reports.view"), true);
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
  assert.ok(
    SYSTEM_ROLE_DEFAULTS.super_admin.permissions.includes("roles.assign"),
  );
  assert.ok(!SYSTEM_ROLE_DEFAULTS.admin.permissions.includes("roles.assign"));
});

test("unassigned administrators receive no role permissions; explicit grants and denials still apply", () => {
  assert.deepEqual(resolveEffectivePermissions([], [], []), []);
  assert.deepEqual(
    resolveEffectivePermissions(
      [],
      ["overview.view", "not-a-permission"],
      ["overview.view"],
    ),
    [],
  );
  assert.deepEqual(
    resolveEffectivePermissions(
      [["overview.view", "pages.view"]],
      ["pages.view"],
      ["pages.view"],
    ),
    ["overview.view"],
  );
});

test("built-in role scope defaults preserve broad access for admins and own scope for other roles", () => {
  assert.ok(
    SYSTEM_ROLE_DEFAULTS.super_admin.permissions.includes("pages.view.all"),
  );
  assert.ok(SYSTEM_ROLE_DEFAULTS.admin.permissions.includes("pages.view.all"));
  assert.ok(
    !SYSTEM_ROLE_DEFAULTS.admin.permissions.includes("workspace.manageAll"),
  );
  for (const role of Object.values(SYSTEM_ROLE_DEFAULTS).filter(
    (item) => item.name !== "Super Admin" && item.name !== "Admin",
  )) {
    assert.ok(role.permissions.includes("workspace.view.own"));
    assert.ok(
      !role.permissions.some((permission) => permission.endsWith(".all")),
    );
  }
  assert.ok(
    SYSTEM_ROLE_DEFAULTS.teacher.permissions.includes(
      "academics.timetables.view.own",
    ),
  );
  assert.ok(
    !SYSTEM_ROLE_DEFAULTS.teacher.permissions.includes("pages.view.own"),
  );
  assert.ok(
    ownScopePermissionsForRole(["pages.view"]).includes("pages.view.own"),
  );
});

test("scope resolution honors denied permissions before grants", () => {
  assert.equal(
    getAccessScope(
      {
        uid: "u1",
        permissions: ["notes.view.all", "notes.view.own"],
        deniedPermissions: ["notes.view.all"],
      },
      "notes",
    ),
    "own",
  );
  assert.equal(
    getAccessScope(
      {
        uid: "u1",
        permissions: ["notes.view.all"],
        deniedPermissions: ["notes.view.all"],
      },
      "notes",
    ),
    "none",
  );
  assert.equal(
    getAccessScope({ uid: "u1", permissions: ["notes.view.all"] }, "notes"),
    "all",
  );
});

test("every built-in role maps legacy permissions to the approved scope by record class", () => {
  for (const [roleName, role] of Object.entries(SYSTEM_ROLE_DEFAULTS)) {
    const legacyPermission = role.permissions.find(
      (permission) =>
        permission.endsWith(".view") && !permission.endsWith(".view.own"),
    );
    if (!legacyPermission) continue;
    const base = legacyPermission.slice(0, -".view".length);
    const user = { uid: roleName, permissions: role.permissions };
    const broadRole = roleName === "super_admin" || roleName === "admin";
    const expectedA = broadRole ? "all" : "own";
    assert.equal(getAccessScope(user, base, "B"), "all", `${roleName} class B`);
    assert.equal(getAccessScope(user, base, "C"), "all", `${roleName} class C`);
    assert.equal(
      getAccessScope(user, base, "A"),
      expectedA,
      `${roleName} class A default`,
    );
    assert.equal(
      getAccessScope({ ...user, restrictedClassB: true }, base, "B"),
      "own",
      `${roleName} restricted class B`,
    );
  }
});

test("own-scope query always appends the owner predicate and record access checks ownership", () => {
  const clauses: unknown[][] = [];
  const query = {
    where: (...args: unknown[]) => {
      clauses.push(args);
      return query;
    },
  } as unknown as Query;
  applyOwnerScope(query, "own", "u1");
  assert.deepEqual(clauses, [["ownerUid", "==", "u1"]]);
  assert.equal(
    requireScopedAccess(
      { uid: "u1", permissions: ["notes.view.own"] },
      "notes",
      { ownerUid: "u1" },
    ),
    true,
  );
  assert.equal(
    requireScopedAccess(
      { uid: "u1", permissions: ["notes.view.own"] },
      "notes",
      { ownerUid: "u2" },
    ),
    false,
  );
  assert.equal(
    requireScopedAccess(
      { uid: "u1", permissions: ["notes.view.own"] },
      "notes",
      { assignedToUid: ["u1"] },
    ),
    true,
  );
});

test("restricted class B query uses assignment or creator filters while unrestricted legacy access stays broad", () => {
  const clauses: unknown[][] = [];
  const query = {
    where: (...args: unknown[]) => {
      clauses.push(args);
      return query;
    },
  } as unknown as Query;
  const definition = {
    class: "B" as const,
    permissionBase: "submissions.complaints",
    scopeField: "ownerUid",
    assignedField: "assignedToUid",
  };
  assert.equal(
    applyRecordScope(
      query,
      { uid: "u1", permissions: ["submissions.complaints.view"] },
      definition,
    ).length,
    1,
  );
  clauses.length = 0;
  assert.equal(
    applyRecordScope(
      query,
      {
        uid: "u1",
        permissions: ["submissions.complaints.view"],
        restrictedClassB: true,
      },
      definition,
    ).length,
    3,
  );
  assert.deepEqual(clauses, [
    ["ownerUid", "==", "u1"],
    ["createdBy", "==", "u1"],
    ["assignedToUid", "array-contains", "u1"],
  ]);
});

test("direct record access returns false for another user's own or restricted work and true for all scope", () => {
  assert.equal(
    requireScopedAccess(
      { uid: "user-a", permissions: ["profile.view"] },
      "profile",
      { ownerUid: "user-b" },
      "ownerUid",
      "A",
    ),
    false,
  );
  assert.equal(
    requireScopedAccess(
      {
        uid: "user-a",
        permissions: ["submissions.admission.view"],
        restrictedClassB: true,
      },
      "submissions.admission",
      { createdBy: "user-b", assignedToUid: [] },
      "ownerUid",
      "B",
    ),
    false,
  );
  assert.equal(
    requireScopedAccess(
      {
        uid: "user-a",
        permissions: ["submissions.admission.view"],
        restrictedClassB: true,
      },
      "submissions.admission",
      { assignedToUid: ["user-a"] },
      "ownerUid",
      "B",
    ),
    true,
  );
  assert.equal(
    requireScopedAccess(
      { uid: "admin", permissions: ["submissions.admission.view"] },
      "submissions.admission",
      { ownerUid: "user-b" },
      "ownerUid",
      "B",
    ),
    true,
  );
});

test("every registered generic admin resource has explicit collection, class, permission and scope metadata", () => {
  const registered = Object.keys(ADMIN_RESOURCE_REGISTRY);
  assert.ok(registered.length > 0);
  for (const resource of registered) {
    const definition = getAdminResource(resource);
    assert.ok(definition);
    assert.ok(
      typeof definition.collection === "string" ||
        Array.isArray(definition.collection),
    );
    assert.ok(["A", "B", "C", "D"].includes(definition.class));
    assert.ok(definition.permissionBase.length > 0);
    assert.ok(definition.scopeField.length > 0);
  }
  assert.equal(getAdminResource("not-registered"), null);
});

test("only superadmins may grant .all or workspace.viewAll even alongside roles.manage", () => {
  for (const permission of ["pages.view.all", "workspace.viewAll"]) {
    assert.equal(
      canGrantGlobalScopePermissions(false, ["roles.manage", permission]),
      false,
    );
    assert.equal(
      canGrantGlobalScopePermissions(true, ["roles.manage", permission]),
      true,
    );
  }
  assert.equal(
    canGrantGlobalScopePermissions(false, ["pages.view.own", "roles.manage"]),
    true,
  );
});

test("permission granting APIs enforce the superadmin grant guard; generic resources cannot grant roles", () => {
  const routeFiles = [
    "../app/api/admin/roles/route.ts",
    "../app/api/admin/roles/assign/route.ts",
  ];
  for (const relative of routeFiles) {
    const source = readFileSync(new URL(relative, import.meta.url), "utf8");
    assert.match(
      source,
      /authorize(?:Any)?AdminPermission|authorizeAny\(/,
      relative,
    );
    assert.match(source, /canGrantGlobalScopePermissions/, relative);
  }
  assert.equal(getAdminResource("roles"), null);
  assert.equal(getAdminResource("users"), null);
});

test("audited class B APIs reference the common scope helper or registry", () => {
  const scopedRouteFiles = [
    "../app/api/admin/[resource]/route.ts",
    "../app/api/admin/submissions/export/route.ts",
    "../app/api/admin/careers/applications/export/route.ts",
    "../app/api/admin/work-items/[resource]/[id]/assign/route.ts",
    "../app/api/admin/submission-attachment/route.ts",
    "../app/api/admin/careers/applications/route.ts",
    "../app/api/admin/careers/applications/[applicationId]/route.ts",
    "../app/api/admin/careers/applications/[applicationId]/documents/[documentId]/route.ts",
    "../app/api/admin/careers/interviews/route.ts",
    "../app/api/admin/careers/interviews/[interviewId]/route.ts",
    "../app/api/admin/careers/evaluations/route.ts",
    "../app/api/admin/careers/reports/route.ts",
    "../app/api/forms/admission/route.ts",
    "../app/api/forms/[type]/route.ts",
    "../app/api/privacy/data-request/route.ts",
    "../app/api/careers/applications/route.ts",
    "../app/api/careers/applications/confirmation/[applicationId]/route.ts",
    "../app/api/cron/notifications/route.ts",
  ];
  for (const relative of scopedRouteFiles) {
    const source = readFileSync(new URL(relative, import.meta.url), "utf8");
    assert.match(
      source,
      /getAdminResource|getAdminCollectionName|getScopedDocuments|requireScopedAccess/,
      relative,
    );
  }
});
