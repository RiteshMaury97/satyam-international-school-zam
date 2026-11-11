import { z } from "zod";

/** Compatibility name rule: trim and bound length without restricting Unicode characters. */
export const personNameSchema = z
  .string()
  .trim()
  .min(2, "Enter at least 2 characters")
  .max(80, "Enter no more than 80 characters");

export const normalizePhone = (value: string) => value.replace(/[\s-]/g, "");

export const indiaPhoneSchema = z
  .string()
  .trim()
  .transform(normalizePhone)
  .pipe(
    z
      .string()
      .regex(
        /^(?:\+91)?[6-9]\d{9}$/,
        "Enter a 10-digit mobile number starting with 6-9",
      ),
  );

export const optionalIndiaPhoneSchema = z
  .string()
  .trim()
  .transform(normalizePhone)
  .pipe(
    z
      .string()
      .refine((value) => value === "" || /^(?:\+91)?[6-9]\d{9}$/.test(value), {
        message: "Enter a 10-digit mobile number starting with 6-9",
      }),
  );

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email address")
  .max(254, "Email address must be 254 characters or fewer")
  .pipe(z.email({ error: "Enter a valid email address" }));

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Enter your email address").max(254, "Email address must be 254 characters or fewer").pipe(z.email({ error: "Enter a valid email address" })),
  password: z.string().min(1, "Enter your password").max(1024, "Password is too long"),
}).strict();

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password").max(1024, "Password is too long"),
  newPassword: z.string().min(8, "Use at least 8 characters for your new password").max(128, "New password must be 128 characters or fewer"),
}).strict();

export const optionalEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email address must be 254 characters or fewer")
  .refine((value) => value === "" || z.email().safeParse(value).success, {
    message: "Enter a valid email address",
  });

export const pinCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter a 6-digit PIN code");
export const aadhaarSchema = z
  .string()
  .trim()
  .regex(/^\d{12}$/, "Enter a 12-digit Aadhaar number");
export const panSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{5}\d{4}[A-Z]$/, "Enter a valid PAN (for example, ABCDE1234F)");

export const searchTextSchema = z
  .string()
  .trim()
  .max(100, "Search must be 100 characters or fewer");

export const isoDateSchema = z
  .string()
  .refine((value) => z.iso.date().safeParse(value).success, {
    message: "Enter a valid date",
  });

export const pastDateSchema = isoDateSchema.refine(
  (value) => value < new Date().toISOString().slice(0, 10),
  {
    message: "Date must be in the past",
  },
);

export const ADMISSION_MIN_AGE = 2;
export const ADMISSION_MAX_AGE = 19;
export const CAREER_MIN_AGE = 18;
export const CAREER_MAX_AGE = 65;

export function ageOnDate(dateOfBirth: string, today = new Date().toISOString().slice(0, 10)) {
  const [birthYear, birthMonth, birthDay] = dateOfBirth.split("-").map(Number);
  const [year, month, day] = today.split("-").map(Number);
  let age = year - birthYear;
  if (month < birthMonth || (month === birthMonth && day < birthDay)) age -= 1;
  return age;
}

export function dateOfBirthAgeSchema(minAge: number, maxAge: number, label = "Date of birth") {
  return isoDateSchema.refine((value) => {
    const today = new Date().toISOString().slice(0, 10);
    if (value >= today) return false;
    const age = ageOnDate(value, today);
    return age >= minAge && age <= maxAge;
  }, `${label} must be for someone aged ${minAge} to ${maxAge} years`);
}

export const SCORE_ERROR_MESSAGE = "Enter marks as a percentage (0-100), CGPA (0-10), or a grade such as A1";
export const ALLOWED_SCORE_GRADES = ["A1", "A2", "B1", "B2", "C1", "C2", "D", "E1", "E2", "A+", "A", "B+", "B", "C", "Pass"] as const;

const scoreValueIsValid = (input: string) => {
  const value = input.trim();
  if (!value || value.length > 20) return false;
  if ((ALLOWED_SCORE_GRADES as readonly string[]).includes(value.toUpperCase())) return true;
  const match = /^(\d{1,3})(?:\.(\d{1,2}))?(%)?$/.exec(value);
  if (!match) return false;
  const amount = Number(`${match[1]}${match[2] ? `.${match[2]}` : ""}`);
  return amount <= 100;
};

// Numeric scores are accepted in either school percentage or CGPA notation;
// the overlapping 0–10 range is valid in both scales.
export const scoreSchema = z.string().trim().max(20, SCORE_ERROR_MESSAGE).refine(scoreValueIsValid, SCORE_ERROR_MESSAGE);
export const optionalScoreSchema = z.string().trim().max(20, SCORE_ERROR_MESSAGE).refine((value) => value === "" || scoreValueIsValid(value), SCORE_ERROR_MESSAGE);

export const idSchema = z
  .string()
  .trim()
  .min(1, "An ID is required")
  .max(128, "ID is too long");

export const dateRangeSchema = z
  .object({ from: z.string(), to: z.string() })
  .superRefine(({ from, to }, context) => {
    if (from && !z.iso.date().safeParse(from).success)
      context.addIssue({
        code: "custom",
        path: ["from"],
        message: "Enter a valid start date",
      });
    if (to && !z.iso.date().safeParse(to).success)
      context.addIssue({
        code: "custom",
        path: ["to"],
        message: "Enter a valid end date",
      });
    if (from && to && from > to)
      context.addIssue({
        code: "custom",
        path: ["to"],
        message: "End date must be on or after the start date",
      });
  });
