export type CareerFileKind = "resume" | "photo" | "document";

const extensions: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

export function validateCareerFile(
  type: string,
  size: number,
  bytes: Buffer,
  kind: CareerFileKind,
  fileName = "",
): string {
  const extension = extensions[type];
  const originalExtension = fileName.split(".").pop()?.toLowerCase();
  const extensionMatches = !fileName || originalExtension === extension || (extension === "jpg" && originalExtension === "jpeg");
  const safeName = !fileName || (fileName.length <= 180 && !(/[\\/\u0000-\u001f\u007f]/.test(fileName)) && fileName !== "." && fileName !== "..");
  if (!extension || !extensionMatches || !safeName || size <= 0 || size > 5 * 1024 * 1024)
    throw new Error(
      "Each document must be a PDF, JPG or PNG no larger than 5 MB.",
    );
  if (
    (kind === "resume" && type !== "application/pdf") ||
    (kind === "photo" && !type.startsWith("image/"))
  )
    throw new Error(
      kind === "resume" ? "Resume must be a PDF." : "Photo must be JPG or PNG.",
    );
  const valid =
    (type === "application/pdf" &&
      bytes.subarray(0, 5).toString() === "%PDF-") ||
    (type === "image/jpeg" &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff) ||
    (type === "image/png" &&
      bytes
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
  if (!valid) throw new Error("A document does not match its file type.");
  return extension;
}
