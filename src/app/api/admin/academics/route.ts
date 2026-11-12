import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { deleteImageKitFile, getImageKitEndpoint } from "@/lib/imagekit";
import {
  classSchema,
  examTimetableSchema,
  teacherSchema,
  timetableSchema,
} from "@/features/academics/schema";
import { z } from "zod";
import { revalidateTag } from "next/cache";
import type { Permission } from "@/lib/permissions";
import { notify } from "@/lib/notifications/service";
import { verifyAdminSession } from "@/lib/admin-auth";
import { logActivity } from "@/lib/services/activityLog";

export const runtime = "nodejs";
async function recordAcademicActivity(
  request: NextRequest,
  action: string,
  entity: Entity,
  id: string,
  metadata: Record<string, string | number | boolean | null> = {},
) {
  const actor = await verifyAdminSession();
  if (actor)
    await logActivity({
      actor,
      category: "content",
      action,
      targetType: entity,
      targetId: id,
      summary: `Academic ${entity} ${action.split(".").at(-1)}`,
      request,
      metadata,
    });
}

const schemas = {
  teachers: teacherSchema,
  classes: classSchema,
  timetables: timetableSchema,
  examTimetables: examTimetableSchema,
} as const;
type Entity = keyof typeof schemas;
const entitySchema = z.enum([
  "teachers",
  "classes",
  "timetables",
  "examTimetables",
]);

function isEntity(value: unknown): value is Entity {
  return entitySchema.safeParse(value).success;
}

function normalizedPhone(value: string) {
  return value.replace(/\D/g, "");
}

async function validateReferences(
  entity: Entity,
  data: Record<string, unknown>,
  id?: string,
) {
  const db = getFirebaseAdminFirestore();
  if (entity === "timetables") {
    const timetable = timetableSchema.parse(data);
    const [classDoc, subjectIds, teacherIds] = await Promise.all([
      db.collection("classes").doc(timetable.classId).get(),
      Promise.all(
        [...new Set(timetable.periods.map((period) => period.subjectId))].map(
          (subjectId) => db.collection("subjects").doc(subjectId).get(),
        ),
      ),
      Promise.all(
        [...new Set(timetable.periods.map((period) => period.teacherId))].map(
          (teacherId) => db.collection("teachers").doc(teacherId).get(),
        ),
      ),
    ]);
    if (
      !classDoc.exists ||
      subjectIds.some((doc) => !doc.exists) ||
      teacherIds.some((doc) => !doc.exists)
    )
      return "Select an existing class, subject, and teacher for every period.";

    const schedules = await db
      .collection("timetables")
      .where("day", "==", timetable.day)
      .get();
    for (const period of timetable.periods) {
      const conflict = schedules.docs.some((doc) => {
        if (doc.id === id || doc.data().classId === timetable.classId)
          return false;
        const periods = Array.isArray(doc.data().periods)
          ? doc.data().periods
          : [];
        return periods.some(
          (item: unknown) =>
            typeof item === "object" &&
            item !== null &&
            "periodNo" in item &&
            "teacherId" in item &&
            item.periodNo === period.periodNo &&
            item.teacherId === period.teacherId,
        );
      });
      if (conflict)
        return `This teacher is already booked in another class on ${timetable.day}, period ${period.periodNo}.`;
    }
  }
  if (entity === "examTimetables") {
    const exam = examTimetableSchema.parse(data);
    const [classDoc, ...subjects] = await Promise.all([
      db.collection("classes").doc(exam.classId).get(),
      ...[...new Set(exam.entries.map((entry) => entry.subjectId))].map(
        (subjectId) => db.collection("subjects").doc(subjectId).get(),
      ),
    ]);
    if (!classDoc.exists || subjects.some((doc) => !doc.exists))
      return "Select an existing class and subject for every exam entry.";
  }
  if (entity === "teachers") {
    const teacher = teacherSchema.parse(data);
    if (teacher.photoUrl) {
      try {
        const endpoint = new URL(getImageKitEndpoint());
        const photo = new URL(teacher.photoUrl);
        if (
          photo.origin !== endpoint.origin ||
          !photo.pathname.startsWith(`${endpoint.pathname.replace(/\/$/, "")}/`)
        )
          return "Teacher photos must be uploaded to the configured ImageKit endpoint.";
      } catch {
        return "The ImageKit endpoint must be configured before adding teacher photos.";
      }
    }
    const subjectDocs = await Promise.all(
      teacher.subjectIds.map((subjectId) =>
        db.collection("subjects").doc(subjectId).get(),
      ),
    );
    if (subjectDocs.some((doc) => !doc.exists))
      return "One or more selected subjects no longer exist.";
    const existing = await db.collection("teachers").get();
    const email = teacher.email.toLowerCase();
    const phone = normalizedPhone(teacher.phone);
    if (
      existing.docs.some(
        (doc) =>
          doc.id !== id &&
          ((email && String(doc.data().email || "").toLowerCase() === email) ||
            (phone &&
              normalizedPhone(String(doc.data().phone || "")) === phone)),
      )
    )
      return "A teacher with this email or phone already exists.";
  }
  if (entity === "classes") {
    const schoolClass = classSchema.parse(data);
    const existing = await db.collection("classes").get();
    if (
      existing.docs.some(
        (doc) =>
          doc.id !== id &&
          String(doc.data().name || "").toLowerCase() ===
            schoolClass.name.toLowerCase() &&
          String(doc.data().section || "").toLowerCase() ===
            schoolClass.section.toLowerCase(),
      )
    )
      return "This class and section already exist.";
  }
  return null;
}

