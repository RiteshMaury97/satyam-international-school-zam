import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
  /\\n/g,
  "\n",
);

if (!projectId || !clientEmail || !privateKey) {
  throw new Error(
    "Set FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL and FIREBASE_ADMIN_PRIVATE_KEY before seeding.",
  );
}

const app =
  getApps()[0] ??
  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
const db = getFirestore(app);

const pages = [
  {
    slug: "about-school",
    title: "About School",
    blocks: [
      { type: "heading", text: "About Satyam International School" },
      { type: "paragraph", text: "{{School introduction}}" },
      { type: "heading", text: "Our vision" },
      { type: "paragraph", text: "{{School vision}}" },
      { type: "heading", text: "Our mission" },
      { type: "paragraph", text: "{{School mission}}" },
      { type: "heading", text: "Our approach to learning" },
      { type: "paragraph", text: "{{School approach to learning}}" },
    ],
  },
  {
    slug: "directors-desk",
    title: "Director’s desk",
    portraitImagePublicId: "",
    blocks: [
      { type: "heading", text: "A message from the director" },
      { type: "paragraph", text: "{{Director’s message}}" },
      { type: "heading", text: "Our direction" },
      { type: "paragraph", text: "{{Director’s vision and priorities}}" },
    ],
  },
  {
    slug: "general-instruction",
    title: "General Instruction",
    blocks: [
      {
        type: "heading",
        text: "General instructions for students and parents",
      },
      { type: "paragraph", text: "{{General instructions introduction}}" },
      { type: "heading", text: "School day and attendance" },
      {
        type: "paragraph",
        text: "{{Attendance and punctuality instructions}}",
      },
      { type: "heading", text: "Student conduct" },
      { type: "paragraph", text: "{{Student conduct instructions}}" },
      { type: "heading", text: "Communication with the school" },
      { type: "paragraph", text: "{{Parent communication instructions}}" },
    ],
  },
  {
    slug: "principal-desk",
    title: "Principal Desk",
    portraitImagePublicId: "",
    blocks: [
      { type: "heading", text: "A message from the principal" },
      { type: "paragraph", text: "{{Principal’s message}}" },
      { type: "heading", text: "Academic vision" },
      { type: "paragraph", text: "{{Principal’s academic vision}}" },
      { type: "heading", text: "Working together" },
      {
        type: "paragraph",
        text: "{{Principal’s message to students and parents}}",
      },
    ],
  },
  {
    slug: "special-features",
    title: "Special Features",
    blocks: [
      { type: "heading", text: "Learning environment" },
      { type: "paragraph", text: "{{Learning environment details}}" },
      { type: "heading", text: "Academic features" },
      { type: "paragraph", text: "{{Academic features}}" },
      { type: "heading", text: "Co curricular activities" },
      { type: "paragraph", text: "{{Co curricular activities details}}" },
      { type: "heading", text: "Student support" },
      { type: "paragraph", text: "{{Student support features}}" },
    ],
  },
] as const;

async function seed() {
  const batch = db.batch();
  for (const page of pages) {
    const ref = db.collection("pages").doc(page.slug);
    batch.set(
      ref,
      {
        ...page,
        status: "published",
        published: true,
        updatedAt: Timestamp.now(),
      },
      { merge: true },
    );
  }
  await batch.commit();
  process.stdout.write(
    `Seeded ${pages.length} school pages into Firestore pages collection.\n`,
  );
}

seed().catch((error: unknown) => {
  process.stderr.write(`Page seeding failed: ${String(error)}\n`);
  process.exitCode = 1;
});
