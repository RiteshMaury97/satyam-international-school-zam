import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { FieldValue } from "firebase-admin/firestore";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "../src/lib/firebase-admin";
import {
  normalizeUsername,
  normalizeEmail,
} from "../src/lib/auth/username-core";
import { usernameSchema } from "../src/features/users/username";
import { sendAdminInvitationEmail } from "../src/lib/admin-email-notifications";
import { createPasswordSetupLink } from "../src/lib/auth/password-setup";

async function main() {
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    const username = normalizeUsername(
      await rl.question("Super admin username: "),
    );
    const email = (await rl.question("Super admin email: "))
      .trim()
      .toLowerCase();
    if (!usernameSchema.safeParse(username).success || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw new Error("Provide a valid username and email.");
    const auth = getFirebaseAdminAuth();
    const db = getFirebaseAdminFirestore();
    const usernameRef = db.collection("usernames").doc(username);
    const emailRef = db.collection("userEmails").doc(normalizeEmail(email));
    const existing = await auth.getUserByEmail(email).catch(() => null);
    const user =
      existing ??
      (await auth.createUser({ email, emailVerified: false, disabled: false }));
    const existingProfile = await db.collection("users").doc(user.uid).get();
    const existingUsername = existingProfile.data()?.username;
    if (typeof existingUsername === "string" && existingUsername !== username)
      throw new Error("This account already has a different username.");
    if (existingUsername === username) {
      const currentMapping = await usernameRef.get();
      if (currentMapping.data()?.uid !== user.uid)
        throw new Error("That username is assigned to another account.");
      await db.runTransaction(async (transaction) => {
        const mapping = await transaction.get(emailRef);
        if (mapping.exists && mapping.data()?.uid !== user.uid)
          throw new Error("That email is assigned to another account.");
        if (!mapping.exists)
          transaction.create(emailRef, {
            uid: user.uid,
            createdAt: FieldValue.serverTimestamp(),
          });
      });
      console.info(
        `Super admin ${email} is already provisioned; no changes made.`,
      );
      return;
    }
    await auth.setCustomUserClaims(user.uid, {
      ...(user.customClaims ?? {}),
      admin: true,
      superadmin: true,
    });
    await db.runTransaction(async (transaction) => {
      const latest = await transaction.get(usernameRef);
      const latestEmail = await transaction.get(emailRef);
      if (latest.exists && latest.data()?.uid !== user.uid)
        throw new Error("That username is already assigned.");
      if (latestEmail.exists && latestEmail.data()?.uid !== user.uid)
        throw new Error("That email is already assigned to another user.");
      transaction.set(
        usernameRef,
        {
          uid: user.uid,
          createdAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
      transaction.set(
        emailRef,
        { uid: user.uid, createdAt: FieldValue.serverTimestamp() },
        { merge: true },
      );
      transaction.set(
        db.collection("users").doc(user.uid),
        {
          username,
          email,
          displayName: user.displayName ?? "Super Admin",
          roleIds: [],
          isActive: true,
          mustChangePassword: true,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    });
    const resetLink = await createPasswordSetupLink(email);
    await sendAdminInvitationEmail({
      to: email,
      name: user.displayName ?? "Super Admin",
      role: "Super Admin",
      resetLink,
    });
    console.info(
      `Super admin provisioned and password setup invitation sent to ${email}.`,
    );
  } finally {
    rl.close();
  }
}
main().catch((error: unknown) => {
  console.error(
    "Super admin bootstrap failed.",
    error instanceof Error ? error.message : "unknown",
  );
  process.exitCode = 1;
});
