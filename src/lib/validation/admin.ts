import { z } from "zod";
import { personNameSchema } from "@/lib/validation/fields";
import {
  isAdminPermission,
  type AdminPermission,
} from "@/lib/admin-permissions";

const boundedId = z.string().trim().min(1).max(128);
const permissionSchema = z
  .string()
  .refine(isAdminPermission, "Select a valid permission")
  .transform((value) => value as AdminPermission);

export const adminProfileUpdateSchema = z
  .object({
    displayName: personNameSchema,
    photoURL: z
      .string()
      .trim()
      .max(2048)
      .refine(
        (value) => !value || /^https:\/\//i.test(value),
        "Profile image must use a secure HTTPS URL.",
      ),
  })
  .strict();

export const adminRoleInputSchema = z
  .object({
    key: z
      .string()
      .trim()
      .toLowerCase()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9_-]+$/),
    name: z.string().trim().min(2).max(60),
    description: z.string().trim().max(240),
    permissions: z.array(permissionSchema).max(500),
    restrictAssignedCreated: z.boolean().optional(),
  })
  .strict();

export const adminRoleUpdateSchema = z
  .object({
    id: boundedId,
    name: z.string().trim().min(2).max(60),
    description: z.string().trim().max(240),
    permissions: z.array(permissionSchema).max(500),
    restrictAssignedCreated: z.boolean().optional(),
  })
  .strict();
export const adminRoleIdSchema = z.object({ id: boundedId }).strict();

export const adminUserCreateSchema = z
  .object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3)
      .max(30)
      .regex(/^[a-z0-9._-]{3,30}$/),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
    displayName: personNameSchema,
    roleIds: z.array(boundedId).min(1).max(10),
  })
  .strict();

export const adminRoleAssignmentSchema = z
  .object({
    uid: boundedId,
    roleIds: z.array(boundedId).max(10),
    extraPermissions: z.array(permissionSchema).max(500).default([]),
    deniedPermissions: z.array(permissionSchema).max(500).default([]),
    isActive: z.boolean().default(true),
  })
  .strict();

export const submissionAttachmentQuerySchema = z
  .object({
    id: boundedId,
    collection: z.enum(["studentComplaints", "admissionEnquiries"]),
    kind: z.string().trim().min(1).max(80).optional(),
  })
  .strict();

export const careerDocumentRouteParamsSchema = z
  .object({
    applicationId: boundedId,
    documentId: boundedId,
  })
  .strict();

export const careerApplicationRouteParamsSchema = z
  .object({
    // Existing confirmation emails used 10 hex characters; new IDs use UUID entropy.
    applicationId: z
      .string()
      .regex(/^SIS-CAREER-\d{4}-(?:[A-F0-9]{10}|[A-F0-9]{32})$/),
  })
  .strict();
export const careerJobSlugSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(1)
      .max(140)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();
export const careerApplicationQuerySchema = z
  .object({ job: z.string().trim().max(128).optional().default("") })
  .strict();
export const noticeRouteParamsSchema = z
  .object({ noticeId: z.string().regex(/^[a-f0-9]{64}$/) })
  .strict();
export const noticeCursorSchema = z
  .object({
    cursor: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
  })
  .strict();

const boundedText = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => boundedText(max).optional().default("");
const optionalOrder = z.coerce.number().int().min(0).max(100000).optional();
const recordBase = {
  id: z.string().trim().max(128).optional(),
  status: z.enum(["draft", "published"]).optional(),
  published: z.boolean().optional(),
};
export const adminGalleryPhotoSchema = z
  .object({
    title: boundedText(160).min(1),
    public_id: boundedText(240).optional(),
    secure_url: z.url().optional(),
    alt: boundedText(200).optional(),
  })
  .strict()
  .refine(
    (photo) => Boolean(photo.public_id || photo.secure_url),
    "Provide a photo ID or secure URL.",
  );

