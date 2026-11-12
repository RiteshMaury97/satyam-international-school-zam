import { z } from "zod";

export const schoolDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export const schoolDaySchema = z.enum(schoolDays);

export const teacherSchema = z.object({
  name: z.string().trim().min(1).max(120),
  photoUrl: z.union([z.literal(""), z.url()]).default(""),
  photoFileId: z.string().trim().max(128).default(""),
  designation: z.string().trim().max(120).default(""),
  qualification: z.string().trim().max(300).default(""),
  experience: z.string().trim().max(100).default(""),
  email: z.union([z.literal(""), z.email()]).default(""),
  phone: z.string().trim().max(40).default(""),
  subjectIds: z.array(z.string().trim().min(1).max(128)).max(30).default([]),
  bio: z.string().trim().max(4000).default(""),
  joiningDate: z.string().trim().max(20).default(""),
  isActive: z.boolean().default(true),
});

export const classSchema = z.object({
  name: z.string().trim().min(1).max(60),
  section: z.string().trim().max(30).default(""),
  order: z.number().int().min(0).max(10000).default(0),
});

export const masterClassSchema = z.object({
  name: z.string().trim().min(1).max(60),
  sectionIds: z.array(z.string().trim().min(1).max(128)).max(30).default([]),
  // Retained while the legacy class.section field is migrated in Phase 2.
  section: z.string().trim().max(30).default(""),
  order: z.number().int().min(0).max(10000).default(0),
  isActive: z.boolean().default(true),
  createdAt: z.string().optional(),
});

export const masterSubjectSchema = z.object({
  name: z.string().trim().min(1).max(100),
  code: z
    .string()
    .trim()
    .min(1)
    .max(30)
    .transform((value) => value.toUpperCase()),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
  createdAt: z.string().optional(),
});

export const masterSectionSchema = z.object({
  name: z.string().trim().min(1).max(40),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
  createdAt: z.string().optional(),
});

export const masterSessionSchema = z
  .object({
    name: z.string().trim().min(4).max(20),
    startDate: z.string().max(20).default(""),
    endDate: z.string().max(20).default(""),
    isCurrent: z.boolean().default(false),
    isActive: z.boolean().default(true),
    order: z.number().int().min(0).max(10000).default(0),
    createdAt: z.string().optional(),
  })
  .refine((session) => !session.isCurrent || session.isActive, {
    message: "The current session must be active.",
    path: ["isActive"],
  });

export const masterDesignationSchema = z.object({
  name: z.string().trim().min(1).max(120),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
  createdAt: z.string().optional(),
});

export const masterClassGroupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  classIds: z.array(z.string().trim().min(1).max(128)).min(1).max(12),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
  createdAt: z.string().optional(),
});

export const masterStreamSchema = z.object({
  name: z.string().trim().min(1).max(80),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
  createdAt: z.string().optional(),
});

export const masterExamTypeSchema = z.object({
  name: z.string().trim().min(1).max(80),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
  createdAt: z.string().optional(),
});

export const masterWeekdaySchema = z.object({
  name: z.string().trim().min(1).max(20),
  code: z.string().trim().min(1).max(10),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
  createdAt: z.string().optional(),
});

export const masterPeriodSlotSchema = z
  .object({
    name: z.string().trim().min(1).max(60),
    periodNo: z.number().int().min(1).max(24),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    isActive: z.boolean().default(true),
    order: z.number().int().min(0).max(10000).default(0),
    createdAt: z.string().optional(),
  })
  .refine((slot) => slot.startTime < slot.endTime, {
    message: "End time must be after start time.",
    path: ["endTime"],
  });

const cbseHttpsUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "Enter a valid HTTPS link without username or password credentials.");

export const CBSE_RESOURCE_TYPE_IDS = [
  "curriculum",
  "syllabus",
  "course-structure",
  "scheme-of-assessment",
  "other",
] as const;

export const CBSE_RESOURCE_TYPES = [
  { id: "curriculum", label: "Curriculum", icon: "book-open" },
  { id: "syllabus", label: "Syllabus", icon: "list-checks" },
  { id: "course-structure", label: "Course Structure", icon: "layout" },
  {
    id: "scheme-of-assessment",
    label: "Scheme of Assessment",
    icon: "clipboard-check",
  },
  { id: "other", label: "Other", icon: "file-text" },
] as const;

export const cbseDocumentFileSchema = z
  .object({
    url: z.string().url().max(2048),
    fileId: z.string().trim().min(1).max(200),
    filePath: z.string().trim().min(1).max(500),
    fileName: z.string().trim().min(1).max(180),
    size: z
      .number()
      .int()
      .positive()
      .max(20 * 1024 * 1024),
    mimeType: z.enum([
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]),
  })
  .strict();
export type CbseDocumentFile = z.infer<typeof cbseDocumentFileSchema>;

const cbseSourceFieldsSchema = z.object({
  source: z.enum(["file", "link"]),
  file: cbseDocumentFileSchema.nullable().default(null),
  externalUrl: z.string().trim().max(2048).default(""),
});

