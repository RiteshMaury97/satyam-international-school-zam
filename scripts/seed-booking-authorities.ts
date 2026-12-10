import { loadEnvConfig } from "@next/env";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { leadershipProfiles } from "../src/lib/leadership-profiles";

loadEnvConfig(process.cwd());

function required(name: string) {
  const value = process.env[name];
  if (!value)
    throw new Error(`Set ${name} before running the booking authority seed.`);
  return value;
}

const apply = process.env.APPLY_BOOKING_AUTHORITIES === "true";
const app =
  getApps()[0] ??
  initializeApp({
    credential: cert({
      projectId: required("FIREBASE_ADMIN_PROJECT_ID"),
      clientEmail: required("FIREBASE_ADMIN_CLIENT_EMAIL"),
      privateKey: required("FIREBASE_ADMIN_PRIVATE_KEY").replace(/\\n/g, "\n"),
    }),
  });
const db = getFirestore(app);
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const leadership = leadershipProfiles.filter((profile) =>
  [
    "managing-director",
    "principal",
    "vice-principal",
    "coordinator",
    "counselor",
  ].includes(profile.slug),
);
const hosts = [
  ...leadership.map((person, index) => ({
    id: person.slug,
    displayName: person.name,
    designation: person.role,
    photoUrl: person.photo,
    topics:
      person.slug === "counselor"
        ? ["Student wellbeing", "Counselling"]
        : person.slug === "principal" || person.slug === "managing-director"
          ? ["General enquiry", "Admission counselling", "Campus visit"]
          : ["Parent-teacher meeting", "Academic enquiry", "General enquiry"],
    sortOrder: index + 1,
  })),
  {
    id: "admissions-front-office",
    displayName: "Admissions / Front Office",
    designation: "Admissions and Front Office",
    topics: ["Campus visit", "Admission counselling", "General enquiry"],
    sortOrder: 20,
  },
];

async function main() {
  let created = 0;
  for (const host of hosts) {
    const ref = db.collection("bookingAuthorities").doc(host.id);
    if ((await ref.get()).exists) {
      process.stdout.write(`Already exists: ${host.id}\n`);
      continue;
    }
    created += 1;
    process.stdout.write(
      `${apply ? "Creating" : "Would create"}: ${host.id} (${host.displayName})\n`,
    );
    if (apply)
      await ref.create({
        ...host,
        email: "",
        isActive: true,
        publicVisible: true,
        linkedTeacherId: null,
        leadershipSlug: host.id,
        slotMinutes: 30,
        bufferMinutes: 10,
        maxPerDay: 8,
        minLeadHours: 24,
        maxAdvanceDays: 30,
        weeklyAvailability: Object.fromEntries(
          weekdays.map((day) => [day, [{ start: "09:00", end: "15:00" }]]),
        ),
        blackoutDates: [],
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
  }
  process.stdout.write(
    `${apply ? "Applied" : "Dry run"}: ${created} booking authorities ${apply ? "created" : "would be created"}.\n`,
  );
  if (!apply)
    process.stdout.write(
      "After reviewing, rerun with APPLY_BOOKING_AUTHORITIES=true. Configure each authority email before launch.\n",
    );
}

main().catch((error: unknown) => {
  process.stderr.write(
    `Booking authority seed failed: ${error instanceof Error ? error.message : "unknown error"}\n`,
  );
  process.exitCode = 1;
});
