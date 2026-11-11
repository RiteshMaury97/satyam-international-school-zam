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

export const subjectSchema = z.object({
  name: z.string().trim().min(1).max(100),
  code: z
    .string()
    .trim()
    .min(1)
    .max(30)
    .transform((value) => value.toUpperCase()),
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
  code: z.string().trim().min(1).max(30).transform((value) => value.toUpperCase()),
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

export const masterSessionSchema = z.object({
  name: z.string().trim().min(4).max(20),
  startDate: z.string().max(20).default(""),
  endDate: z.string().max(20).default(""),
  isCurrent: z.boolean().default(false),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
  createdAt: z.string().optional(),
}).refine((session) => !session.isCurrent || session.isActive, {
  message: "The current session must be active.",
  path: ["isActive"],
});

export const masterDesignationSchema = z.object({
  name: z.string().trim().min(1).max(120),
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
export type Subject = z.infer<typeof subjectSchema> & { id: string };
export type SchoolClass = z.infer<typeof classSchema> & { id: string };
export type Period = z.infer<typeof periodSchema>;
export type WeeklyTimetable = z.infer<typeof timetableSchema> & { id: string };
export type ExamTimetable = z.infer<typeof examTimetableSchema> & {
  id: string;
};
