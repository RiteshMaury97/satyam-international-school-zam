import { z } from "zod";

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional().default("");
const optionalEmail = z
  .string()
  .trim()
  .max(254, "Email address is too long")
  .refine(
    (value) => value === "" || z.email().safeParse(value).success,
    "Enter a valid email address",
  )
  .optional()
  .default("");

export const admissionEnquirySchema = z
  .object({
    studentName: z
      .string()
      .trim()
      .min(2, "Enter the student's full name")
      .max(100, "Student name is too long"),
    gender: z.enum(["Male", "Female", "Other"], { message: "Select a gender" }),
    aadhaarNumber: z
      .string()
      .trim()
      .regex(/^\d{12}$/, "Enter a valid 12 digit Aadhaar number"),
    panNumber: optionalText(10, "PAN number is too long").refine(
      (value) => value === "" || /^[A-Z]{5}\d{4}[A-Z]$/.test(value),
      "Enter a valid PAN number",
    ),
    fatherName: optionalText(100, "Father's name is too long"),
    motherName: optionalText(100, "Mother's name is too long"),
    guardianName: optionalText(100, "Guardian name is too long"),
    guardianRelation: optionalText(60, "Guardian relationship is too long"),
    guardianIsParent: z.boolean().optional().default(false),
    phone: z
      .string()
      .trim()
      .regex(
        /^(?:\+91[\s]?)?[6-9]\d{9}$/,
        "Enter a valid 10 digit mobile number",
      ),
    email: optionalEmail,
    dateOfBirth: z
      .string()
      .min(1, "Select the student's date of birth")
      .refine(
        (value) =>
          /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)),
        "Enter a valid date of birth",
      )
      .refine(
        (value) => value <= new Date().toISOString().slice(0, 10),
        "Date of birth cannot be in the future",
      ),
    classApplyingFor: z
      .string()
      .trim()
      .min(1, "Select the class applying for")
      .max(50),
    previousSchool: z
      .string()
      .trim()
      .min(2, "Enter the previous school name")
      .max(150),
    previousSchoolAddress: optionalText(
      300,
      "Previous school address is too long",
    ),
    lastClassPassed: z
      .string()
      .trim()
      .min(1, "Select the last class passed")
      .max(50),
    board: optionalText(100, "Board name is too long"),
    previousRollNumber: optionalText(50, "Roll number is too long"),
    previousResult: z
      .string()
      .trim()
      .min(1, "Enter the previous result")
      .max(30),
    address: optionalText(500, "Address is too long"),
    message: optionalText(1000, "Message is too long"),
    consent: z
      .boolean()
      .refine(
        (value) => value,
        "Please agree to the Privacy policy before submitting",
      ),
    website: z.string().max(0, "Invalid submission").optional().default(""),
  })
  .superRefine((data, context) => {
    if (data.guardianIsParent) {
      if (!data.guardianName || data.guardianName.length < 2)
        context.addIssue({
          code: "custom",
          path: ["guardianName"],
          message: "Enter the guardian's name",
        });
      if (!data.guardianRelation)
        context.addIssue({
          code: "custom",
          path: ["guardianRelation"],
          message: "Select the guardian's relation",
        });
    } else if (data.fatherName.length < 2 || data.motherName.length < 2) {
      context.addIssue({
        code: "custom",
        path: [data.fatherName.length < 2 ? "fatherName" : "motherName"],
        message: "Enter both parents' names or provide guardian details",
      });
    }
  });

export type AdmissionEnquiryInput = z.input<typeof admissionEnquirySchema>;
export type AdmissionEnquiryOutput = z.output<typeof admissionEnquirySchema>;
