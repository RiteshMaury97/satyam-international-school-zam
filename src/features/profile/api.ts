import type { Profile } from "./types";
import type { ProfileUpdate } from "./schema";
import { readValidationFailure } from "@/lib/validation/client-errors";

export type ProfileActivity = {
  id: string;
  action: string;
  targetType: string;
  category: string;
  summary: string;
  status: string;
  createdAt: string;
};

export class ProfileRequestError extends Error {
  fieldErrors: Record<string, string>;
  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.fieldErrors = fieldErrors;
  }
}

export async function getOwnProfile(): Promise<Profile> {
  const response = await fetch("/api/admin/profile", { cache: "no-store" });
  if (!response.ok)
    throw new ProfileRequestError("Your profile could not be loaded.");
  return (await response.json()) as Profile;
}

export async function saveOwnProfile(value: ProfileUpdate): Promise<void> {
  const response = await fetch("/api/admin/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  if (!response.ok) {
    const failure = await readValidationFailure(response);
    throw new ProfileRequestError(
      failure.message || "Your profile could not be saved.",
      failure.errors,
    );
  }
}

export async function getOwnActivity(): Promise<ProfileActivity[]> {
  const response = await fetch("/api/admin/audit-log", { cache: "no-store" });
  if (!response.ok)
    throw new ProfileRequestError("Your activity could not be loaded.");
  const result = (await response.json()) as { entries: ProfileActivity[] };
  return result.entries;
}
