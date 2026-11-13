import { z } from "zod";

export const analyticsQuerySchema = z
  .object({
    range: z.enum(["7d", "30d", "90d", "custom"]).default("30d"),
    from: z.string().date().optional(),
    to: z.string().date().optional(),
    status: z
      .enum([
        "all",
        "new",
        "contacted",
        "shortlisted",
        "under_review",
        "interview_scheduled",
        "demo_scheduled",
        "on_hold",
        "admitted",
        "approved",
        "rejected",
        "escalated",
        "resolved",
        "open",
        "draft",
        "published",
        "closed",
        "active",
        "inactive",
        "suspended",
        "archived",
        "scheduled",
        "success",
        "failure",
        "expired",
        "revoked",
        "pending",
        "in_progress",
        "completed",
        "granted",
        "read",
        "unread",
        "upcoming",
        "past",
      ])
      .default("all"),
    className: z.string().trim().max(80).optional(),
    source: z.string().trim().max(80).optional(),
    type: z
      .enum([
        "all",
        "generalEnquiries",
        "parentComplaints",
        "studentComplaints",
      ])
      .optional(),
    category: z.string().trim().max(80).optional(),
    jobType: z.enum(["all", "Full-time", "Part-time", "Contract"]).optional(),
    academicType: z
      .enum(["all", "teachers", "classes", "subjects", "timetables"])
      .optional(),
    contentType: z
      .enum([
        "all",
        "pages",
        "notices",
        "galleryPhotos",
        "mediaAssets",
        "other",
      ])
      .optional(),
    roleId: z.string().trim().max(128).optional(),
    eventType: z
      .enum(["all", "activityLogs", "adminAuditLogs", "adminSessions"])
      .optional(),
    requestType: z.string().trim().max(80).optional(),
    dataSubject: z.string().trim().max(120).optional(),
    workspaceType: z.enum(["all", "timetables", "userNotifications", "calendarEvents"]).optional(),
    page: z.coerce.number().int().min(1).max(100).default(1),
    pageSize: z.coerce
      .number()
      .int()
      .refine((value) => [5, 10, 25].includes(value))
      .default(25),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.range === "custom" && (!value.from || !value.to)) {
      context.addIssue({
        code: "custom",
        message: "Choose both custom dates.",
        path: ["from"],
      });
    }
    if (value.from && value.to && value.from > value.to) {
      context.addIssue({
        code: "custom",
        message: "Start date must be before end date.",
        path: ["from"],
      });
    }
  });

export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;

export function resolveDateWindow(query: AnalyticsQuery, now = new Date()) {
  const end =
    query.range === "custom" && query.to
      ? new Date(`${query.to}T23:59:59.999Z`)
      : now;
  const start =
    query.range === "custom" && query.from
      ? new Date(`${query.from}T00:00:00.000Z`)
      : new Date(end.getTime() - Number(query.range.slice(0, -1)) * 86_400_000);
  const duration = Math.max(86_400_000, end.getTime() - start.getTime() + 1);
  return {
    start,
    end,
    previousStart: new Date(start.getTime() - duration),
    previousEnd: new Date(start.getTime() - 1),
    duration,
  };
}
