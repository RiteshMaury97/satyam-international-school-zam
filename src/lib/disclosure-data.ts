import "server-only";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  DEFAULT_LINKS,
  DEFAULT_VALUES,
  SECTION_DEFINITIONS,
} from "@/lib/disclosure-config";
import type {
  BoardResult,
  DisclosureDocument,
  DisclosureRow,
  DisclosureSection,
  TeachingStaffRow,
} from "@/lib/disclosure-config";
export type {
  BoardResult,
  DisclosureRow,
  DisclosureSection,
} from "@/lib/disclosure-config";

function clean(value: unknown): string {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
}

function normalize(value: unknown): string {
  return clean(value)
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function dateValue(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    const date = (value.toDate() as Date).getTime();
    return Number.isFinite(date) ? date : 0;
  }
  if (typeof value === "string") {
    const date = Date.parse(value);
    return Number.isFinite(date) ? date : 0;
  }
  return 0;
}

export type PublicDisclosureData = {
  sections: DisclosureSection[];
  teachingStaff: TeachingStaffRow[];
  boardResults: BoardResult[];
  lastUpdated: string;
};

function documentMatchesRow(
  document: DisclosureDocument,
  row: DisclosureRow,
): boolean {
  const title = normalize(document.title);
  const fileName = normalize(document.fileName);
  return (
    title === normalize(row.label) ||
    title === normalize(row.id) ||
    Boolean(row.fileName && fileName === normalize(row.fileName)) ||
    Boolean(
      row.fileName && title === normalize(row.fileName.replace(/\.pdf$/i, "")),
    )
  );
}

