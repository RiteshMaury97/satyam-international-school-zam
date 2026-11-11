import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

type Allowance = { file: string; reason: string };
type Allowlist = {
  forms: Allowance[];
  controls: Allowance[];
  requests: Allowance[];
  schemas: Allowance[];
};
type Finding = { file: string; line: number; rule: string; detail: string };

const root = process.cwd();
const sourceRoot = path.join(root, "src");
const allowlistPath = path.join(
  root,
  "scripts",
  "validation-coverage-allowlist.json",
);
const registryPath = path.join(root, "VALIDATION_REGISTRY.md");
const allowlist = JSON.parse(
  fs.readFileSync(allowlistPath, "utf8"),
) as Allowlist;
const findings: Finding[] = [];

function relative(file: string) {
  return path.relative(root, file).replaceAll(path.sep, "/");
}

function collect(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory()
      ? collect(target)
      : /\.(tsx?|jsx?)$/.test(entry.name)
        ? [target]
        : [];
  });
}

function isAllowed(kind: keyof Allowlist, file: string) {
  return allowlist[kind].some(
    (entry) => entry.file === relative(file) && entry.reason.trim().length > 15,
  );
}

function jsxName(node: ts.JsxTagNameExpression) {
  return ts.isIdentifier(node) ? node.text : node.getText();
}

function attribute(element: ts.JsxOpeningLikeElement, key: string) {
  return element.attributes.properties.find(
    (item) => ts.isJsxAttribute(item) && item.name.getText() === key,
  );
}

function hasBooleanAttribute(element: ts.JsxOpeningLikeElement, key: string) {
  const item = attribute(element, key);
  return Boolean(
    item &&
    ts.isJsxAttribute(item) &&
    (!item.initializer ||
      (ts.isJsxExpression(item.initializer) &&
        item.initializer.expression?.kind === ts.SyntaxKind.TrueKeyword)),
  );
}

function attrString(element: ts.JsxOpeningLikeElement, key: string) {
  const item = attribute(element, key);
  if (!item || !ts.isJsxAttribute(item) || !item.initializer) return "";
  if (ts.isStringLiteral(item.initializer)) return item.initializer.text;
  if (
    ts.isJsxExpression(item.initializer) &&
    item.initializer.expression &&
    ts.isStringLiteral(item.initializer.expression)
  )
    return item.initializer.expression.text;
  return "";
}

function hasAriaLabel(element: ts.JsxOpeningLikeElement) {
  return Boolean(
    attribute(element, "aria-label") || attribute(element, "aria-labelledby"),
  );
}

const sourceFiles = collect(sourceRoot);
const codeByPath = new Map<string, string>();
const tsFiles = new Map<string, ts.SourceFile>();

