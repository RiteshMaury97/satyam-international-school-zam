"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";
import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import {
  PAPER_DIFFICULTIES,
  PAPER_TYPES,
  type ModelPaperFile,
} from "@/features/cbse-model-papers/schema";
import { FileOrLinkInput } from "./FileOrLinkInput";

type Master = { id: string; name: string; code?: string; isActive?: boolean };
const EXCEL_COLUMNS = [
  "Subject",
  "Paper Type",
  "Difficulty",
  "Question Paper Link",
  "Marking Scheme Link",
  "Description",
  "Tags",
  "Solution Video URL",
] as const;
type Row = {
  subjectId: string;
  paperType: (typeof PAPER_TYPES)[number];
  maxMarks: number;
  durationMinutes: number;
  difficulty: (typeof PAPER_DIFFICULTIES)[number];
  questionPaper: ModelPaperFile | null;
  markingScheme: ModelPaperFile | null;
  description: string;
  tagsText: string;
  solutionVideoUrl: string;
};
const blank = (): Row => ({
  subjectId: "",
  paperType: "Official Sample Paper",
  maxMarks: 80,
  durationMinutes: 180,
  difficulty: "Medium",
  questionPaper: null,
  markingScheme: null,
  description: "",
  tagsText: "",
  solutionVideoUrl: "",
});

