import { z } from "zod";

export const careerSettingsSchema = z.object({
  notificationEmail: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  retentionMonths: z.number().int().min(1).max(120),
}).strict();
export const careerApplicationSearchSchema = z.object({
  status: z.enum(["all", "submitted", "under_review", "shortlisted", "interview_scheduled", "demo_scheduled", "on_hold", "selected", "rejected"]).optional(),
  search: z.string().trim().max(100).optional(),
  assignment: z.enum(["all", "unassigned", "assigned"]).optional().default("all"),
}).strict();
export const careerJobSearchSchema = z.object({ status: z.enum(["draft", "published", "closed"]).optional() }).strict();

const id = z.string().trim().min(1).max(128);
export const careerEntityRouteIdSchema = z.object({ id }).strict();
const shortText = (max: number) => z.string().trim().max(max);

export const careerEvaluationRequestSchema = z.object({
  applicationId: id,
  scores: z.object({
    qualification: z.number().finite().min(0).max(5),
    experience: z.number().finite().min(0).max(5),
    communication: z.number().finite().min(0).max(5),
    subjectKnowledge: z.number().finite().min(0).max(5),
    overallSuitability: z.number().finite().min(0).max(5),
  }).strict(),
  comments: shortText(5000).optional().default(""),
}).strict();

export const careerInterviewCreateSchema = z.object({
  applicationId: id,
  date: z.iso.date(),
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Enter a valid time."),
  mode: z.enum(["online", "offline"]),
  type: z.enum(["demo", "interview"]).optional().default("interview"),
  venue: shortText(500).optional().default(""),
  meetingLink: shortText(1000).refine((value) => !value || z.url().safeParse(value).success, "Enter a valid meeting link.").optional().default(""),
  instructions: shortText(2000).optional().default(""),
  interviewers: z.array(shortText(120).min(1)).max(10).optional().default([]),
}).strict();

export const careerInterviewUpdateSchema = z.object({
  date: z.iso.date().optional(),
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).optional(),
  mode: z.enum(["online", "offline"]).optional(),
  venue: shortText(500).optional(),
  meetingLink: shortText(1000).refine((value) => !value || z.url().safeParse(value).success).optional(),
  instructions: shortText(2000).optional(),
  interviewers: z.array(shortText(120).min(1)).max(10).optional(),
  feedback: shortText(5000).optional(),
  result: shortText(1000).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "Provide interview fields to update.");

export const careerApplicationUpdateSchema = z.object({
  status: z.enum(["submitted", "under_review", "shortlisted", "interview_scheduled", "demo_scheduled", "on_hold", "selected", "rejected"]).optional(),
  notes: shortText(10000).optional(),
  interview: z.object({
    date: z.iso.date(),
    time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
    mode: z.enum(["online", "offline"]),
    venue: shortText(500).optional().default(""),
    meetingLink: shortText(1000).optional().default(""),
    instructions: shortText(2000).optional().default(""),
    interviewers: z.array(shortText(120).min(1)).max(10).optional().default([]),
  }).strict().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "No valid application updates were provided.");
