import "server-only";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export type DisclosureRow = {
  id: string;
  label: string;
  value: string;
  order: number;
  fileUrl: string;
  fileName: string;
};

export type DisclosureSection = {
  id: string;
  title: string;
  rows: DisclosureRow[];
};

export type DisclosureDocument = {
  id: string;
  title: string;
  section: string;
  className: string;
  academicYear: string;
  secureUrl: string;
  fileName: string;
  order: number;
};

export type TeachingStaffRow = {
  id: string;
  name: string;
  role: string;
  qualification: string;
  experience: string;
  order: number;
};

const SECTION_DEFINITIONS = [
  {
    id: "general-information",
    title: "General information",
    fields: [
      ["school-name", "Name of school"],
      ["school-address", "Complete address"],
      ["phone", "Contact number"],
      ["email", "Email address"],
      ["principal", "Name of principal"],
      ["affiliation-number", "Affiliation number"],
      ["school-code", "School code"],
      ["year-of-establishment", "Year of establishment"]
    ]
  },
  {
    id: "documents-and-information",
    title: "Documents and information",
    fields: [
      ["recognition-certificate", "Recognition certificate"],
      ["affiliation-certificate", "Affiliation certificate"],
      ["building-safety", "Building safety certificate"],
      ["fire-safety", "Fire safety certificate"],
      ["sanitation", "Sanitation certificate"],
      ["fee-structure", "Fee structure"],
      ["academic-calendar", "Academic calendar"]
    ]
  },
  {
    id: "results-and-academics",
    title: "Results and academics",
    fields: [
      ["board-results", "Board examination results"],
      ["pass-percentage", "Pass percentage"],
      ["academic-session", "Academic session"],
      ["curriculum", "Curriculum details"],
      ["student-strength", "Number of students"]
    ]
  },
  {
    id: "staff-teaching",
    title: "Staff (teaching)",
    fields: [
      ["teacher-count", "Total number of teachers"],
      ["pgt-count", "Number of PGT teachers"],
      ["tgt-count", "Number of TGT teachers"],
      ["prt-count", "Number of PRT teachers"],
      ["student-teacher-ratio", "Student teacher ratio"]
    ]
  },
  {
    id: "school-infrastructure",
    title: "School infrastructure",
    fields: [
      ["campus-area", "Campus area"],
      ["classrooms", "Number of classrooms"],
      ["laboratories", "Laboratories"],
      ["library", "Library details"],
      ["computer-lab", "Computer laboratory"],
      ["internet", "Internet facility"],
      ["playground", "Playground"],
      ["accessibility", "Accessibility facilities"]
    ]
  }
] as const;

function clean(value: unknown): string {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
}

