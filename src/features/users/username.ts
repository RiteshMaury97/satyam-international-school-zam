import { z } from "zod";

export const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "root",
  "superadmin",
  "system",
  "support",
  "api",
  "null",
  "undefined",
  "school",
  "sis",
  "auth",
  "login",
  "logout",
  "forgot-password",
  "reset-password",
  "change-password",
  "set-password",
  "verify-otp",
  "verify-reset-otp",
  "google",
  "users",
  "usernames",
  "useremails",
  "roles",
  "adminroles",
  "adminsessions",
  "auditlogs",
  "activitylogs",
  "emails",
  "employees",
  "employeeids",
  "emailchangechallenges",
  "notifications",
  "authchallenges",
  "adminauthratelimits",
  "adminauthfailurebuckets",
  "passwordresetchallenges",
  "passwordresetgrants",
  "adminsecuritysettings",
  "admin-user",
  "add-user",
  "user-roles",
  "master-data",
  "settings",
  "profile",
  "dashboard",
  "session-expired",
  "sessions",
  "session",
  "security-settings",
  "system-activity",
  "social-posts",
  "submissions",
]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(4, "Use at least 4 characters.")
  .max(20, "Use no more than 20 characters.")
  .regex(
    /^[a-z][a-z0-9._-]*[a-z0-9]$/,
    "Start with a letter and end with a letter or number; use only letters, numbers, dots, underscores, and hyphens.",
  )
  .refine(
    (value) => !/[._-]{2}/.test(value),
    "Do not use consecutive separators.",
  )
  .refine(
    (value) => !RESERVED_USERNAMES.has(value),
    "That username is reserved.",
  );

export type UsernameCheckResult = {
  state: "available" | "taken" | "invalid";
  message?: string;
  suggestions?: string[];
};

export function usernameSuggestions(fullName: string): string[] {
  const parts = fullName
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (!parts.length) return [];
  const first = parts[0];
  const last = parts.at(-1) ?? first;
  const proposals = [
    first.length > 1 && last !== first ? `${first}.${last}` : first,
    `${first}${last !== first ? `.${last[0]}` : ""}`,
    `${first.slice(0, 1)}.${last}`,
  ];
  return [
    ...new Set(
      proposals
        .map((item) => item.slice(0, 20).replace(/[._-]+$/g, ""))
        .filter((item) => usernameSchema.safeParse(item).success),
    ),
  ].slice(0, 3);
}
