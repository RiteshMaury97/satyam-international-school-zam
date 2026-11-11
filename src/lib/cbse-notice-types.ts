import { z } from "zod";

export const CBSE_NOTICE_STATUSES = [
  "draft",
  "pending",
  "published",
  "unpublished",
] as const;
export const CBSE_NOTICE_CLASS_SCOPE = [
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
] as const;
export const CBSE_NOTICE_SOURCE_TAGS = ["CBSE", "School"] as const;
export type CbseNoticeStatus = (typeof CBSE_NOTICE_STATUSES)[number];

export const CBSE_NOTICE_CATEGORIES = [
  "Examination",
  "Academic",
  "Affiliation",
  "Curriculum",
  "Registration",
  "LOC (List of Candidates)",
  "Admit Card",
  "Date Sheet",
  "Practical Examination",
  "Result",
  "Assessment",
  "Competency-Based Education",
  "Training and Workshops",
  "Teacher Recruitment / Training",
  "School Administration",
  "Sports",
  "Scholarship",
  "Circular",
  "General Instructions",
  "Important Announcement",
] as const;

export const cbseAttachmentSchema = z.object({
  name: z.string().trim().max(300),
  language: z.string().trim().max(40).nullable(),
  fileType: z.string().trim().max(40),
  originalUrl: z
    .url()
    .max(2048)
    .refine(
      (value) => new URL(value).protocol === "https:",
      "Attachment URLs must use HTTPS.",
    ),
  fileSize: z.string().trim().max(40).nullable(),
}).strict();

export const cbseNoticeEditableSchema = z.object({
  title: z.string().trim().min(3).max(800),
  description: z.string().trim().max(12000),
  noticeNumber: z.string().trim().max(160).nullable(),
  categories: z.array(z.string().trim().min(1).max(100)).max(10),
  tags: z.array(z.string().trim().min(1).max(80)).max(40),
  targetAudience: z.array(z.string().trim().min(1).max(80)).max(20),
  classes: z.array(z.string().trim().min(1).max(40)).max(20),
  subjects: z.array(z.string().trim().min(1).max(80)).max(30),
  academicSession: z.string().trim().max(40).nullable(),
  publicationDate: z.string().trim().max(40).nullable(),
  effectiveDate: z.string().trim().max(40).nullable(),
  attachments: z.array(cbseAttachmentSchema).max(30),
  languages: z.array(z.string().trim().min(1).max(40)).max(10),
  status: z.enum(CBSE_NOTICE_STATUSES),
  isFeatured: z.boolean(),
  isPinned: z.boolean(),
}).strict();

export type CbseNoticeEditable = z.infer<typeof cbseNoticeEditableSchema>;

export type CbseNotice = CbseNoticeEditable & {
  id: string;
  noticeId: string;
  sourceName: (typeof CBSE_NOTICE_SOURCE_TAGS)[number];
  sourcePageUrl: string;
  originalNoticeUrl: string | null;
  isAutomatic: boolean;
  isPublished: boolean;
  favoriteCount: number;
  expiresAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  lastCheckedAt: string | null;
  revisionHistory: Array<Record<string, unknown>>;
  metadata: Record<string, unknown>;
};

export type PublicCbseNotice = Pick<
  CbseNotice,
  | "id"
  | "noticeId"
  | "title"
  | "description"
  | "noticeNumber"
  | "categories"
  | "tags"
  | "targetAudience"
  | "classes"
  | "subjects"
  | "academicSession"
  | "publicationDate"
  | "effectiveDate"
  | "sourceName"
  | "sourcePageUrl"
  | "originalNoticeUrl"
  | "attachments"
  | "languages"
  | "isFeatured"
  | "isPinned"
>;
