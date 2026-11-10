import { z } from "zod";

const text = (max = 4000) => z.string().trim().max(max);
const isoDate = text(10).refine((value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), "Use a YYYY-MM-DD date.");
export const careerJobSchema = z
  .object({
    title: text(120).min(2),
    slug: text(140)
      .min(2)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    department: text(100).min(2),
    employmentType: text(60).min(2),
    location: text(120).min(2),
    openings: z.coerce.number().int().min(1).max(500),
    qualification: text(500),
    experience: text(120),
    salaryRange: text(120).optional(),
    description: text().min(10),
    responsibilities: z.array(text(500)).max(30),
    skills: z.array(text(150)).max(30),
    eligibility: z.array(text(500)).max(30),
    requiredDocuments: z.array(text(120)).max(30),
    questions: z
      .array(
        z.object({
          id: text(60).min(1),
          label: text(300).min(1),
          required: z.boolean(),
        }),
      )
      .max(30),
    startDate: isoDate,
    closingDate: isoDate,
    status: z.enum(["draft", "published", "closed"]),
  })
  .refine(
    (job) =>
      !job.startDate || !job.closingDate || job.startDate <= job.closingDate,
    {
      message: "Closing date must be on or after the opening date.",
      path: ["closingDate"],
    },
  );

const qualification = z.object({
  qualification: text(120),
  specialization: text(160),
  institution: text(200),
  board: text(160),
  year: text(10),
  score: text(40),
  grade: text(60),
});
const employment = z.object({
  organization: text(200),
  designation: text(160),
  department: text(120),
  startDate: text(10),
  endDate: text(10),
  experience: text(80),
  responsibilities: text(2000),
  reason: text(500),
});
export const applicationSchema = z.object({
  jobId: text(160).min(1),
  fullName: text(160).min(2),
  parentName: text(160),
  dob: text(10),
  gender: text(40),
  phone: text(30)
    .min(8)
    .regex(/^[+\d()\-\s]{8,30}$/),
  email: z.email().max(254),
  address: text(500),
  city: text(100),
  state: text(100),
  pin: text(12),
  subject: text(120),
  employmentType: text(60),
  employmentStatus: text(100),
  expectedSalary: text(80),
  organization: text(180),
  designation: text(140),
  joiningDate: text(10),
  qualifications: z.array(qualification).min(1).max(20),
  employmentHistory: z.array(employment).max(30),
  totalExperience: text(80),
  teachingExperience: text(80),
  administrativeExperience: text(80),
  answers: z.record(z.string(), text(2000)),
  skills: z.array(text(100)).max(40),
  references: z.array(text(500)).max(6),
  declaration: z.literal(true),
  privacyConsent: z.literal(true),
  turnstileToken: text(4000).optional(),
}).passthrough();

export type ApplicationInput = z.infer<typeof applicationSchema>;
