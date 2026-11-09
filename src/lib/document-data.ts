import "server-only";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export type SchoolDocument = {
  id: string;
  title: string;
  category: string;
  className: string;
  academicYear: string;
  fileSize: string;
  secureUrl: string;
  publicId: string;
  fileName: string;
  order: number;
};

export type DocumentPageConfig = {
  slug: string;
  title: string;
  category: string;
  academicYear?: string;
  classFilter: boolean;
  fixedClass?: string;
};

export const DOCUMENT_PAGE_CONFIG: Record<string, DocumentPageConfig> = {
  "class-time-table": {
    slug: "class-time-table",
    title: "Class Time Table",
    category: "class-time-table",
    classFilter: true,
  },
  "model-paper": {
    slug: "model-paper",
    title: "Model Paper",
    category: "model-paper",
    classFilter: true,
  },
  "annual-exam-time-table": {
    slug: "annual-exam-time-table",
    title: "Annual Exam Time Table",
    category: "annual-exam-time-table",
    classFilter: true,
  },
  "half-yearly-time-table": {
    slug: "half-yearly-time-table",
    title: "Half Yearly Time Table",
    category: "half-yearly-time-table",
    classFilter: true,
  },
  "sis-syllabus-2025-26": {
    slug: "sis-syllabus-2025-26",
    title: "SiS Syllabus 2025-26",
    category: "sis-syllabus",
    academicYear: "2025-26",
    classFilter: true,
  },
  "cbse-class-9-curriculum": {
    slug: "cbse-class-9-curriculum",
    title: "CBSE Class 9 Curriculum",
    category: "cbse-curriculum",
    classFilter: false,
    fixedClass: "9",
  },
  "cbse-class-10-curriculum": {
    slug: "cbse-class-10-curriculum",
    title: "CBSE Class 10 Curriculum",
    category: "cbse-curriculum",
    classFilter: false,
    fixedClass: "10",
  },
};

function normalize(value: unknown): string {
  return typeof value === "string"
    ? value
        .trim()
        .toLowerCase()
        .replace(/[–—]/g, "-")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    : "";
}

function fileSizeLabel(data: Record<string, unknown>): string {
  if (typeof data.fileSize === "string" && data.fileSize.trim())
    return data.fileSize.trim();
  const bytes =
    typeof data.bytes === "number"
      ? data.bytes
      : typeof data.fileSize === "number"
        ? data.fileSize
        : 0;
  if (!bytes || bytes < 0) return "Size unavailable";
  const units = ["B", "KB", "MB", "GB"];
  const unit = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** unit;
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

export const getPublishedSchoolDocuments = unstable_cache(
  async (): Promise<SchoolDocument[]> => {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("documents")
      .get();
    return snapshot.docs
      .flatMap((doc) => {
        const data = doc.data();
        if (data.published !== true && data.status !== "published") return [];
        const title = typeof data.title === "string" ? data.title.trim() : "";
        const secureUrl =
          typeof data.secure_url === "string"
            ? data.secure_url
            : typeof data.secureUrl === "string"
              ? data.secureUrl
              : "";
        if (!title || !secureUrl || !/^https:\/\//i.test(secureUrl)) return [];
        return [
          {
            id: doc.id,
            title,
            category: normalize(data.category),
            className:
              typeof data.class === "string"
                ? data.class
                : typeof data.className === "string"
                  ? data.className
                  : "",
            academicYear:
              typeof data.academicYear === "string"
                ? data.academicYear
                : typeof data.year === "string"
                  ? data.year
                  : "",
            fileSize: fileSizeLabel(data),
            secureUrl,
            publicId:
              typeof data.public_id === "string"
                ? data.public_id
                : typeof data.publicId === "string"
                  ? data.publicId
                  : "",
            fileName: typeof data.fileName === "string" ? data.fileName : "",
            order: typeof data.order === "number" ? data.order : 0,
          },
        ];
      })
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  },
  ["school-documents"],
  { revalidate: 3600, tags: ["school-documents"] },
);

export async function getDocumentsForPage(
  config: DocumentPageConfig,
): Promise<SchoolDocument[]> {
  const documents = await getPublishedSchoolDocuments();
  return documents.filter((document) => {
    const categoryMatch = document.category === normalize(config.category);
    const yearMatch =
      !config.academicYear ||
      normalize(document.academicYear) === normalize(config.academicYear);
    const classMatch =
      !config.fixedClass ||
      normalize(document.className).replace(/^class-/, "") ===
        normalize(config.fixedClass);
    return categoryMatch && yearMatch && classMatch;
  });
}

export function getDocumentClasses(documents: SchoolDocument[]): string[] {
  return [
    ...new Set(
      documents.map((document) => document.className.trim()).filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}