export const adminSiteSettingsSchema = z
  .object({
    feeStructure: boundedText(10000),
    admissionOpen: z.boolean(),
    heroTitle: boundedText(200),
    heroDescription: boundedText(2000),
    contactPhonePrimary: boundedText(40),
    contactPhoneSecondary: boundedText(40),
    contactEmail: z.email().max(254),
    contactAddress: boundedText(500),
    officeHours: boundedText(200),
  })
  .strict();

export const adminLegacyCalendarEventSchema = z
  .object({
    ...recordBase,
    title: boundedText(200).min(1),
    date: z.iso.date(),
    type: boundedText(80).min(1),
    description: boundedText(2000),
    academicYear: boundedText(20),
    order: optionalOrder,
  })
  .strict();

const realCalendarDate = z.iso.date();
const calendarTime = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
  .or(z.literal(""));
export const adminCalendarEventSchema = z
  .object({
    id: boundedId.optional(),
    title: boundedText(200).min(1),
    description: boundedText(2000).optional().default(""),
    type: z.enum(["holiday", "event", "exam", "vacation", "meeting", "other"]),
    startDate: realCalendarDate,
    endDate: realCalendarDate,
    isAllDay: z.boolean().default(true),
    startTime: calendarTime.optional().default(""),
    endTime: calendarTime.optional().default(""),
    sessionId: boundedId,
    classIds: z.array(boundedId).max(100).default([]),
    isPublished: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .strict()
  .refine((event) => event.endDate >= event.startDate, {
    message: "End date must be on or after start date.",
    path: ["endDate"],
  })
  .refine(
    (event) => event.isAllDay || Boolean(event.startTime && event.endTime),
    { message: "Enter both times for a timed event.", path: ["startTime"] },
  )
  .refine(
    (event) =>
      !event.startTime || !event.endTime || event.endTime > event.startTime,
    { message: "End time must be later than start time.", path: ["endTime"] },
  );

export const adminGallerySchema = z
  .object({
    ...recordBase,
    title: boundedText(200).min(1),
    date: optionalText(40),
    coverTitle: optionalText(200),
    coverPublicId: optionalText(240),
    coverUrl: z
      .union([z.literal(""), z.url()])
      .optional()
      .default(""),
    photosJson: boundedText(30000),
  })
  .strict();

export const adminStaffSchema = z
  .object({
    ...recordBase,
    name: boundedText(120).min(1),
    role: boundedText(120),
    department: boundedText(120),
    qualification: boundedText(300),
    experience: boundedText(120),
    photoAlt: boundedText(200),
    photoUrl: z
      .union([z.literal(""), z.url()])
      .optional()
      .default(""),
    photoPublicId: boundedText(240),
    order: optionalOrder,
  })
  .strict();

export const adminPageSchema = z
  .object({
    id: boundedId.optional(),
    slug: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: boundedText(200).min(1),
    blocks: z.array(z.record(z.string(), z.unknown())).max(100),
    content: z.record(z.string(), z.unknown()),
    portraitImagePublicId: boundedText(240).optional(),
    status: z.enum(["draft", "published"]),
  })
  .strict();

export const adminNewsSchema = z
  .object({
    ...recordBase,
    title: boundedText(200).min(1),
    date: z.iso.date(),
    className: boundedText(40),
    session: z.string().regex(/^\d{4}-\d{2}$/),
    category: z.enum([
      "General",
      "Academic",
      "Events",
      "Circular",
      "Admission",
      "Others",
    ]),
    summary: boundedText(200),
    body: boundedText(12000).min(1),
    documentUrl: z.union([z.literal(""), z.url()]),
    documentName: boundedText(200),
    documentMode: z.enum(["upload", "link"]),
    published: z.boolean(),
    pinned: z.boolean(),
    archived: z.boolean(),
    status: z.enum(["draft", "published", "scheduled", "archived"]).optional(),
  })
  .strict();

export const adminDisclosureSchema = z
  .object({
    ...recordBase,
    section: z.enum([
      "general-information",
      "documents-and-information",
      "results-and-academics",
      "staff-teaching",
      "school-infrastructure",
    ]),
    key: boundedText(120).min(1),
    label: boundedText(200).min(1),
    value: boundedText(5000),
    order: optionalOrder,
  })
  .strict();

export const adminGalleryAlbumSchema = z
  .object({
    ...recordBase,
    title: boundedText(200).min(1),
    date: optionalText(40),
    coverTitle: optionalText(200),
    coverPublicId: optionalText(240),
    coverUrl: z
      .union([z.literal(""), z.url()])
      .optional()
      .default(""),
  })
  .strict();
export const adminGalleryPhotoRecordSchema = z
  .object({
    ...recordBase,
    albumId: boundedId,
    ...adminGalleryPhotoSchema.shape,
  })
  .strict();
export const adminMediaAssetSchema = z
  .object({
    secure_url: z.url().max(2048),
    public_id: boundedText(240).min(1),
    file_id: boundedText(128).optional(),
    format: boundedText(40),
    resource_type: z.enum(["image", "video", "raw"]),
    bytes: z
      .number()
      .int()
      .min(1)
      .max(50 * 1024 * 1024),
    folder: z.enum([
      "sis-school/images",
      "sis-school/staff",
      "sis-school/notices",
      "sis-school/teachers",
    ]),
  })
  .strict();

const noticeCategories = [
  "General",
  "Academic",
  "Events",
  "Circular",
  "Admission",
  "Others",
] as const;
export const adminSchoolNoticeSchema = z
  .object({
    ...recordBase,
    type: z.literal("School"),
    title: boundedText(200).min(1),
    date: z.iso.date(),
    category: z.enum(noticeCategories),
    className: boundedText(40),
    session: z.string().regex(/^\d{4}-\d{2}$/),
    summary: boundedText(200),
    body: boundedText(12000).min(1),
    documentUrl: z.union([z.literal(""), z.url()]),
    documentName: boundedText(200),
    documentMode: z.enum(["upload", "link"]),
    published: z.boolean(),
    pinned: z.boolean(),
    archived: z.boolean(),
    status: z.enum(["draft", "published", "scheduled", "archived"]).optional(),
  })
  .strict();

export const adminNoticeArchiveSchema = z
  .object({
    id: boundedId,
    type: z.literal("School"),
    archived: z.boolean(),
  })
  .strict();

export const adminDeleteContentQuerySchema = z
  .object({ id: boundedId })
  .strict();
export const adminSubmissionQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional().default(""),
    assignment: z.enum(["all", "unassigned", "assigned"]).optional().default("all"),
    category: z.string().trim().max(80).optional(),
    period: z.enum(["all", "7d", "30d", "year"]).optional().default("all"),
    status: z
      .enum(["all", "new", "contacted", "closed"])
      .optional()
      .default("all"),
    type: z
      .enum([
        "contactEnquiries",
        "admissionEnquiries",
        "generalEnquiries",
        "parentComplaints",
        "studentComplaints",
        "privacyRequests",
      ])
      .optional(),
  })
  .strict();
export const adminSubmissionStatusSchema = z.union([
  z
    .object({
      action: z.literal("assign"),
      id: boundedId,
      collection: z.enum(["parentComplaints", "studentComplaints"]),
      assignedTo: boundedId,
    })
    .strict(),
  z
    .object({
      action: z.literal("add-note"),
      id: boundedId,
      collection: z.enum([
        "admissionEnquiries",
        "generalEnquiries",
        "parentComplaints",
        "studentComplaints",
        "privacyRequests",
      ]),
      note: z.string().trim().min(1).max(1000),
    })
    .strict(),
  z
    .object({
      id: boundedId,
      collection: z.enum([
        "admissionEnquiries",
        "generalEnquiries",
        "parentComplaints",
        "studentComplaints",
        "privacyRequests",
      ]),
      status: z.enum(["new", "contacted", "escalated", "resolved", "closed"]),
    })
    .strict(),
]);