for (const file of sourceFiles) {
  const text = fs.readFileSync(file, "utf8");
  codeByPath.set(relative(file), text);
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  tsFiles.set(relative(file), source);

  function visit(node: ts.Node) {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ["reportValidity", "checkValidity"].includes(node.expression.name.text)
    ) {
      const position = source.getLineAndCharacterOfPosition(
        node.getStart(source),
      );
      findings.push({
        file: relative(file),
        line: position.line + 1,
        rule: "custom-validation",
        detail: `${node.expression.name.text}() invokes native constraint validation`,
      });
    }

    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = jsxName(node.tagName);
      if (
        tag === "form" &&
        !hasBooleanAttribute(node, "noValidate") &&
        !isAllowed("forms", file)
      ) {
        const position = source.getLineAndCharacterOfPosition(
          node.getStart(source),
        );
        findings.push({
          file: relative(file),
          line: position.line + 1,
          rule: "noValidate",
          detail: "form does not opt out of browser validation",
        });
      }

      if (["input", "textarea", "select"].includes(tag)) {
        const tabIndex = attribute(node, "tabIndex");
        const isRemovedFromTabOrder = Boolean(
          tabIndex && ts.isJsxAttribute(tabIndex) && tabIndex.initializer &&
          ts.isJsxExpression(tabIndex.initializer) &&
          tabIndex.initializer.expression &&
          ts.isPrefixUnaryExpression(tabIndex.initializer.expression) &&
          tabIndex.initializer.expression.operator === ts.SyntaxKind.MinusToken &&
          tabIndex.initializer.expression.operand.kind === ts.SyntaxKind.NumericLiteral &&
          tabIndex.initializer.expression.operand.getText(source) === "1",
        );
        if (attrString(node, "aria-hidden") === "true" && isRemovedFromTabOrder) {
          ts.forEachChild(node, visit);
          return;
        }
        let parent: ts.Node | undefined = node.parent;
        let withinForm = false;
        let hasLabel =
          hasAriaLabel(node) ||
          Boolean(
            attrString(node, "id") &&
            codeByPath
              .get(relative(file))
              ?.includes(`htmlFor="${attrString(node, "id")}"`),
          );
        let formNoValidate = false;
        let formLine = 0;
        while (parent) {
          if (ts.isJsxElement(parent)) {
            const parentTag = jsxName(parent.openingElement.tagName);
            if (
              parentTag === "label" ||
              parentTag === "FormField" ||
              parentTag === "FieldError"
            )
              hasLabel ||= parentTag !== "FieldError";
            if (
              parentTag === "FormField" &&
              attribute(parent.openingElement, "label")
            )
              hasLabel = true;
            if (parentTag === "form") {
              withinForm = true;
              formNoValidate = hasBooleanAttribute(
                parent.openingElement,
                "noValidate",
              );
              formLine =
                source.getLineAndCharacterOfPosition(parent.getStart(source))
                  .line + 1;
              break;
            }
          }
          parent = parent.parent;
        }
        const line =
          source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        if (
          withinForm &&
          !formNoValidate &&
          ["required", "pattern", "minLength", "maxLength", "min", "max"].some(
            (key) => attribute(node, key),
          )
        ) {
          findings.push({
            file: relative(file),
            line,
            rule: "native-validation",
            detail: `native validation attribute in form at line ${formLine}`,
          });
        }
        if (!hasLabel && !isAllowed("controls", file)) {
          findings.push({
            file: relative(file),
            line,
            rule: "accessible-label",
            detail: `${tag} has no wrapping label, FormField label, aria-label, or aria-labelledby`,
          });
        }
      }
    }

    ts.forEachChild(node, visit);
  }
  visit(source);

  if (/[/\\]api[/\\].*[/\\]route\.ts$/.test(file)) {
    const requestReads = [
      ...text.matchAll(
        /(?:request|req)\.(?:json|formData|text)\s*\(|(?:searchParams|params)\.get\s*\(|await\s+(?:context\.)?params\b/g,
      ),
    ];
    const hasParse = /\.safeParse\s*\(|\.parse\s*\(|readBoundedJson\s*\(/.test(
      text,
    );
    if (requestReads.length > 0 && !hasParse && !isAllowed("requests", file)) {
      for (const match of requestReads) {
        const line = text.slice(0, match.index).split("\n").length;
        findings.push({
          file: relative(file),
          line,
          rule: "request-schema",
          detail:
            "request/query/route input has no shared schema parse in this route",
        });
      }
    }
    if (/\bz\.object\s*\(/.test(text) && !/\.strict\s*\(/.test(text)) {
      findings.push({
        file: relative(file),
        line: 1,
        rule: "strict-request-schema",
        detail: "request schema uses z.object() without a strict unknown-key check",
      });
    }
  }
}

const registry = fs.readFileSync(registryPath, "utf8");
const discoveryPattern = /<(?:input|textarea|select)\b|type\s*=\s*["']file["']|\bformData\.(?:get|getAll|entries)\s*\(|\b(?:request|req)\.(?:json|formData)\s*\(|\breadBoundedJson\s*\(|\bsearchParams\b|\b(?:context\.)?params\b/;
const registryPaths = new Map<string, Array<{ line: number; id: string }>>();
for (const [lineIndex, line] of registry.split(/\r?\n/).entries()) {
  const match = line.match(/^\|\s*([A-Z][A-Z0-9-]*)\s*\|.*?`([^`]+)`/);
  if (!match) continue;
  const location = match[2].match(/^(.+?):(\d+)/);
  if (!location) continue;
  const file = location[1].replaceAll("\\", "/");
  const source = path.join(root, file);
  const sourceLine = Number(location[2]);
  const references = registryPaths.get(file) ?? [];
  references.push({ line: sourceLine, id: match[1] });
  registryPaths.set(file, references);
  if (!fs.existsSync(source)) {
    findings.push({ file: relative(registryPath), line: lineIndex + 1, rule: "registry-file", detail: `${match[1]} points to missing file ${file}` });
  } else {
    const count = fs.readFileSync(source, "utf8").split(/\r?\n/).length;
    if (sourceLine < 1 || sourceLine > count)
      findings.push({ file: relative(registryPath), line: lineIndex + 1, rule: "registry-line", detail: `${match[1]} points to missing source line ${file}:${sourceLine}` });
  }
}
const discoveredFiles = sourceFiles.filter((file) => discoveryPattern.test(codeByPath.get(relative(file)) ?? ""));
const uncoveredFiles = discoveredFiles.filter((file) => !registryPaths.has(relative(file)));
for (const file of uncoveredFiles)
  findings.push({ file: relative(file), line: 1, rule: "registry-coverage", detail: "discovery found inputs or request reads but no registry row references this file" });
const statusRows = [
  ...registry.matchAll(
    /^\| ([A-Z][A-Z0-9-]+) \|.*\| (OK|MISSING_FRONTEND|MISSING_BACKEND|NO_REQUIRED_MARK|NATIVE_VALIDATION|NEEDS_DECISION) \|\s*$/gm,
  ),
];
const registryRows = registry.split(/\r?\n/).filter((line) => /^\| [A-Z][A-Z0-9-]+ \|/.test(line));
for (const row of registryRows) {
  const cells = row.split("|").map((cell) => cell.trim());
  const id = cells[1] ?? "unknown";
  const required = cells[6] ?? "";
  const inputType = cells[5] ?? "";
  const requiredMark = cells[10] ?? "";
  if (!/json|url query|route param|request body|multipart|header|cookie|third-party|server action/i.test(inputType) && /^(yes|conditional|mixed)/i.test(required) && !/yes|conditional/i.test(requiredMark)) {
    findings.push({ file: relative(registryPath), line: 1, rule: "required-mark-registry", detail: `${id} is required but has no verified required mark` });
  }
}
const badRows = statusRows.filter(
  (match) => match[2] !== "OK" && match[2] !== "NEEDS_DECISION",
);
const invalidStatusRows = registry.split(/\r?\n/).flatMap((line, index) => {
  if (!/^\| [A-Z][A-Z0-9-]+ \|/.test(line)) return [];
  const cells = line.split("|").map((cell) => cell.trim());
  if (cells.length !== 14 || cells[1] === "ID") return [];
  const status = cells.at(-2) ?? "";
  return status === "OK" || status === "NEEDS_DECISION"
    ? []
    : [{ line: index + 1, id: cells[1] ?? "unknown", status }];
});
if (invalidStatusRows.length)
  findings.push({
    file: relative(registryPath),
    line: invalidStatusRows[0].line,
    rule: "registry-status",
    detail: `rows must be OK or NEEDS_DECISION: ${invalidStatusRows.map((row) => `${row.id}=${row.status}`).join(", ")}`,
  });
const rowIds = statusRows.map((match) => match[0].split("|")[1]?.trim());
const duplicateIds = rowIds.filter((id, index) => rowIds.indexOf(id) !== index);
if (duplicateIds.length)
  findings.push({
    file: relative(registryPath),
    line: 1,
    rule: "registry-id",
    detail: `duplicate field row IDs: ${[...new Set(duplicateIds)].join(", ")}`,
  });
if (badRows.length)
  findings.push({
    file: relative(registryPath),
    line: 1,
    rule: "registry",
    detail: `${badRows.length} field rows are not OK or NEEDS_DECISION`,
  });
if (statusRows.length === 0)
  findings.push({
    file: relative(registryPath),
    line: 1,
    rule: "registry",
    detail: "no parseable field status rows found",
  });

if (findings.length) {
  console.error(`Validation coverage found ${findings.length} offender(s):`);
  for (const item of findings)
    console.error(`- ${item.file}:${item.line} [${item.rule}] ${item.detail}`);
  process.exitCode = 1;
} else {
  const statuses = statusRows.reduce<Record<string, number>>((counts, match) => {
    const status = match[2];
    counts[status] = (counts[status] ?? 0) + 1;
    return counts;
  }, {});
  console.log(`Validation coverage passed: files scanned=${sourceFiles.length}; files with inputs=${discoveredFiles.length}; files with registry coverage=${discoveredFiles.length - uncoveredFiles.length}; registry rows=${statusRows.length}; rows per status=${JSON.stringify(statuses)}.`);
}
