import { z } from "zod";
import { ADMISSION_BOARDS, ADMISSION_CLASSES, ADMISSION_GENDERS, GUARDIAN_RELATIONS } from "@/lib/admission-options";
import { ADMISSION_MAX_AGE, ADMISSION_MIN_AGE, aadhaarSchema, dateOfBirthAgeSchema, optionalEmailSchema, optionalIndiaPhoneSchema, panSchema, personNameSchema, scoreSchema } from "@/lib/validation/fields";

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional().default("");
const optionalEmail = optionalEmailSchema.optional().default("");
const optionalName = z.string().trim().max(80, "Name must be 80 characters or fewer").optional().default("");

export const admissionEnquirySchema = z
  .object({
    studentName: personNameSchema,
    gender: z.enum(ADMISSION_GENDERS, { message: "Select a gender" }),
    aadhaarNumber: aadhaarSchema,
    panNumber: z.string().trim().toUpperCase().refine((value) => value === "" || panSchema.safeParse(value).success, "Enter a valid PAN number").optional().default(""),
    fatherName: optionalName,
    motherName: optionalName,
    guardianName: optionalName,
    guardianRelation: z.union([z.literal(""), z.enum(GUARDIAN_RELATIONS)]).optional().default(""),
    guardianIsParent: z.boolean().optional().default(false),
    phone: optionalIndiaPhoneSchema.pipe(z.string().min(1, "Enter a 10-digit mobile number starting with 6-9")),
    email: optionalEmail,
    dateOfBirth: z.string().min(1, "Select the student's date of birth").pipe(dateOfBirthAgeSchema(ADMISSION_MIN_AGE, ADMISSION_MAX_AGE, "Student")),
    classApplyingFor: z.enum(ADMISSION_CLASSES, { message: "Select a valid class" }),
    previousSchool: z
      .string()
      .trim()
      .min(2, "Enter the previous school name")
      .max(150),
    previousSchoolAddress: optionalText(
      300,
      "Previous school address is too long",
    ),
    lastClassPassed: z.enum(ADMISSION_CLASSES, { message: "Select a valid last class passed" }),
    board: z.union([z.literal(""), z.enum(ADMISSION_BOARDS)]).optional().default(""),
    previousRollNumber: optionalText(50, "Roll number is too long"),
    previousResult: scoreSchema,
    address: optionalText(500, "Address is too long"),
    message: optionalText(1000, "Message is too long"),
    consent: z
      .boolean()
      .refine(
        (value) => value,
        "Please agree to the Privacy policy before submitting",
      ),
    website: z.string().max(0, "Invalid submission").optional().default(""),
  }).strict()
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
