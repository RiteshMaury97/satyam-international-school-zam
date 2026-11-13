import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "../src/lib/firebase-admin";
import {
  normalizeUsername,
  normalizeEmail,
  isValidUsername,
} from "../src/lib/auth/username-core";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  let pageToken: string | undefined;
  let migrated = 0;
  let skipped = 0;
  do {
    const page = await auth.listUsers(1000, pageToken);
    for (const user of page.users) {
      const claims = user.customClaims ?? {};
      if (claims.admin !== true && claims.superadmin !== true) continue;
      if (!user.email) {
        skipped += 1;
        continue;
      }
      const profileRef = db.collection("users").doc(user.uid);
      const profile = await profileRef.get();
      const normalizedEmail = normalizeEmail(user.email);
      const emailRef = db.collection("userEmails").doc(normalizedEmail);
      if (typeof profile.data()?.username === "string") {
        const existingUsername = String(profile.data()?.username);
        if (dryRun) {
          const [mapping, emailMapping] = await Promise.all([
            db.collection("usernames").doc(existingUsername).get(),
            emailRef.get(),
          ]);
          if ((mapping.exists && mapping.data()?.uid !== user.uid) || (emailMapping.exists && emailMapping.data()?.uid !== user.uid)) {
            console.warn(`CONFLICT uid=${user.uid} username=${existingUsername}`);
          } else {
            console.info(`WOULD_BACKFILL uid=${user.uid} username=${existingUsername}`);
          }
          skipped += 1;
          continue;
        }
        await db.runTransaction(async (transaction) => {
          const usernameRef = db.collection("usernames").doc(existingUsername);
          const mapping = await transaction.get(usernameRef);
          const emailMapping = await transaction.get(emailRef);
          if (mapping.exists && mapping.data()?.uid !== user.uid)
            throw new Error(`Username conflict for ${user.uid}.`);
          if (emailMapping.exists && emailMapping.data()?.uid !== user.uid)
            throw new Error(`Email conflict for ${user.uid}.`);
          transaction.set(
            usernameRef,
            { uid: user.uid, migratedAt: new Date() },
            { merge: true },
          );
          transaction.set(
            emailRef,
            { uid: user.uid, migratedAt: new Date() },
            { merge: true },
          );
          if (profile.data()?.isActive === undefined)
            transaction.set(
              profileRef,
              { isActive: !user.disabled },
              { merge: true },
            );
        });
        skipped += 1;
        continue;
      }
      const base =
        normalizeUsername(
          user.email.split("@")[0].replace(/[^a-z0-9._-]/g, "-"),
        )
          .slice(0, 30)
          .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "") ||
        `admin-${user.uid.slice(0, 8)}`;
      let username = base;
      if (dryRun) {
        for (let suffix = 2; ; suffix += 1) {
          if (!isValidUsername(username)) username = `admin-${user.uid.slice(0, 8)}`;
          const [mapping, emailMapping] = await Promise.all([
            db.collection("usernames").doc(username).get(),
            emailRef.get(),
          ]);
          if (emailMapping.exists && emailMapping.data()?.uid !== user.uid) {
            console.warn(`CONFLICT uid=${user.uid} email=${user.email} emailMappingUid=${String(emailMapping.data()?.uid ?? "")}`);
            skipped += 1;
            break;
          }
          if (mapping.exists && mapping.data()?.uid !== user.uid) {
            username = `${base.slice(0, 26)}-${suffix}`;
            continue;
          }
          console.info(`WOULD_ASSIGN uid=${user.uid} username=${username}`);
          migrated += 1;
          break;
        }
        continue;
      }
      for (let suffix = 2; ; suffix += 1) {
        if (!isValidUsername(username))
          username = `user-${user.uid.slice(0, 8)}`;
        const usernameRef = db.collection("usernames").doc(username);
        const created = await db.runTransaction(async (transaction) => {
          const existing = await transaction.get(usernameRef);
          const emailMapping = await transaction.get(emailRef);
          if (existing.exists && existing.data()?.uid !== user.uid)
            return false;
          if (emailMapping.exists && emailMapping.data()?.uid !== user.uid)
            throw new Error(`Email conflict for ${user.uid}.`);
          transaction.set(
            usernameRef,
            { uid: user.uid, migratedAt: new Date() },
            { merge: true },
          );
          transaction.set(
            emailRef,
            { uid: user.uid, migratedAt: new Date() },
            { merge: true },
          );
          transaction.set(
            profileRef,
            {
              username,
              email: user.email,
              displayName: user.displayName ?? "",
              roleIds: Array.isArray(claims.roleIds) ? claims.roleIds : [],
              isActive: !user.disabled,
              mustChangePassword: true,
              failedLoginCount: 0,
              lockedUntil: 0,
            },
            { merge: true },
          );
          return true;
        });
        if (created) break;
        username = `${base.slice(0, 26)}-${suffix}`;
      }
      migrated += 1;
    }
    pageToken = page.pageToken;
  } while (pageToken);
  console.info(
    `Admin username migration ${dryRun ? "dry run" : "complete"}. migrated=${migrated} skipped=${skipped}`,
  );
}
main().catch((error: unknown) => {
  console.error(
    "Migration failed.",
    error instanceof Error ? error.message : "unknown",
  );
  process.exitCode = 1;
});
