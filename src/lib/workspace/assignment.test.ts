import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { hasModuleEditPermission, isEligibleAssignee } from "./assignment.ts";

test("assignment requires an active assignee with that module's view permission", () => {
  const candidates = [
    { uid: "active", active: true, permissions: ["careers.applications.view"] },
    {
      uid: "inactive",
      active: false,
      permissions: ["careers.applications.view"],
    },
    {
      uid: "wrong-module",
      active: true,
      permissions: ["submissions.admission.view"],
    },
  ];
  assert.equal(
    isEligibleAssignee(candidates, "active", "careers.applications.view"),
    true,
  );
  assert.equal(
    isEligibleAssignee(candidates, "inactive", "careers.applications.view"),
    false,
  );
  assert.equal(
    isEligibleAssignee(candidates, "wrong-module", "careers.applications.view"),
    false,
  );
  assert.equal(
    isEligibleAssignee(candidates, "missing", "careers.applications.view"),
    false,
  );
});

test("assignment actor needs the module edit permission in an allowed scope", () => {
  assert.equal(
    hasModuleEditPermission(
      ["submissions.complaints.edit.own"],
      "submissions.complaints",
    ),
    true,
  );
  assert.equal(
    hasModuleEditPermission(
      ["submissions.complaints.edit.all"],
      "submissions.complaints",
    ),
    true,
  );
  assert.equal(
    hasModuleEditPermission(
      ["submissions.complaints.view", "submissions.complaints.manage"],
      "submissions.complaints",
    ),
    false,
  );
});

test("assignment route audits the action and sends a generic notification", () => {
  const route = readFileSync(
    resolve(
      process.cwd(),
      "src/app/api/admin/work-items/[resource]/[id]/assign/route.ts",
    ),
    "utf8",
  );
  const registry = readFileSync(
    resolve(process.cwd(), "src/lib/notifications/registry.ts"),
    "utf8",
  );
  assert.ok(route.includes("logActivity"));
  assert.ok(route.includes('type: "work_item.assigned"'));
  assert.ok(registry.includes('"work_item.assigned"'));
  assert.ok(registry.includes('"Work item assigned"'));
  assert.ok(registry.includes('"/admin"'));
});