function refineCbseSource<T extends z.ZodType>(schema: T) {
  return schema.superRefine((value, context) => {
    const source = value as {
      source: "file" | "link";
      file: unknown;
      externalUrl: string;
    };
    if (source.source === "file") {
      if (!source.file)
        context.addIssue({
          code: "custom",
          path: ["file"],
          message: "Upload a document.",
        });
      if (source.externalUrl)
        context.addIssue({
          code: "custom",
          path: ["externalUrl"],
          message: "Remove the link when using an uploaded file.",
        });
    } else {
      if (source.file)
        context.addIssue({
          code: "custom",
          path: ["file"],
          message: "Remove the uploaded document when using a link.",
        });
      if (!cbseHttpsUrlSchema.safeParse(source.externalUrl).success)
        context.addIssue({
          code: "custom",
          path: ["externalUrl"],
          message:
            "Enter a valid HTTPS link without username or password credentials.",
        });
    }
  });
}

const cbseRecordFieldsSchema = z.object({
  title: z.string().trim().min(1).max(240),
  description: z.string().trim().max(5000).default(""),
  sessionId: z.string().trim().min(1).max(128),
  streamId: z.string().trim().max(128).nullable().default(null),
  resourceType: z.enum(CBSE_RESOURCE_TYPE_IDS).default("curriculum"),
  isPublished: z.boolean().default(false),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
});

const cbseCurriculumBaseSchema = cbseRecordFieldsSchema
  .extend({ classGroupId: z.string().trim().min(1).max(128) })
  .extend(cbseSourceFieldsSchema.shape)
  .strict();
export const cbseCurriculumSchema = refineCbseSource(cbseCurriculumBaseSchema);

const cbseSyllabusBaseSchema = cbseRecordFieldsSchema
  .extend({
    classId: z.string().trim().min(1).max(128),
    subjectId: z.string().trim().min(1).max(128),
  })
  .extend(cbseSourceFieldsSchema.shape)
  .strict();
export const cbseSyllabusSchema = refineCbseSource(cbseSyllabusBaseSchema);

export const cbseCurriculumRecordSchema = refineCbseSource(
  cbseCurriculumBaseSchema.extend({
    id: z.string().min(1).max(200),
    createdAt: z.string(),
    updatedAt: z.string(),
    createdBy: z.string().max(200).default(""),
  }),
);

export const cbseSyllabusRecordSchema = refineCbseSource(
  cbseSyllabusBaseSchema.extend({
    id: z.string().min(1).max(200),
    classGroupId: z.string().trim().min(1).max(128),
    createdAt: z.string(),
    updatedAt: z.string(),
    createdBy: z.string().max(200).default(""),
  }),
);

export const periodSchema = z
  .object({
    periodNo: z.number().int().min(1).max(16),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    subjectId: z.string().trim().min(1).max(128),
    teacherId: z.string().trim().min(1).max(128),
  })
  .refine((period) => period.startTime < period.endTime, {
    message: "End time must be after start time.",
    path: ["endTime"],
  })
  .strict();

export const timetableSchema = z
  .object({
    classId: z.string().trim().min(1).max(128),
    day: schoolDaySchema,
    periods: z.array(periodSchema).max(16),
  })
  .strict()
  .refine(
    (timetable) =>
      new Set(timetable.periods.map((period) => period.periodNo)).size ===
      timetable.periods.length,
    {
      message: "A period number can only appear once per day.",
      path: ["periods"],
    },
  );

export const examEntrySchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    day: z.enum(["Sun", ...schoolDays]),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    subjectId: z.string().trim().min(1).max(128),
  })
  .strict()
  .refine((entry) => entry.startTime < entry.endTime, {
    message: "End time must be after start time.",
    path: ["endTime"],
  })
  .refine(
    (entry) => {
      const date = new Date(`${entry.date}T00:00:00Z`);
      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== entry.date
      )
        return false;
      return (
        ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getUTCDay()] ===
        entry.day
      );
    },
    { message: "Day must match the selected exam date.", path: ["day"] },
  );

export const examTimetableSchema = z
  .object({
    examType: z.enum(["half-yearly", "annual", "pre-board"]),
    classId: z.string().trim().min(1).max(128),
    academicYear: z.string().trim().min(4).max(20),
    entries: z.array(examEntrySchema).max(40),
  })
  .strict();

export type Teacher = z.infer<typeof teacherSchema> & {
  id: string;
  createdAt?: string;
};
export type PublicTeacher = Pick<
  Teacher,
  | "id"
  | "name"
  | "designation"
  | "photoUrl"
  | "subjectIds"
  | "qualification"
  | "experience"
  | "email"
>;
export type Subject = z.infer<typeof masterSubjectSchema> & { id: string };
export type SchoolClass = z.infer<typeof classSchema> & { id: string };
export type Period = z.infer<typeof periodSchema>;
export type WeeklyTimetable = z.infer<typeof timetableSchema> & { id: string };
export type ExamTimetable = z.infer<typeof examTimetableSchema> & {
  id: string;
};
