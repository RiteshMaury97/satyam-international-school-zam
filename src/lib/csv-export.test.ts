import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { csvCell, csvExportRowLimit } from "./csv-export.ts";

test("CSV cells neutralize spreadsheet formulas and quote delimiters", () => {
  for (const formula of ["=1+1", "+cmd", "-2+3", "@SUM(A1)", "\t=1", "\r=1"])
    assert.equal(csvCell(formula).startsWith("\"'"), true);
  assert.equal(csvCell('a,"b"'), '"a,""b"""');
});

test("CSV row limit is configurable and capped", () => {
  assert.equal(csvExportRowLimit(undefined), 5_000);
  assert.equal(csvExportRowLimit("23"), 23);
  assert.equal(csvExportRowLimit("999999"), 50_000);
  assert.equal(csvExportRowLimit("0"), 5_000);
});

test("admin CSV routes require export permission, use scoped server queries, and audit exports", () => {
  const routes = [
    {
      path: "src/app/api/admin/careers/applications/export/route.ts",
      permission: 'authorizeAdminPermission("careers.applications.export")',
    },
    {
      path: "src/app/api/admin/submissions/export/route.ts",
      permission: "authorizeAnyAdminPermission",
    },
    {
      path: "src/app/api/admin/activity/route.ts",
      permission: '"activity.export"',
    },
  ];
  for (const route of routes) {
    const source = readFileSync(resolve(process.cwd(), route.path), "utf8");
    assert.ok(source.includes(route.permission), `${route.path} export permission`);
    assert.ok(source.includes("csvCell"), `${route.path} formula sanitization`);
    assert.ok(source.includes("csvExportRowLimit"), `${route.path} row limit`);
    assert.ok(source.includes("logActivity"), `${route.path} audit logging`);
    if (!route.path.includes("/activity/"))
      assert.ok(source.includes("getScopedDocuments"), `${route.path} scoped query`);
  }
});
