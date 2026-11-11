import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const registry = fs.readFileSync(
  path.join(root, "VALIDATION_REGISTRY.md"),
  "utf8",
);
const rows = registry.split(/\r?\n/).flatMap((line) => {
  if (!/^\| [A-Z][A-Z0-9-]+ \|/.test(line)) return [];
  const cells = line.split("|").map((cell) => cell.trim());
  if (cells.length !== 14 || cells[1] === "ID") return [];
  return [
    {
      id: cells[1],
      screen: cells[2],
      file: cells[3],
      field: cells[4],
      type: cells[5],
      rule: cells[7],
      error: cells[9],
    },
  ];
});

function testsFor(row) {
  const source = `${row.field} ${row.type} ${row.rule}`.toLowerCase();
  let invalid = "   (spaces only)";
  if (/^phone$|^mobile$/.test(row.field.toLowerCase()))
    invalid = "987654321 (9 digits)";
  else if (/email/.test(row.field.toLowerCase())) invalid = "not-an-email";
  else if (/date/i.test(row.field) || /date/.test(row.type.toLowerCase()))
    invalid = "2025-02-30";
  else if (/select|enum|status|category|board|gender|type/.test(source))
    invalid = "__invalid_option__";
  else if (/file|upload|attachment|photo|resume|certificate/.test(source))
    invalid = "malware.exe containing plain text";
  else if (/number|score|age|pin/.test(row.field.toLowerCase()))
    invalid = "not-a-number";

  let boundary = /phone|mobile/.test(source)
    ? "Valid: 9876543210; also try 6876543210; reject 5876543210 and 987654321."
    : /email/.test(source)
      ? "Valid: learner@example.com; reject 255-character address; max is 254 when specified."
      : /select|enum|status|category|board|gender|type/.test(source)
        ? `Try each listed option; reject __invalid_option__. Rule: ${row.rule}`
        : `Rule: ${row.rule}`;
  const range = row.rule.match(/(\d+)\s*(?:-|–|to)\s*(\d+)/i);
  if (range)
    boundary = `Minimum ${range[1]}; maximum ${range[2]}; maximum + 1 is ${Number(range[2]) + 1}.`;
  else {
    const max = row.rule.match(/(?:max(?:imum)?|≤|at most|up to)[^0-9]*(\d+)/i);
    if (max)
      boundary = `Maximum ${max[1]}; maximum + 1 is ${Number(max[1]) + 1}.`;
  }
  if (/file|upload|attachment|photo|resume|certificate/.test(source)) {
    const max = row.rule.match(/(\d+)\s*MB/i);
    boundary = max
      ? `Allowed types/limits: ${row.rule}; test ${Number(max[1]) + 1} MB.`
      : row.rule;
  }
  const file = /file|upload|attachment|photo|resume|certificate/.test(source)
    ? `Wrong type: malware.exe; oversized: ${boundary}`
    : "—";
  return { invalid, boundary, file };
}

const grouped = new Map();
for (const row of rows.filter(
  (item) =>
    !/json body|url query|route param|request header|multipart/i.test(
      item.type,
    ),
)) {
  const group = grouped.get(row.screen) ?? [];
  group.push(row);
  grouped.set(row.screen, group);
}

const output = [
  "# Validation Manual Test Sheet",
  "",
  "Use a disposable local database for writes. Invalid values and expected messages below come from the current registry. API commands use BASE=http://localhost:3000.",
  "",
  "## Forms and controls",
];
for (const [screen, fields] of grouped) {
  output.push(
    `### ${screen}`,
    "",
    "| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |",
    "|---|---|---|---|",
  );
  for (const row of fields) {
    const test = testsFor(row);
    output.push(
      `| ${row.field} (${row.id}) | ${test.invalid} → ${row.error} | ${test.boundary} | ${test.file} |`,
    );
  }
  output.push("");
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory()
      ? walk(target)
      : entry.name === "route.ts"
        ? [target]
        : [];
  });
}
const routes = walk(path.join(root, "src/app/api")).sort();
output.push(
  "## API routes",
  "",
  "Set ADMIN_COOKIE to a valid session cookie pair for protected routes. Without it, protected routes should return 401 before body validation. Each route has an unknown-field case and a bad/empty case.",
  "",
);
for (const file of routes) {
  const source = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file).replaceAll(path.sep, "/");
  const methods = [
    ...source.matchAll(
      /export\s+async\s+function\s+(GET|POST|PUT|PATCH|DELETE)/g,
    ),
  ].map((match) => match[1]);
  const method =
    ["POST", "PATCH", "PUT", "DELETE", "GET"].find((item) =>
      methods.includes(item),
    ) ?? "GET";
  const admin = /authorizeAdmin|verifyAdminSession|authorizeSuperadmin/.test(
    source,
  );
  const receivesBody =
    /request\.json\(\)|request\.formData\(\)|readBoundedJson\(request\)/.test(
      source,
    );
  const route = relative
    .replace(/^src\/app/, "")
    .replace(/\/route\.ts$/, "")
    .replace(/\[resource\]/g, "pages")
    .replace(/\[type\]/g, "enquiry")
    .replace(/\[slug\]/g, "sample-job")
    .replace(/\[jobId\]/g, "job-id")
    .replace(/\[interviewId\]/g, "interview-id")
    .replace(/\[applicationId\]/g, "application-id")
    .replace(/\[documentId\]/g, "document-id")
    .replace(
      /\[noticeId\]/g,
      "0000000000000000000000000000000000000000000000000000000000000000",
    );
  const auth = admin ? ' -H "Cookie: $ADMIN_COOKIE"' : "";
  const query = method === "GET" ? "?unexpectedValidationProbe=1" : "";
  const body = relative.includes("/careers/applications/route.ts")
    ? `-F 'application={"unexpectedValidationProbe":true}' -F 'resume=@README.md'`
    : `-H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}'`;
  output.push(
    `### ${relative}`,
    "",
    "- Extra unknown field / invalid request:",
    `  curl -i -X ${method} "$BASE${route}${query}"${method === "GET" ? "" : ` ${body}`}${auth}`,
  );
  if (receivesBody && method !== "GET") {
    const emptyBody = relative.includes("/careers/applications/route.ts")
      ? `-F 'application={}' -F 'resume=@README.md'`
      : `-H "Content-Type: application/json" -d '{}'`;
    output.push(
      "- Empty or malformed body:",
      `  curl -i -X ${method} "$BASE${route}" ${emptyBody}${auth}`,
    );
  }
  output.push(
    `- Expected: ${admin ? "401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected." : "400/422 validation JSON; strict schemas reject unexpectedValidationProbe."}`,
    "",
  );
}

fs.writeFileSync(
  path.join(root, "TEST_VALIDATION.md"),
  output.join("\n") + "\n",
  "utf8",
);
console.log(
  `Generated ${grouped.size} form/control tables, ${rows.length} field rows, and ${routes.length} API route checks.`,
);
