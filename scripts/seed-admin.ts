import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
const email = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_SEED_PASSWORD;

if (!projectId || !clientEmail || !privateKey || !email || !password) {
  throw new Error("Set Firebase Admin credentials, ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD before creating the first administrator.");
}

const app = getApps()[0] ?? initializeApp({
  credential: cert({ projectId, clientEmail, privateKey })
});
const auth = getAuth(app);

async function seedAdmin() {
  let user;
  try {
    user = await auth.getUserByEmail(email);
    await auth.updateUser(user.uid, { password, disabled: false });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : "";
    if (code !== "auth/user-not-found") throw error;
    user = await auth.createUser({ email, password, emailVerified: true, disabled: false });
  }

  await auth.setCustomUserClaims(user.uid, { ...(user.customClaims ?? {}), admin: true });
  process.stdout.write(`Administrator claim assigned to ${email} (${user.uid}). Remove ADMIN_SEED_PASSWORD from the environment after use.\n`);
}

seedAdmin().catch((error: unknown) => {
  process.stderr.write(`Administrator seeding failed: ${String(error)}\n`);
  process.exitCode = 1;
});
