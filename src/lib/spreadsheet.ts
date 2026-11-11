import * as XLSX from "xlsx";

export async function readSpreadsheetRows(
  file: File,
  maxBytes = 10 * 1024 * 1024,
): Promise<Record<string, unknown>[]> {
  if (file.size > maxBytes)
    throw new Error("Choose a spreadsheet smaller than 10 MB.");
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) throw new Error("The spreadsheet has no worksheet.");
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });
}
