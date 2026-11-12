import "server-only";
import { getFirebaseAdminAuth } from "@/lib/firebase-admin";
export async function createPasswordSetupLink(email: string): Promise<string> {
  const origin = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://sischool.in"
  ).replace(/\/$/, "");
  const firebaseLink = await getFirebaseAdminAuth().generatePasswordResetLink(
    email,
    { url: `${origin}/admin/login` },
  );
  const code = new URL(firebaseLink).searchParams.get("oobCode");
  if (!code) throw new Error("Password setup link could not be created.");
  return `${origin}/admin/set-password?code=${encodeURIComponent(code)}`;
}
