// Kept permissive for authentication so grandfathered usernames remain usable.
export const usernamePattern = /^[a-z0-9._-]{3,30}$/;
export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}
export function genericAuthError(_reason: string): string {
  void _reason;
  return "Invalid credentials";
}
export function loginRateLimitKey(identifier: string, uid?: string): string {
  return uid ? `account:${uid}` : `identifier:${normalizeEmail(identifier) || "unknown"}`;
}
export function classifyLoginIdentifier(value: string): "email" | "username" {
  return normalizeUsername(value).includes("@") ? "email" : "username";
}
export function isValidUsername(value: string): boolean {
  return usernamePattern.test(value);
}
export async function reserveUsernameTransaction(
  username: string,
  uid: string,
  transaction: {
    getUid: () => Promise<string | undefined>;
    createMapping: () => void;
  },
): Promise<void> {
  const owner = await transaction.getUid();
  if (owner && owner !== uid) throw new Error("username-taken");
  if (!owner) transaction.createMapping();
}
export async function reserveEmailTransaction(
  email: string,
  uid: string,
  transaction: {
    getUid: () => Promise<string | undefined>;
    createMapping: () => void;
  },
): Promise<void> {
  const owner = await transaction.getUid();
  if (owner && owner !== uid) throw new Error("email-taken");
  if (!owner) transaction.createMapping();
}