function normalize(value: unknown): string {
  return clean(value).toLowerCase().replace(/[–—]/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function dateValue(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "object" && value !== null && "toDate" in value && typeof value.toDate === "function") {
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
  lastUpdated: string;
};

export const getPublicDisclosure = unstable_cache(
  async (): Promise<PublicDisclosureData> => {
    const db = getFirebaseAdminFirestore();
    const [disclosureSnapshot, documentsSnapshot, staffSnapshot] = await Promise.all([
      db.collection("disclosure").get(),
      db.collection("documents").get(),
      db.collection("staff").get()
    ]);

    const disclosureRecords = disclosureSnapshot.docs.flatMap((doc) => {
      const data = doc.data();
      if (data.published !== true && data.status !== "published") return [];
      const section = normalize(data.section ?? data.category);
      const key = normalize(data.key ?? data.field ?? doc.id);
      return [{
        id: doc.id,
        section,
        key,
        label: clean(data.label ?? data.title),
        value: clean(data.value ?? data.description),
        order: typeof data.order === "number" ? data.order : 0,
        updatedAt: Math.max(dateValue(data.updatedAt), dateValue(data.createdAt))
      }];
    });

    const documents: DisclosureDocument[] = documentsSnapshot.docs.flatMap((doc) => {
      const data = doc.data();
      if (data.published !== true && data.status !== "published") return [];
      const category = normalize(data.category);
      const section = normalize(data.disclosureSection ?? data.section ?? (category.includes("disclosure") ? "documents-and-information" : ""));
      const secureUrl = clean(data.secure_url ?? data.secureUrl);
      if (!section || !clean(data.title) || !/^https:\/\//i.test(secureUrl)) return [];
      return [{
        id: doc.id,
        title: clean(data.title),
        section,
        className: clean(data.class ?? data.className),
        academicYear: clean(data.academicYear ?? data.year),
        secureUrl,
        fileName: clean(data.fileName),
        order: typeof data.order === "number" ? data.order : 0
      }];
    });

    const sections: DisclosureSection[] = SECTION_DEFINITIONS.map((definition) => {
      const defaults: Record<string, string> = {
        "school-name": "Satyam International School",
        "school-address": "Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232326, India",
        phone: "+91 9336950476 / +91 8737000309",
        email: "sischoolzam@gmail.com"
      };
      const rows = definition.fields.map(([key, label]) => {
        const match = disclosureRecords.find((record) =>
          record.section === normalize(definition.id) &&
          (record.key === normalize(key) || record.key === normalize(label))
        );
        return {
          id: match?.id ?? key,
          label: match?.label || label,
          value: match?.value || defaults[key] || "{{Information to be provided by the school}}",
          order: match?.order ?? 0,
          fileUrl: "",
          fileName: ""
        };
      });
      const extraRows = disclosureRecords
        .filter((record) => record.section === normalize(definition.id))
        .filter((record) => !rows.some((row) => row.id === record.id))
        .map((record) => ({
          id: record.id,
          label: record.label || "{{Disclosure item title to be provided}}",
          value: record.value || "{{Information to be provided by the school}}",
          order: record.order,
          fileUrl: "",
          fileName: ""
        }));
      const sectionDocuments = documents
        .filter((document) => document.section === normalize(definition.id))
        .map((document) => ({
          id: document.id,
          label: document.title,
          value: [document.className, document.academicYear].filter(Boolean).join(" · "),
          order: document.order,
          fileUrl: document.secureUrl,
          fileName: document.fileName
        }));
      return {
        id: definition.id,
        title: definition.title,
        rows: [...rows, ...extraRows, ...sectionDocuments].sort((a, b) => a.order - b.order || a.label.localeCompare(b.label))
      };
    });

    const teachingStaff: TeachingStaffRow[] = staffSnapshot.docs.flatMap((doc) => {
      const data = doc.data();
      if (data.published !== true && data.status !== "published") return [];
      if (!normalize(data.department).includes("teach")) return [];
      const name = clean(data.name);
      if (!name) return [];
      return [{
        id: doc.id,
        name,
        role: clean(data.role ?? data.designation) || "{{Designation to be provided}}",
        qualification: clean(data.qualification ?? data.educationalQualification) || "{{Qualification to be provided}}",
        experience: clean(data.experience ?? data.experienceYears) || "{{Experience to be provided}}",
        order: typeof data.order === "number" ? data.order : 0
      }];
    }).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

    const timestamps = [
      ...disclosureSnapshot.docs.filter((doc) => doc.data().published === true || doc.data().status === "published")
        .map((doc) => Math.max(dateValue(doc.data().updatedAt), dateValue(doc.data().createdAt))),
      ...documentsSnapshot.docs.filter((doc) => doc.data().published === true || doc.data().status === "published")
        .map((doc) => Math.max(dateValue(doc.data().updatedAt), dateValue(doc.data().createdAt))),
      ...staffSnapshot.docs.filter((doc) => doc.data().published === true || doc.data().status === "published")
        .map((doc) => Math.max(dateValue(doc.data().updatedAt), dateValue(doc.data().createdAt)))
    ].filter((value) => value > 0);
    const lastUpdated = timestamps.length
      ? new Date(Math.max(...timestamps)).toISOString()
      : "";

    return { sections, teachingStaff, lastUpdated };
  },
  ["school-public-disclosure"],
  { revalidate: 3600, tags: ["school-disclosure", "school-documents", "school-staff"] }
);
