import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";

const contentCollections = {
  pages: "pages",
  news: "news",
  gallery: "gallery",
  galleryAlbums: "galleryAlbums",
  galleryPhotos: "galleryPhotos",
  documents: "documents",
  staff: "staff",
  disclosure: "disclosure",
  mediaAssets: "mediaAssets",
} as const;

type ContentResource = keyof typeof contentCollections;
const submissionCollections = [
  "admissionEnquiries",
  "generalEnquiries",
  "parentComplaints",
  "studentComplaints",
] as const;

function isContentResource(value: string): value is ContentResource {
  return Object.hasOwn(contentCollections, value);
}

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return (value.toDate() as Date).toISOString();
  }
  return typeof value === "string" ? value : "";
}

function serialize(
  id: string,
  data: Record<string, unknown>,
): Record<string, unknown> & {
  id: string;
  createdAt: string;
  updatedAt: string;
} {
  return {
    id,
    ...data,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

async function requireAdmin() {
  const admin = await verifyAdminSession();
  if (!admin) {
    return {
      response: NextResponse.json(
        { error: "Your administrator session has expired." },
        { status: 401 },
      ),
    };
  }
  return { admin };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { resource } = await context.params;
  const db = getFirebaseAdminFirestore();
  const url = new URL(request.url);

  try {
    if (resource === "dashboard") {
      const counts = await Promise.all(
        submissionCollections.map(async (collection) => {
          const snapshot = await db
            .collection(collection)
            .where("status", "==", "new")
            .count()
            .get();
          return snapshot.data().count;
        }),
      );
      const latestSnapshots = await Promise.all(
        submissionCollections.map((collection) =>
          db
            .collection(collection)
            .orderBy("createdAt", "desc")
            .limit(10)
            .get(),
        ),
      );
      const latest = latestSnapshots
        .flatMap((snapshot, index) =>
          snapshot.docs.map((doc) =>
            serialize(doc.id, {
              ...doc.data(),
              submissionType: submissionCollections[index],
            }),
          ),
        )
        .sort(
          (a, b) =>
            Date.parse(String(b.createdAt)) - Date.parse(String(a.createdAt)),
        )
        .slice(0, 10);

      return NextResponse.json({
        counts: {
          admissions: counts[0],
          enquiries: counts[1],
          complaints: counts[2] + counts[3],
        },
        latest,
      });
    }

    if (resource === "submissions") {
      const search = (url.searchParams.get("search") || "")
        .toLowerCase()
        .trim();
      const status = url.searchParams.get("status") || "all";
      const snapshots = await Promise.all(
        submissionCollections.map((collection) =>
          db
            .collection(collection)
            .orderBy("createdAt", "desc")
            .limit(300)
            .get(),
        ),
      );
      const records = snapshots
        .flatMap((snapshot, index) =>
          snapshot.docs.map((doc) =>
            serialize(doc.id, {
              ...doc.data(),
              submissionType: submissionCollections[index],
            }),
          ),
        )
        .sort(
          (a, b) =>
            Date.parse(String(b.createdAt)) - Date.parse(String(a.createdAt)),
        );

      const filtered = records.filter((record) => {
        const statusMatch = status === "all" || record.status === status;
        const text = Object.entries(record)
          .filter(([key]) => !["hashedIp"].includes(key))
          .map(([, value]) => String(value ?? ""))
          .join(" ")
          .toLowerCase();
        return statusMatch && (!search || text.includes(search));
      });
      return NextResponse.json({ submissions: filtered });
    }

    if (resource === "settings") {
      const snapshot = await db.collection("settings").doc("site").get();
      return NextResponse.json({
        settings: snapshot.exists ? snapshot.data() : {},
      });
    }

    if (isContentResource(resource)) {
      const snapshot = await db
        .collection(contentCollections[resource])
        .orderBy("updatedAt", "desc")
        .limit(200)
        .get()
        .catch(async () =>
          db.collection(contentCollections[resource]).limit(200).get(),
        );
      return NextResponse.json({
        items: snapshot.docs.map((doc) => serialize(doc.id, doc.data())),
      });
    }

    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  } catch (error) {
    console.error("Admin data read failed:", error);
    return NextResponse.json(
      { error: "The requested school data could not be loaded." },
      { status: 500 },
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { resource } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide valid JSON data." },
      { status: 400 },
    );
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "The submitted data is invalid." },
      { status: 400 },
    );
  }

  const data = body as Record<string, unknown>;
  const db = getFirebaseAdminFirestore();

  try {
    if (resource === "submission-status") {
      const { id, collection, status } = data;
      if (
        typeof id !== "string" ||
        !submissionCollections.includes(
          collection as (typeof submissionCollections)[number],
        ) ||
        !["new", "contacted", "closed"].includes(String(status))
      ) {
        return NextResponse.json(
          {
            error: "A valid submission ID, collection and status are required.",
          },
          { status: 400 },
        );
      }
      await db
        .collection(collection as string)
        .doc(id)
        .update({
          status,
          updatedAt: FieldValue.serverTimestamp(),
        });
      return NextResponse.json({ saved: true });
    }

    if (resource === "settings") {
      await db
        .collection("settings")
        .doc("site")
        .set(
          {
            ...data,
            updatedAt: FieldValue.serverTimestamp(),
            updatedBy: auth.admin.uid,
          },
          { merge: true },
        );
      return NextResponse.json({ saved: true, id: "site" });
    }

    if (isContentResource(resource)) {
      const id =
        typeof data.id === "string" && data.id.trim()
          ? data.id.trim()
          : db.collection(contentCollections[resource]).doc().id;
      const { id: recordId, photosJson, ...fields } = data;
      void recordId;
      if (resource === "gallery" && typeof photosJson === "string") {
        let photos: unknown;
        try {
          photos = JSON.parse(photosJson);
        } catch {
          return NextResponse.json(
            { error: "Photos must be valid JSON." },
            { status: 400 },
          );
        }
        if (!Array.isArray(photos)) {
          return NextResponse.json(
            { error: "Photos must be a JSON array." },
            { status: 400 },
          );
        }
        fields.photos = photos;
      }
      await db
        .collection(contentCollections[resource])
        .doc(id)
        .set(
          {
            ...fields,
            updatedAt: FieldValue.serverTimestamp(),
            updatedBy: auth.admin.uid,
          },
          { merge: true },
        );
      return NextResponse.json({ saved: true, id });
    }

    return NextResponse.json(
      { error: "This admin resource cannot be saved." },
      { status: 404 },
    );
  } catch (error) {
    console.error("Admin data save failed:", error);
    return NextResponse.json(
      { error: "The changes could not be saved. Please try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { resource } = await context.params;
  if (!isContentResource(resource)) {
    return NextResponse.json(
      { error: "This item cannot be deleted." },
      { status: 404 },
    );
  }

  const id = new URL(request.url).searchParams.get("id");
  if (!id)
    return NextResponse.json(
      { error: "An item ID is required." },
      { status: 400 },
    );

  try {
    await getFirebaseAdminFirestore()
      .collection(contentCollections[resource])
      .doc(id)
      .delete();
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Admin item delete failed:", error);
    return NextResponse.json(
      { error: "The item could not be deleted." },
      { status: 500 },
    );
  }
}