export function ModelPaperBulkUpload({
  onDone,
}: {
  onDone: (message: string) => void;
}) {
  const [sessions, setSessions] = useState<Master[]>([]);
  const [classes, setClasses] = useState<Master[]>([]);
  const [subjects, setSubjects] = useState<Master[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [classId, setClassId] = useState("");
  const [rows, setRows] = useState<Row[]>([blank()]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [importNotice, setImportNotice] = useState("");

  function downloadTemplate() {
    const workbook = XLSX.utils.book_new();
    const papers = XLSX.utils.aoa_to_sheet([Array.from(EXCEL_COLUMNS)]);
    papers["!cols"] = EXCEL_COLUMNS.map((column) => ({
      wch: Math.max(20, column.length + 4),
    }));
    XLSX.utils.book_append_sheet(workbook, papers, "Papers");
    const instructions = XLSX.utils.aoa_to_sheet([
      ["CBSE model papers Excel import format"],
      [
        "Select the academic session and class in the upload panel before importing.",
      ],
      ["Add one paper per row. Leave optional cells blank when not needed."],
      [
        "Subject must match an active subject name, code, or ID in Master Data.",
      ],
      [`Paper Type must be one of: ${PAPER_TYPES.join(" | ")}`],
      [`Difficulty must be one of: ${PAPER_DIFFICULTIES.join(" | ")}`],
      ["Question Paper Link is required and must be an HTTPS document link."],
      ["Marking Scheme Link and Solution Video URL are optional HTTPS links."],
      ["Tags can be separated by commas or semicolons."],
      [
        "Excel import creates drafts. Use direct PDF upload in the manual form for ImageKit uploads.",
      ],
    ]);
    instructions["!cols"] = [{ wch: 110 }];
    XLSX.utils.book_append_sheet(workbook, instructions, "Instructions");
    XLSX.writeFile(workbook, "cbse-model-papers-template.xlsx");
  }

  async function importExcel(file?: File) {
    if (!file) return;
    setError("");
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const sheet =
        workbook.Sheets["Papers"] || workbook.Sheets[workbook.SheetNames[0]];
      if (!sheet)
        throw new Error("The Excel file does not contain a Papers sheet.");
      const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: "",
        raw: false,
      });
      const headers = (matrix[0] || []).map((value) =>
        String(value).trim().toLowerCase(),
      );
      const columnIndexes = new Map<string, number>(
        headers.map((header, index) => [header, index] as const),
      );
      const requiredColumns = [
        "subject",
        "paper type",
        "difficulty",
        "question paper link",
      ];
      const missing = requiredColumns.filter(
        (header) => !columnIndexes.has(header),
      );
      if (missing.length)
        throw new Error(
          `Missing column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}. Download the template for the required format.`,
        );
      const cell = (row: unknown[], column: string) => {
        const index = columnIndexes.get(column.toLowerCase());
        return index === undefined ? "" : String(row[index] ?? "").trim();
      };
      const records = matrix
        .slice(1)
        .map((values) => values as unknown[])
        .filter((row) => row.some((value) => String(value ?? "").trim()));
      if (!records.length)
        throw new Error("The Excel sheet has no paper rows.");
      if (records.length > 100)
        throw new Error("Import up to 100 paper rows at a time.");
      const imported = records.map((row, index): Row => {
        const rowNumber = index + 2;
        const subjectValue = cell(row, "Subject").toLocaleLowerCase();
        const subject = subjects.find((item) =>
          [item.name, item.code, item.id].some(
            (value) => value?.trim().toLocaleLowerCase() === subjectValue,
          ),
        );
        if (!subject || subject.isActive === false)
          throw new Error(
            `Row ${rowNumber}: Subject must match an active subject name, code, or ID.`,
          );
        const typeValue = cell(row, "Paper Type").toLocaleLowerCase();
        const paperType = PAPER_TYPES.find(
          (value) => value.toLocaleLowerCase() === typeValue,
        );
        if (!paperType)
          throw new Error(
            `Row ${rowNumber}: Enter a valid Paper Type from the template instructions.`,
          );
        const difficultyValue = cell(row, "Difficulty").toLocaleLowerCase();
        const difficulty = PAPER_DIFFICULTIES.find(
          (value) => value.toLocaleLowerCase() === difficultyValue,
        );
        if (!difficulty)
          throw new Error(
            `Row ${rowNumber}: Difficulty must be Easy, Medium, or Hard.`,
          );
        const questionUrl = cell(row, "Question Paper Link");
        const markingUrl = cell(row, "Marking Scheme Link");
        const solutionVideoUrl = cell(row, "Solution Video URL");
        for (const [label, url] of [
          ["Question Paper Link", questionUrl],
          ["Marking Scheme Link", markingUrl],
          ["Solution Video URL", solutionVideoUrl],
        ] as const) {
          if (!url) continue;
          try {
            const parsed = new URL(url);
            if (
              parsed.protocol !== "https:" ||
              parsed.username ||
              parsed.password
            )
              throw new Error();
          } catch {
            throw new Error(
              `Row ${rowNumber}: ${label} must be a valid HTTPS URL.`,
            );
          }
        }
        if (!questionUrl)
          throw new Error(`Row ${rowNumber}: Question Paper Link is required.`);
        const link = (url: string): ModelPaperFile | null =>
          url ? { sourceType: "link", url } : null;
        return {
          ...blank(),
          subjectId: subject.id,
          paperType,
          difficulty,
          questionPaper: link(questionUrl),
          markingScheme: link(markingUrl),
          description: cell(row, "Description"),
          tagsText: cell(row, "Tags"),
          solutionVideoUrl,
        };
      });
      setRows(imported);
      setImportNotice(
        `${imported.length} row${imported.length === 1 ? "" : "s"} imported. Review the papers below before saving.`,
      );
      setError("");
    } catch (cause) {
      setImportNotice("");
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not read the Excel file.",
      );
    }
  }

  useEffect(() => {
    void Promise.all(
      ["sessions", "classes", "subjects"].map((type) =>
        fetch(`/api/admin/master-data?type=${type}`, {
          cache: "no-store",
        }).then((r) => r.json()),
      ),
    )
      .then(([s, c, sub]) => {
        setSessions(s.items);
        setClasses(c.items);
        setSubjects(sub.items);
        setSessionId(
          s.items.find((x: Master & { isCurrent?: boolean }) => x.isCurrent)
            ?.id ||
            s.items[0]?.id ||
            "",
        );
        setClassId(c.items[0]?.id || "");
      })
      .catch(() => setError("Master data could not be loaded."));
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const session = sessions.find((x) => x.id === sessionId)?.name || "";
      const schoolClass = classes.find((x) => x.id === classId)?.name || "";
      const payloadRows = rows.map((row) => {
        const subject = subjects.find((x) => x.id === row.subjectId);
        if (!row.questionPaper)
          throw new Error(
            `Question paper required for ${subject?.name || "each subject"}.`,
          );
        return {
          ...row,
          title: `CBSE ${schoolClass} ${subject?.name || "Subject"} ${row.paperType} ${session}`,
          tags: row.tagsText
            .split(/[,;]/)
            .map((tag) => tag.trim())
            .filter(Boolean),
          streamId: null,
          examTypeId: null,
          isPublished: false,
        };
      });
      const response = await fetch("/api/admin/cbse-model-papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bulk-create",
          sessionId,
          classId,
          rows: payloadRows,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Bulk upload failed.");
      onDone(
        `${result.created} model paper${result.created === 1 ? "" : "s"} added as drafts.`,
      );
      setRows([blank()]);
      setImportNotice("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Bulk upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-2xl border border-orange-200 bg-white p-5"
    >
      <div>
        <h2 className="text-lg font-bold text-[#142456]">Bulk upload papers</h2>
        <p className="text-sm text-slate-600">
          Choose one session and class, then add a paper row for each subject.
          Rows save as drafts.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={downloadTemplate}
            className="rounded-lg border px-3 py-2 text-sm font-semibold text-blue-800 underline"
          >
            Download Excel format
          </button>
          <FieldLabel className="text-sm font-semibold">
            Import Excel
            <input
              type="file"
              accept=".xlsx,.xls"
              className="ml-2 max-w-full text-sm font-normal"
              disabled={busy}
              onChange={(event) => {
                void importExcel(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </FieldLabel>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Use HTTPS document links in the spreadsheet. To upload PDF files
          directly to ImageKit, use the manual paper form below. Excel imports
          are saved as drafts.
        </p>
      </div>
      <ToastOnMessage message={error} variant="error" />
      <ToastOnMessage message={importNotice} variant="success" />
      <div className="grid gap-4 md:grid-cols-2">
        <FieldLabel className="text-sm font-semibold">
          Session
          <Select
            required
            className="mt-1 w-full rounded-lg border p-2.5"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
          >
            {sessions.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="text-sm font-semibold">
          Class
          <Select
            required
            className="mt-1 w-full rounded-lg border p-2.5"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
          >
            {classes.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </Select>
        </FieldLabel>
      </div>
      {rows.map((row, index) => (
        <fieldset
          key={index}
          className="grid gap-4 rounded-xl border p-4 md:grid-cols-2"
        >
          <legend className="px-2 font-semibold">Paper {index + 1}</legend>
          <FieldLabel className="text-sm font-semibold">
            Subject
            <Select
              required
              className="mt-1 w-full rounded-lg border p-2.5"
              value={row.subjectId}
              onChange={(e) =>
                setRows((old) =>
                  old.map((x, i) =>
                    i === index ? { ...x, subjectId: e.target.value } : x,
                  ),
                )
              }
            >
              <option value="">Choose subject</option>
              {subjects
                .filter((x) => x.isActive !== false)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
            </Select>
          </FieldLabel>
          <FieldLabel className="text-sm font-semibold">
            Paper type
            <Select
              className="mt-1 w-full rounded-lg border p-2.5"
              value={row.paperType}
              onChange={(e) =>
                setRows((old) =>
                  old.map((x, i) =>
                    i === index
                      ? { ...x, paperType: e.target.value as Row["paperType"] }
                      : x,
                  ),
                )
              }
            >
              {PAPER_TYPES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          </FieldLabel>
          <FieldLabel className="text-sm font-semibold">
            Difficulty
            <Select
              className="mt-1 w-full rounded-lg border p-2.5"
              value={row.difficulty}
              onChange={(e) =>
                setRows((old) =>
                  old.map((x, i) =>
                    i === index
                      ? {
                          ...x,
                          difficulty: e.target.value as Row["difficulty"],
                        }
                      : x,
                  ),
                )
              }
            >
              {PAPER_DIFFICULTIES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          </FieldLabel>
          <FileOrLinkInput
            label={`Question Paper ${index + 1}`}
            required
            value={row.questionPaper}
            sessionId={sessionId}
            classId={classId}
            subjectId={row.subjectId}
            onChange={(value) =>
              setRows((old) =>
                old.map((x, i) =>
                  i === index ? { ...x, questionPaper: value } : x,
                ),
              )
            }
          />
          <FileOrLinkInput
            label={`Marking Scheme ${index + 1}`}
            value={row.markingScheme}
            sessionId={sessionId}
            classId={classId}
            subjectId={row.subjectId}
            onChange={(value) =>
              setRows((old) =>
                old.map((x, i) =>
                  i === index ? { ...x, markingScheme: value } : x,
                ),
              )
            }
          />
          {rows.length > 1 && (
            <button
              type="button"
              className="justify-self-start text-sm text-red-700 underline"
              onClick={() =>
                setRows((old) => old.filter((_, i) => i !== index))
              }
            >
              Remove row
            </button>
          )}
        </fieldset>
      ))}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="rounded-lg border px-4 py-2.5 text-sm font-semibold"
          onClick={() => setRows((old) => [...old, blank()])}
          disabled={rows.length >= 100}
        >
          Add another paper
        </button>
        <button
          disabled={busy}
          className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          {busy ? "Saving papers…" : "Save all as drafts"}
        </button>
      </div>
    </form>
  );
}