const entityPermissions: Record<
  Entity,
  {
    view: Permission;
    create: Permission;
    edit: Permission;
    delete: Permission;
    manage: Permission;
  }
> = {
  teachers: {
    view: "academics.teachers.view",
    create: "academics.teachers.create",
    edit: "academics.teachers.edit",
    delete: "academics.teachers.delete",
    manage: "academics.teachers.manage",
  },
  classes: {
    view: "academics.classes.view",
    create: "academics.classes.create",
    edit: "academics.classes.edit",
    delete: "academics.classes.delete",
    manage: "academics.classes.manage",
  },
  timetables: {
    view: "academics.timetables.view",
    create: "academics.timetables.create",
    edit: "academics.timetables.edit",
    delete: "academics.timetables.delete",
    manage: "academics.timetables.manage",
  },
  examTimetables: {
    view: "academics.timetables.view",
    create: "academics.timetables.create",
    edit: "academics.timetables.edit",
    delete: "academics.timetables.delete",
    manage: "academics.timetables.manage",
  },
};

async function authorize(permission: Permission) {
  const result = await authorizeAdminPermission(permission);
  if ("status" in result)
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  return null;
}

export async function GET(request: NextRequest) {
  const entity = request.nextUrl.searchParams.get("entity");
  if (entity === "teacherData") {
    const denied = await authorize("academics.teachers.view");
    if (denied) return denied;
    const db = getFirebaseAdminFirestore();
    const [teachers, subjects] = await Promise.all([
      db.collection("teachers").get(),
      db.collection("subjects").get(),
    ]);
    return NextResponse.json({
      items: teachers.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
      subjects: subjects.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name,
          code: data.code,
          isActive: data.isActive,
        };
      }),
    });
  }
  if (entity === "timetableData") {
    const denied = await authorize("academics.timetables.view");
    if (denied) return denied;
    const db = getFirebaseAdminFirestore();
    const [teachers, subjects, classes, timetables, examTimetables] =
      await Promise.all([
        db.collection("teachers").get(),
        db.collection("subjects").get(),
        db.collection("classes").get(),
        db.collection("timetables").get(),
        db.collection("examTimetables").get(),
      ]);
    return NextResponse.json({
      teachers: teachers.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name,
          designation: data.designation,
          subjectIds: data.subjectIds,
          isActive: data.isActive,
        };
      }),
      subjects: subjects.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name,
          code: data.code,
          isActive: data.isActive,
        };
      }),
      classes: classes.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name,
          section: data.section,
          order: data.order,
          isActive: data.isActive,
        };
      }),
      timetables: timetables.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
      examTimetables: examTimetables.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })),
    });
  }
  if (!isEntity(entity))
    return NextResponse.json(
      { error: "Choose a valid record type." },
      { status: 400 },
    );
  const denied = await authorize(entityPermissions[entity].view);
  if (denied) return denied;
  const snapshot = await getFirebaseAdminFirestore().collection(entity).get();
  return NextResponse.json({
    items: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }
  if (
    typeof body !== "object" ||
    body === null ||
    !isEntity((body as Record<string, unknown>).entity)
  )
    return NextResponse.json(
      { error: "Choose a valid record type." },
      { status: 400 },
    );
  const { entity } = body as { entity: Entity };
  const action = (body as Record<string, unknown>).action;
  const denied = await authorize(
    ["copyDay", "duplicate", "import"].includes(String(action))
      ? entityPermissions[entity].manage
      : entityPermissions[entity].create,
  );
  if (denied) return denied;
  const record = (body as Record<string, unknown>).data;

  if (
    entity === "timetables" &&
    (body as Record<string, unknown>).action === "copyDay"
  ) {
    const input = z
      .object({
        classId: z.string().min(1),
        sourceDay: z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]),
        targetDays: z
          .array(z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]))
          .min(1)
          .max(5),
      })
      .safeParse(record);
    if (!input.success)
      return NextResponse.json(
        { error: "Choose one or more target days." },
        { status: 400 },
      );
    if (
      input.data.targetDays.includes(input.data.sourceDay) ||
      new Set(input.data.targetDays).size !== input.data.targetDays.length
    )
      return NextResponse.json(
        {
          error:
            "Target days must be unique and different from the source day.",
        },
        { status: 400 },
      );
    const db = getFirebaseAdminFirestore();
    const source = await db
      .collection("timetables")
      .where("classId", "==", input.data.classId)
      .where("day", "==", input.data.sourceDay)
      .limit(1)
      .get();
    if (source.empty)
      return NextResponse.json(
        { error: "There is no saved timetable to copy for that day." },
        { status: 404 },
      );
    const sourceData = source.docs[0].data();
    const batch = db.batch();
    for (const day of input.data.targetDays) {
      const timetable = timetableSchema.safeParse({
        classId: input.data.classId,
        day,
        periods: sourceData.periods,
      });
      if (!timetable.success)
        return NextResponse.json(
          { error: "The source timetable is invalid." },
          { status: 400 },
        );
      const conflict = await validateReferences(
        "timetables",
        timetable.data as Record<string, unknown>,
        `${input.data.classId}_${day}`,
      );
      if (conflict)
        return NextResponse.json({ error: conflict }, { status: 409 });
      batch.set(
        db.collection("timetables").doc(`${input.data.classId}_${day}`),
        timetable.data,
      );
    }
    await batch.commit();
    void verifyAdminSession()
      .then((actor) =>
        notify({
          type: "timetable.changed",
          referenceId: input.data.classId,
          dedupeKey: `timetable-copy:${input.data.classId}:${input.data.targetDays.slice().sort().join(",")}:${Date.now()}`,
          actorUid: actor?.uid,
          digestCount: input.data.targetDays.length,
        }),
      )
      .catch((error) =>
        console.error("Timetable notification hook failed:", error),
      );
    revalidateTag("school-academics");
    await recordAcademicActivity(
      request,
      "record.updated",
      entity,
      input.data.classId,
      { count: input.data.targetDays.length },
    );
    return NextResponse.json({ copied: input.data.targetDays.length });
  }

  if (
    entity === "examTimetables" &&
    (body as Record<string, unknown>).action === "duplicate"
  ) {
    const input = z
      .object({ sourceId: z.string().min(1), classId: z.string().min(1) })
      .safeParse(record);
    if (!input.success)
      return NextResponse.json(
        { error: "Select a destination class." },
        { status: 400 },
      );
    const db = getFirebaseAdminFirestore();
    const source = await db
      .collection("examTimetables")
      .doc(input.data.sourceId)
      .get();
    if (!source.exists)
      return NextResponse.json(
        { error: "Exam timetable not found." },
        { status: 404 },
      );
    const duplicate = examTimetableSchema.safeParse({
      ...source.data(),
      classId: input.data.classId,
    });
    if (!duplicate.success)
      return NextResponse.json(
        { error: "The exam timetable is invalid." },
        { status: 400 },
      );
    const referenceError = await validateReferences(
      "examTimetables",
      duplicate.data as Record<string, unknown>,
    );
    if (referenceError)
      return NextResponse.json({ error: referenceError }, { status: 409 });
    const ref = await db.collection("examTimetables").add(duplicate.data);
    void verifyAdminSession()
      .then((actor) =>
        notify({
          type: "timetable.changed",
          referenceId: ref.id,
          dedupeKey: `timetable-duplicate:${ref.id}`,
          actorUid: actor?.uid,
        }),
      )
      .catch((error) =>
        console.error("Timetable notification hook failed:", error),
      );
    revalidateTag("school-academics");
    await recordAcademicActivity(request, "record.created", entity, ref.id);
    return NextResponse.json({ id: ref.id }, { status: 201 });
  }

  if (
    entity === "teachers" &&
    (body as Record<string, unknown>).action === "import"
  ) {
    const rowsSchema = z
      .array(
        teacherSchema.extend({
          subjectNames: z
            .array(z.string().trim().min(1).max(100))
            .max(30)
            .default([]),
        }),
      )
      .min(1)
      .max(200);
    const parsedRows = rowsSchema.safeParse(record);
    if (!parsedRows.success)
      return NextResponse.json(
        {
          error: "Correct the invalid rows before importing.",
          details: parsedRows.error.issues.map((issue) => ({
            row: Number(issue.path[0]) + 1,
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    const db = getFirebaseAdminFirestore();
    const [existingTeachers, existingSubjects] = await Promise.all([
      db.collection("teachers").get(),
      db.collection("subjects").get(),
    ]);
    const usedEmails = new Set(
      existingTeachers.docs
        .map((doc) => String(doc.data().email || "").toLowerCase())
        .filter(Boolean),
    );
    const usedPhones = new Set(
      existingTeachers.docs
        .map((doc) => normalizedPhone(String(doc.data().phone || "")))
        .filter(Boolean),
    );
    const subjectsByKey = new Map<string, string>();
    existingSubjects.docs.forEach((doc) => {
      subjectsByKey.set(String(doc.data().name || "").toLowerCase(), doc.id);
      subjectsByKey.set(String(doc.data().code || "").toLowerCase(), doc.id);
    });
    const batch = db.batch();
    let saved = 0;
    const skipped: { row: number; reason: string }[] = [];
    for (const [index, row] of parsedRows.data.entries()) {
      const email = row.email.toLowerCase();
      const phone = normalizedPhone(row.phone);
      if (
        (email && usedEmails.has(email)) ||
        (phone && usedPhones.has(phone))
      ) {
        skipped.push({ row: index + 2, reason: "Duplicate email or phone." });
        continue;
      }
      if (email) usedEmails.add(email);
      if (phone) usedPhones.add(phone);
      const subjectIds: string[] = [];
      const missingSubject = row.subjectNames.find(
        (subjectValue) => !subjectsByKey.has(subjectValue.toLowerCase()),
      );
      if (missingSubject) {
        skipped.push({
          row: index + 2,
          reason: `Subject "${missingSubject}" is not in Master Data. Add it there, then import again.`,
        });
        continue;
      }
      for (const subjectValue of row.subjectNames) {
        const subjectId = subjectsByKey.get(subjectValue.toLowerCase());
        if (subjectId && !subjectIds.includes(subjectId))
          subjectIds.push(subjectId);
      }
      const teacherRef = db.collection("teachers").doc();
      const { subjectNames: _subjectNames, ...teacher } = row;
      void _subjectNames;
      batch.set(teacherRef, {
        ...teacher,
        subjectIds,
        isActive: true,
        createdAt: new Date(),
      });
      saved++;
    }
    if (saved) {
      await batch.commit();
      void verifyAdminSession()
        .then((actor) =>
          notify({
            type: "staff.changed",
            referenceId: "teacher-import",
            dedupeKey: `teacher-import:${Date.now()}`,
            actorUid: actor?.uid,
            digestCount: saved,
          }),
        )
        .catch((error) =>
          console.error("Staff notification hook failed:", error),
        );
      revalidateTag("school-academics");
      await recordAcademicActivity(
        request,
        "record.created",
        entity,
        "teacher-import",
        { count: saved },
      );
    }
    return NextResponse.json({ saved, skipped });
  }

  const parsed = schemas[entity].safeParse(record);
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Check the fields and try again.",
        details: parsed.error.issues,
      },
      { status: 400 },
    );
  const referenceError = await validateReferences(
    entity,
    parsed.data as Record<string, unknown>,
  );
  if (referenceError)
    return NextResponse.json({ error: referenceError }, { status: 409 });
  const db = getFirebaseAdminFirestore();
  const ref =
    entity === "timetables"
      ? db
          .collection(entity)
          .doc(
            `${(parsed.data as { classId: string }).classId}_${(parsed.data as { day: string }).day}`,
          )
      : db.collection(entity).doc();
  await ref.set({
    ...parsed.data,
    ...(entity === "teachers" ? { createdAt: new Date() } : {}),
  });
  if (entity === "teachers")
    void verifyAdminSession()
      .then((actor) =>
        notify({
          type: "staff.changed",
          referenceId: ref.id,
          dedupeKey: `teacher-create:${ref.id}`,
          actorUid: actor?.uid,
        }),
      )
      .catch((error) =>
        console.error("Staff notification hook failed:", error),
      );
  if (entity === "timetables" || entity === "examTimetables")
    void verifyAdminSession()
      .then((actor) =>
        notify({
          type: "timetable.changed",
          referenceId: ref.id,
          dedupeKey: `timetable-create:${ref.id}:${Date.now()}`,
          actorUid: actor?.uid,
        }),
      )
      .catch((error) =>
        console.error("Timetable notification hook failed:", error),
      );
  revalidateTag("school-academics");
  await recordAcademicActivity(request, "record.created", entity, ref.id);
  return NextResponse.json({ id: ref.id }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }
  if (typeof body !== "object" || body === null)
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  const input = body as Record<string, unknown>;
  if (
    !isEntity(input.entity) ||
    typeof input.id !== "string" ||
    !input.id.trim()
  )
    return NextResponse.json(
      { error: "A valid record ID is required." },
      { status: 400 },
    );
  const denied = await authorize(entityPermissions[input.entity].edit);
  if (denied) return denied;
  const parsed = schemas[input.entity].safeParse(input.data);
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Check the fields and try again.",
        details: parsed.error.issues,
      },
      { status: 400 },
    );
  const referenceError = await validateReferences(
    input.entity,
    parsed.data as Record<string, unknown>,
    input.id,
  );
  if (referenceError)
    return NextResponse.json({ error: referenceError }, { status: 409 });
  const db = getFirebaseAdminFirestore();
  const ref = db.collection(input.entity).doc(input.id);
  const old =
    input.entity === "teachers" ? (await ref.get()).data() : undefined;
  if (
    input.entity === "teachers" &&
    (parsed.data as z.infer<typeof teacherSchema>).isActive === false
  ) {
    const schedules = await db.collection("timetables").get();
    const scheduled = schedules.docs.some(
      (doc) =>
        Array.isArray(doc.data().periods) &&
        doc
          .data()
          .periods.some(
            (period: { teacherId?: string }) => period.teacherId === input.id,
          ),
    );
    if (scheduled)
      return NextResponse.json(
        {
          error:
            "Remove this teacher from their timetables before deactivating them.",
        },
        { status: 409 },
      );
  }
  const newPhotoFileId =
    input.entity === "teachers"
      ? (parsed.data as z.infer<typeof teacherSchema>).photoFileId
      : undefined;
  await ref.set(parsed.data, { merge: input.entity === "teachers" });
  if (input.entity === "teachers")
    void verifyAdminSession()
      .then((actor) =>
        notify({
          type: "staff.changed",
          referenceId: String(input.id),
          dedupeKey: `teacher-update:${input.id}:${Date.now()}`,
          actorUid: actor?.uid,
        }),
      )
      .catch((error) =>
        console.error("Staff notification hook failed:", error),
      );
  if (input.entity === "timetables" || input.entity === "examTimetables")
    void verifyAdminSession()
      .then((actor) =>
        notify({
          type: "timetable.changed",
          referenceId: String(input.id),
          dedupeKey: `timetable-update:${input.id}:${Date.now()}`,
          actorUid: actor?.uid,
        }),
      )
      .catch((error) =>
        console.error("Timetable notification hook failed:", error),
      );
  revalidateTag("school-academics");
  if (
    input.entity === "teachers" &&
    typeof old?.photoFileId === "string" &&
    old.photoFileId &&
    old.photoFileId !== newPhotoFileId
  )
    await deleteImageKitFile(old.photoFileId).catch((error) =>
      console.error("Unable to remove replaced teacher image:", error),
    );
  await recordAcademicActivity(
    request,
    "record.updated",
    input.entity,
    String(input.id),
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const entity = request.nextUrl.searchParams.get("entity");
  const id = request.nextUrl.searchParams.get("id");
  if (!isEntity(entity) || !id)
    return NextResponse.json(
      { error: "A valid record ID is required." },
      { status: 400 },
    );
  const denied = await authorize(entityPermissions[entity].delete);
  if (denied) return denied;
  const db = getFirebaseAdminFirestore();
  if (entity === "teachers") {
    const [teacherDoc, schedules] = await Promise.all([
      db.collection(entity).doc(id).get(),
      db.collection("timetables").get(),
    ]);
    const booked = schedules.docs.some(
      (doc) =>
        Array.isArray(doc.data().periods) &&
        doc
          .data()
          .periods.some(
            (period: { teacherId?: string }) => period.teacherId === id,
          ),
    );
    if (booked)
      return NextResponse.json(
        {
          error:
            "Deactivate this teacher instead; they are referenced in a timetable.",
        },
        { status: 409 },
      );
    const photoFileId = teacherDoc.data()?.photoFileId;
    await db.collection(entity).doc(id).delete();
    if (typeof photoFileId === "string" && photoFileId)
      await deleteImageKitFile(photoFileId).catch((error) =>
        console.error("Unable to remove teacher image:", error),
      );
  } else {
    const references =
      entity === "classes" ? ["timetables", "examTimetables"] : [];
    for (const collection of references) {
      const snapshot = await db.collection(collection).get();
      const used = snapshot.docs.some((doc) => {
        const data = doc.data();
        if (collection === "teachers")
          return Array.isArray(data.subjectIds) && data.subjectIds.includes(id);
        if (data.classId === id) return true;
        const rows = collection === "timetables" ? data.periods : data.entries;
        return (
          Array.isArray(rows) &&
          rows.some((item: { subjectId?: string }) => item.subjectId === id)
        );
      });
      if (used)
        return NextResponse.json(
          { error: `This record is still used by ${collection}.` },
          { status: 409 },
        );
    }
    await db.collection(entity).doc(id).delete();
  }
  revalidateTag("school-academics");
  await recordAcademicActivity(request, "record.deleted", entity, id);
  return NextResponse.json({ ok: true });
}
