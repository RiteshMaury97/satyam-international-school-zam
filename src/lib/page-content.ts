import "server-only";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export type PageBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "richText"; text: string }
  | { type: "list"; items: string[] };

export type SchoolPageDocument = {
  slug: string;
  title: string;
  blocks: PageBlock[];
  updatedAt?: unknown;
  portraitImagePublicId?: string;
  content?: Record<string, unknown>;
};

const PAGE_SLUGS = [
  "about-school",
  "directors-desk",
  "general-instruction",
  "principal-desk",
  "student-leadership",
  "special-features",
  "admission-procedure",
  "academic-system",
  "co-curricular-activities",
  "mode-of-admission",
  "school-uniform",
] as const;

export type SchoolPageSlug = (typeof PAGE_SLUGS)[number];
export type AboutPageSlug = Extract<
  SchoolPageSlug,
  | "about-school"
  | "directors-desk"
  | "general-instruction"
  | "principal-desk"
  | "student-leadership"
  | "special-features"
>;
export type InfoPageSlug = Extract<
  SchoolPageSlug,
  | "admission-procedure"
  | "academic-system"
  | "co-curricular-activities"
  | "mode-of-admission"
  | "school-uniform"
>;

export function isSchoolPageSlug(value: string): value is SchoolPageSlug {
  return PAGE_SLUGS.includes(value as SchoolPageSlug);
}

export function isAboutPageSlug(value: string): value is AboutPageSlug {
  return [
    "about-school",
    "directors-desk",
    "general-instruction",
    "principal-desk",
    "student-leadership",
    "special-features",
  ].includes(value as AboutPageSlug);
}

export function isInfoPageSlug(value: string): value is InfoPageSlug {
  return [
    "admission-procedure",
    "academic-system",
    "co-curricular-activities",
    "mode-of-admission",
    "school-uniform",
  ].includes(value as InfoPageSlug);
}

export const getSchoolPage = unstable_cache(
  async (slug: SchoolPageSlug): Promise<SchoolPageDocument | null> => {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("pages")
      .doc(slug)
      .get();

    if (!snapshot.exists) return null;

    const data = snapshot.data();
    if (!data || typeof data.title !== "string") return null;
    const rawBlocks = Array.isArray(data.blocks) ? data.blocks : [];

    const blocks = rawBlocks.filter((block): block is PageBlock => {
      if (typeof block !== "object" || block === null || !("type" in block))
        return false;
      if (!("text" in block) && !("items" in block)) return false;
      if (
        block.type === "heading" ||
        block.type === "paragraph" ||
        block.type === "richText"
      ) {
        return "text" in block && typeof block.text === "string";
      }
      if (block.type === "list") {
        return (
          "items" in block &&
          Array.isArray(block.items) &&
          block.items.every((item: unknown) => typeof item === "string")
        );
      }
      return false;
    });

    return {
      slug,
      title: data.title,
      blocks,
      updatedAt: data.updatedAt,
      portraitImagePublicId:
        typeof data.portraitImagePublicId === "string"
          ? data.portraitImagePublicId
          : undefined,
      content:
        typeof data.content === "object" &&
        data.content !== null &&
        !Array.isArray(data.content)
          ? (data.content as Record<string, unknown>)
          : undefined,
    };
  },
  ["school-page-content"],
  { revalidate: 3600, tags: ["school-pages"] },
);
