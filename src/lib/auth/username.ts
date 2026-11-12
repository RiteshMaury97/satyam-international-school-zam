import "server-only";

import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

import { isValidUsername, normalizeEmail, normalizeUsername } from "@/lib/auth/username-core";
export {
  isValidUsername,
  normalizeUsername,
  reserveUsernameTransaction,
  usernamePattern,
} from "@/lib/auth/username-core";
export async function getUsernameAccount(value: string) {
  const username = normalizeUsername(value);
  if (!isValidUsername(username)) return null;
  const db = getFirebaseAdminFirestore();
  const mapping = await db.collection("usernames").doc(username).get();
  const uid = mapping.data()?.uid;
  if (typeof uid !== "string") return null;
  const profile = await db.collection("users").doc(uid).get();
  const data = profile.data();
  if (
    !profile.exists ||
    data?.isActive !== true ||
    typeof data?.email !== "string"
  )
    return null;
  return { uid, email: data.email as string, profile: data };
}

export async function getEmailAccount(value: string) {
  const email = normalizeEmail(value);
  if (!email.includes("@") || email.length > 254) return null;
  const db = getFirebaseAdminFirestore();
  const mapping = await db.collection("userEmails").doc(email).get();
  const uid = mapping.data()?.uid;
  if (typeof uid !== "string") return null;
  const profile = await db.collection("users").doc(uid).get();
  const data = profile.data();
  if (!profile.exists || data?.isActive !== true || normalizeEmail(String(data?.email ?? "")) !== email)
    return null;
  return { uid, email, profile: data };
}

export async function getLoginAccount(value: string) {
  const normalized = normalizeEmail(value);
  return normalized.includes("@") ? getEmailAccount(normalized) : getUsernameAccount(normalized);
}

export async function getLoginAccountUid(value: string): Promise<string | undefined> {
  const normalized = normalizeEmail(value);
  const email = normalized.includes("@");
  if (!email && !isValidUsername(normalized)) return undefined;
  const mapping = await getFirebaseAdminFirestore()
    .collection(email ? "userEmails" : "usernames")
    .doc(normalized)
    .get();
  const uid = mapping.data()?.uid;
  return typeof uid === "string" ? uid : undefined;
}