export const getPublicDisclosure = unstable_cache(
  async (): Promise<PublicDisclosureData> => {
    const db = getFirebaseAdminFirestore();
    const [disclosureSnapshot, documentsSnapshot, staffSnapshot] =
      await Promise.all([
        db.collection("disclosure").get(),
        db.collection("documents").get(),
        db.collection("staff").get(),
      ]);

    const disclosureRecords = disclosureSnapshot.docs.flatMap((doc) => {
      const data = doc.data();
      if (data.published !== true && data.status !== "published") return [];
      const section = normalize(data.section ?? data.category);
      const key = normalize(data.key ?? data.field ?? doc.id);
      return [
        {
          id: doc.id,
          section,
          key,
          label: clean(data.label ?? data.title),
          value: clean(data.value ?? data.description),
          order: typeof data.order === "number" ? data.order : 0,
          updatedAt: Math.max(
            dateValue(data.updatedAt),
            dateValue(data.createdAt),
          ),
        },
      ];
    });

    const documents: DisclosureDocument[] = documentsSnapshot.docs.flatMap(
      (doc) => {
        const data = doc.data();
        if (data.published !== true && data.status !== "published") return [];
        const category = normalize(data.category);
        const section = normalize(
          data.disclosureSection ??
            data.section ??
            (category.includes("disclosure")
              ? "documents-and-information"
              : ""),
        );
        const secureUrl = clean(data.secure_url ?? data.secureUrl);
        if (!section || !clean(data.title) || !/^https:\/\//i.test(secureUrl))
          return [];
        return [
          {
            id: doc.id,
            title: clean(data.title),
            section,
            className: clean(data.class ?? data.className),
            academicYear: clean(data.academicYear ?? data.year),
            secureUrl,
            fileName: clean(data.fileName),
            order: typeof data.order === "number" ? data.order : 0,
          },
        ];
      },
    );

    const boardResults: BoardResult[] = (["class-x", "class-xii"] as const).map(
      (classKey) => {
        const resultValue = (field: string, fallback: string) =>
          disclosureRecords.find(
            (record) =>
              record.section === "results-and-academics" &&
              record.key === `${classKey}-${field}`,
          )?.value || fallback;
        return {
          className: classKey === "class-x" ? "Class X" : "Class XII",
          year: resultValue("year", "0000"),
          registered: resultValue("registered", "00"),
          passed: resultValue("passed", "00"),
          passPercentage: resultValue("pass-percentage", "00"),
          remarks: resultValue("remarks", "NA"),
        };
      },
    );

    const sections: DisclosureSection[] = SECTION_DEFINITIONS.map(
      (definition) => {
        const sectionDocuments = documents.filter(
          (document) => document.section === normalize(definition.id),
        );
        const rows = definition.fields.map(
          ([key, label, expectedFileName], fieldOrder) => {
            const match = disclosureRecords.find(
              (record) =>
                record.section === normalize(definition.id) &&
                (record.key === normalize(key) ||
                  record.key === normalize(label)),
            );
            const baseRow: DisclosureRow = {
              id: match?.id ?? key,
              label: match?.label || label,
              value:
                match?.value ||
                DEFAULT_VALUES[key] ||
                "{{Information to be provided by the school}}",
              order: match?.order ?? fieldOrder,
              fileUrl: DEFAULT_LINKS[key] || "",
              fileName: expectedFileName || "",
            };
            const attachedDocument = sectionDocuments.find((document) =>
              documentMatchesRow(document, baseRow),
            );
            return {
              ...baseRow,
              fileUrl: attachedDocument?.secureUrl || DEFAULT_LINKS[key] || "",
              fileName: attachedDocument?.fileName || expectedFileName || "",
            };
          },
        );
        const extraRows = disclosureRecords
          .filter((record) => record.section === normalize(definition.id))
          .filter((record) => !/^(class-x|class-xii)-/.test(record.key))
          .filter((record) => !rows.some((row) => row.id === record.id))
          .map((record) => ({
            id: record.id,
            label: record.label || "{{Disclosure item title to be provided}}",
            value:
              record.value || "{{Information to be provided by the school}}",
            order: record.order,
            fileUrl: "",
            fileName: "",
          }));
        const extraDocuments = sectionDocuments
          .filter(
            (document) =>
              !rows.some((row) => documentMatchesRow(document, row)),
          )
          .map((document) => ({
            id: document.id,
            label: document.title,
            value: [document.className, document.academicYear]
              .filter(Boolean)
              .join(" · "),
            order: document.order,
            fileUrl: document.secureUrl,
            fileName: document.fileName,
          }));
        return {
          id: definition.id,
          title: definition.title,
          rows: [...rows, ...extraRows, ...extraDocuments].sort(
            (a, b) => a.order - b.order || a.label.localeCompare(b.label),
          ),
        };
      },
    );

    const teachingStaff: TeachingStaffRow[] = staffSnapshot.docs
      .flatMap((doc) => {
        const data = doc.data();
        if (data.published !== true && data.status !== "published") return [];
        if (!normalize(data.department).includes("teach")) return [];
        const name = clean(data.name);
        if (!name) return [];
        return [
          {
            id: doc.id,
            name,
            role:
              clean(data.role ?? data.designation) ||
              "{{Designation to be provided}}",
            qualification:
              clean(data.qualification ?? data.educationalQualification) ||
              "{{Qualification to be provided}}",
            experience:
              clean(data.experience ?? data.experienceYears) ||
              "{{Experience to be provided}}",
            order: typeof data.order === "number" ? data.order : 0,
          },
        ];
      })
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

    const timestamps = [
      ...disclosureSnapshot.docs
        .filter(
          (doc) =>
            doc.data().published === true || doc.data().status === "published",
        )
        .map((doc) =>
          Math.max(
            dateValue(doc.data().updatedAt),
            dateValue(doc.data().createdAt),
          ),
        ),
      ...documentsSnapshot.docs
        .filter(
          (doc) =>
            doc.data().published === true || doc.data().status === "published",
        )
        .map((doc) =>
          Math.max(
            dateValue(doc.data().updatedAt),
            dateValue(doc.data().createdAt),
          ),
        ),
      ...staffSnapshot.docs
        .filter(
          (doc) =>
            doc.data().published === true || doc.data().status === "published",
        )
        .map((doc) =>
          Math.max(
            dateValue(doc.data().updatedAt),
            dateValue(doc.data().createdAt),
          ),
        ),
    ].filter((value) => value > 0);
    const lastUpdated = timestamps.length
      ? new Date(Math.max(...timestamps)).toISOString()
      : "";

    return { sections, teachingStaff, boardResults, lastUpdated };
  },
  ["school-public-disclosure"],
  {
    revalidate: 3600,
    tags: ["school-disclosure", "school-documents", "school-staff"],
  },
);
