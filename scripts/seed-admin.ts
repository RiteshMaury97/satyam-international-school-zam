import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

function requiredEnvironmentValue(name: string): string {
  const value = process.env[name];
  if (!value)
    throw new Error(
      `Set ${name} before running the administrator seed script.`,
    );
  return value;
}

const projectId = requiredEnvironmentValue("FIREBASE_ADMIN_PROJECT_ID");
const clientEmail = requiredEnvironmentValue("FIREBASE_ADMIN_CLIENT_EMAIL");
const privateKey = requiredEnvironmentValue(
  "FIREBASE_ADMIN_PRIVATE_KEY",
).replace(/\\n/g, "\n");
const email = requiredEnvironmentValue("ADMIN_SEED_EMAIL").trim().toLowerCase();
const password = requiredEnvironmentValue("ADMIN_SEED_PASSWORD");

const app =
  getApps()[0] ??
  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
const auth = getAuth(app);

async function seedAdmin() {
  let user;
  try {
    user = await auth.getUserByEmail(email);
    await auth.updateUser(user.uid, { password, disabled: false });
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : "";
    if (code !== "auth/user-not-found") throw error;
    user = await auth.createUser({
      email,
      password,
      emailVerified: true,
      disabled: false,
    });
  }

  await auth.setCustomUserClaims(user.uid, {
    ...(user.customClaims ?? {}),
    admin: true,
    superadmin: true,
  });
  process.stdout.write(
    `Administrator claim assigned to ${email} (${user.uid}). Remove ADMIN_SEED_PASSWORD from the environment after use.\n`,
  );
}

seedAdmin().catch((error: unknown) => {
  process.stderr.write(`Administrator seeding failed: ${String(error)}\n`);
  process.exitCode = 1;
});
