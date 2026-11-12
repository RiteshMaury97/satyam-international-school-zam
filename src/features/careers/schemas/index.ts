import { z } from "zod";
import { CAREER_MAX_AGE, CAREER_MIN_AGE, dateOfBirthAgeSchema, emailSchema, indiaPhoneSchema, optionalScoreSchema, personNameSchema, pinCodeSchema } from "../../../lib/validation/fields.ts";

const text = (max = 4000) => z.string().trim().max(max);
const isoDate = text(10).refine((value) => !value || z.iso.date().safeParse(value).success, "Enter a valid date.");
const careerJobFields = z.object({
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
        }).strict(),
      )
      .max(30),
    startDate: isoDate,
    closingDate: isoDate,
    status: z.enum(["draft", "published", "closed"]),
  });

export const careerJobSchema = careerJobFields
  .refine(
    (job) =>
      !job.startDate || !job.closingDate || job.startDate <= job.closingDate,
    {
      message: "Closing date must be on or after the opening date.",
      path: ["closingDate"],
    },
  )
  .strict();

export const careerJobUpdateSchema = careerJobFields
  .partial()
  .strict()
  .refine(
    (job) =>
      !job.startDate || !job.closingDate || job.startDate <= job.closingDate,
    {
      message: "Closing date must be on or after the opening date.",
      path: ["closingDate"],
    },
  );

const qualification = z.object({
  qualification: text(120).min(2),
  specialization: text(160),
  institution: text(200),
  board: text(160),
  year: text(10),
  score: optionalScoreSchema,
  grade: text(60),
}).strict();
const employment = z.object({
  organization: text(200),
  designation: text(160),
  department: text(120),
  startDate: isoDate,
  endDate: isoDate,
  experience: text(80),
  responsibilities: text(2000),
  reason: text(500),
}).strict().superRefine((row, context) => {
  if (row.startDate && row.endDate && row.startDate > row.endDate)
    context.addIssue({ code: "custom", path: ["endDate"], message: "End date must be on or after the start date." });
});
const applicationFields = z.object({
  jobId: text(128).min(1),
  fullName: personNameSchema,
  parentName: z.string().trim().max(80).optional().default(""),
  dob: z.union([z.literal(""), dateOfBirthAgeSchema(CAREER_MIN_AGE, CAREER_MAX_AGE, "Applicant")]).optional().default(""),
  gender: z.enum(["", "Female", "Male", "Non-binary", "Prefer not to say"]),
  phone: indiaPhoneSchema,
  email: emailSchema,
  address: text(500),
  city: text(100),
  state: text(100),
  pin: z.union([z.literal(""), pinCodeSchema]),
  subject: text(120),
  employmentType: z.enum(["", "Full-time", "Part-time", "Contract"]),
  employmentStatus: text(100),
  expectedSalary: text(80),
  organization: text(180),
  designation: text(140),
  joiningDate: isoDate,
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
});
export const applicationSchema = applicationFields.strict().superRefine((application, context) => {
  for (const [index, row] of application.qualifications.entries()) {
    if (row.year && !/^\d{4}$/.test(row.year))
      context.addIssue({ code: "custom", path: ["qualifications", index, "year"], message: "Enter a four-digit passing year." });
  }
});

export const applicationStepSchemas = {
  personal: applicationFields.pick({ jobId: true, fullName: true, parentName: true, dob: true, gender: true, phone: true, email: true, address: true, city: true, state: true, pin: true }).strict(),
  employment: applicationFields.pick({ employmentType: true, subject: true, employmentStatus: true, expectedSalary: true, organization: true, designation: true, joiningDate: true, qualifications: true, employmentHistory: true, totalExperience: true, teachingExperience: true, administrativeExperience: true }).strict(),
  position: applicationFields.pick({ answers: true, skills: true, references: true }).strict(),
};

export type ApplicationInput = z.infer<typeof applicationSchema>;
