import "server-only";
import { createHash } from "node:crypto";
import { FieldValue, type DocumentData } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { listMasterData } from "@/lib/services/masterDataService";
import {
  isDuplicateCalendarEvent,
  normalizeCalendarEvent,
  type CalendarEvent,
} from "@/features/school-calendar/calendar-utils";

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return (value.toDate() as Date).toISOString();
  return typeof value === "string" ? value : "";
}

async function sessionsForNormalization() {
  const sessions = await listMasterData("sessions");
  return sessions.map(({ id, name }) => ({ id, name }));
}

export async function listCalendarEvents(): Promise<CalendarEvent[]> {
  const [snapshot, sessions] = await Promise.all([
    getFirebaseAdminFirestore().collection("calendarEvents").get(),
    sessionsForNormalization(),
  ]);
  return snapshot.docs
    .map((doc) => {
      const raw = doc.data();
      return normalizeCalendarEvent(
        {
          ...raw,
          id: doc.id,
          createdAt: toIso(raw.createdAt),
          updatedAt: toIso(raw.updatedAt),
        },
        sessions,
      );
    })
    .filter((event) => event.title && event.startDate)
    .sort(
      (a, b) =>
        a.startDate.localeCompare(b.startDate) ||
        a.title.localeCompare(b.title),
    );
}

export async function saveCalendarEvent(
  input: Record<string, unknown>,
  admin: { uid: string; email?: string },
) {
  const db = getFirebaseAdminFirestore();
  const editing = typeof input.id === "string" && input.id.length > 0;
  const signature = [String(input.sessionId), String(input.title).normalize("NFKC").trim().toLocaleLowerCase(), String(input.startDate), String(input.endDate)].join("|");
  const id = editing ? String(input.id) : `calendar-${createHash("sha256").update(signature).digest("hex").slice(0, 48)}`;
  const [sessions, events, existing] = await Promise.all([
    sessionsForNormalization(),
    listCalendarEvents(),
    db.collection("calendarEvents").doc(id).get(),
  ]);
  const session = sessions.find((item) => item.id === input.sessionId);
  if (!session) throw new Error("Select a valid academic session.");
  const event = normalizeCalendarEvent(
    { ...input, id, sessionName: session.name },
    sessions,
  );
  if (isDuplicateCalendarEvent(event, events, editing ? id : undefined))
    throw new Error(
      "An event with this title and date range already exists in this session.",
    );
  const fields: DocumentData = {
    title: input.title,
    description: input.description || "",
    type: input.type,
    startDate: input.startDate,
    endDate: input.endDate,
    isAllDay: input.isAllDay !== false,
    startTime: input.startTime || "",
    endTime: input.endTime || "",
    sessionId: input.sessionId,
    classIds: Array.isArray(input.classIds) ? input.classIds : [],
    isPublished: input.isPublished === true,
    isActive: input.isActive !== false,
    updatedAt: FieldValue.serverTimestamp(),
    // Keep old fields readable during rollback; remove this mirror only after explicit confirmation.
    date: input.startDate,
    published: input.isPublished === true,
  };
  if (!existing.exists) {
    fields.createdAt = FieldValue.serverTimestamp();
    fields.createdBy = admin.email || admin.uid;
    fields.academicYear = session.name;
  }
  await db.collection("calendarEvents").doc(id).set(fields, { merge: true });
  return { id, created: !existing.exists };
}

export async function deleteCalendarEvents(ids: string[]) {
  if (!ids.length || ids.length > 500)
    throw new Error("Select between 1 and 500 events.");
  const db = getFirebaseAdminFirestore();
  const batch = db.batch();
  ids.forEach((id) => batch.delete(db.collection("calendarEvents").doc(id)));
  await batch.commit();
}

export async function updateCalendarEvents(
  ids: string[],
  update: { isPublished?: boolean; isActive?: boolean },
) {
  if (!ids.length || ids.length > 500)
    throw new Error("Select between 1 and 500 events.");
  const db = getFirebaseAdminFirestore();
  const batch = db.batch();
  ids.forEach((id) => {
    const fields: DocumentData = {
      ...update,
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (typeof update.isPublished === "boolean")
      fields.published = update.isPublished;
    batch.set(db.collection("calendarEvents").doc(id), fields, { merge: true });
  });
  await batch.commit();
}
