import "server-only";
import type { Firestore } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  masterClassSchema,
  masterClassGroupSchema,
  masterDesignationSchema,
  masterExamTypeSchema,
  masterPeriodSlotSchema,
  masterSectionSchema,
  masterSessionSchema,
  masterStreamSchema,
  masterSubjectSchema,
  masterWeekdaySchema,
} from "@/features/academics/schema";
import {
  activeGroupForClass,
  validateClassGroupMembership as validateClassGroupRecord,
} from "@/features/cbse-curriculum/validation";

export const masterTypes = [
  "classes",
  "classGroups",
  "streams",
  "sections",
  "sessions",
  "subjects",
  "designations",
  "departments",
  "examTypes",
  "weekdays",
  "periodSlots",
] as const;
export type MasterType = (typeof masterTypes)[number];
export type MasterItem = Record<string, unknown> & {
  id: string;
  name: string;
  isActive: boolean;
  order: number;
};

const schemas = {
  classes: masterClassSchema,
  classGroups: masterClassGroupSchema,
  streams: masterStreamSchema,
  sections: masterSectionSchema,
  sessions: masterSessionSchema,
  subjects: masterSubjectSchema,
  designations: masterDesignationSchema,
  departments: masterDesignationSchema,
  examTypes: masterExamTypeSchema,
  weekdays: masterWeekdaySchema,
  periodSlots: masterPeriodSlotSchema,
} as const;

const seedNames = {
  classes: [
    "Nursery",
    "LKG",
    "UKG",
    ...Array.from({ length: 12 }, (_, index) => `Class ${index + 1}`),
  ],
  sessions: ["2026-2027"],
  examTypes: ["Half-Yearly", "Annual", "Unit Test", "Pre-board"],
  weekdays: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
} as const;

const referenceKeys: Record<MasterType, string[]> = {
  classes: ["classId", "classIds"],
  classGroups: ["classGroupId", "classGroupIds"],
  streams: ["streamId", "streamIds"],
  sections: ["sectionId", "sectionIds"],
  sessions: ["sessionId", "sessionIds"],
  subjects: ["subjectId", "subjectIds"],
  designations: ["designationId", "designationIds"],
  departments: ["departmentId", "departmentIds"],
  examTypes: ["examTypeId"],
  weekdays: ["weekdayId", "weekdayIds"],
  periodSlots: ["periodSlotId", "periodSlotIds"],
};

const watchedCollections: Record<MasterType, string[]> = {
  classes: [
    "classes",
    "classGroups",
    "timetables",
    "examTimetables",
    "admissionEnquiries",
    "applications",
    "documents",
    "disclosures",
    "schoolCalendar",
    "calendarEvents",
    "cbse_notices",
  ],
  classGroups: ["cbseCurricula", "cbseSyllabi"],
  streams: ["cbseCurricula", "cbseSyllabi"],
  sections: [
    "classes",
    "timetables",
    "examTimetables",
    "admissionEnquiries",
    "applications",
    "documents",
    "schoolCalendar",
    "calendarEvents",
  ],
  sessions: [
    "examTimetables",
    "admissionEnquiries",
    "applications",
    "documents",
    "disclosures",
    "schoolCalendar",
    "calendarEvents",
    "cbse_notices",
  ],
  subjects: ["teachers", "timetables", "examTimetables"],
  designations: ["teachers", "staff"],
  departments: ["bookingAuthorities"],
  examTypes: ["examTimetables"],
  weekdays: ["timetables", "periodSlots"],
  periodSlots: ["timetables"],
};

function normalize(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLocaleLowerCase();
}

function toDocumentId(name: string) {
  return name
    .normalize("NFKD")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function parseMaster(type: MasterType, value: unknown) {
  const parsed = schemas[type].safeParse(value);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(issue?.message || "The master data item is invalid.");
  }
  return parsed.data as Record<string, unknown>;
}

async function seedNamesIfMissing(
  db: Firestore,
  type: MasterType,
  names: readonly string[],
): Promise<string[]> {
  const collection = db.collection(type);
  const snapshot = await collection.get();
  const existing = new Set(
    snapshot.docs.map((doc) => normalize(doc.data().name)),
  );
  const existingIds = new Set(snapshot.docs.map((doc) => doc.id));
  const batch = db.batch();
  const createdIds: string[] = [];
  const now = new Date().toISOString();
  for (const [index, name] of names.entries()) {
    const id = toDocumentId(name);
    if (existing.has(normalize(name)) || existingIds.has(id)) continue;
    createdIds.push(id);
    batch.set(collection.doc(id), {
      name,
      order: index + 1,
      isActive: true,
      createdAt: now,
      ...(type === "classes" ? { sectionIds: [], section: "" } : {}),
      ...(type === "subjects" ? { code: "" } : {}),
      ...(type === "sessions"
        ? { startDate: "", endDate: "", isCurrent: snapshot.empty }
        : {}),
      ...(type === "weekdays" ? { code: name.slice(0, 3) } : {}),
    });
  }
  await batch.commit();
  return createdIds;
}

async function seedCbseClassGroups(db: Firestore) {
  const seededStreamIds = await seedNamesIfMissing(db, "streams", [
    "Science",
    "Commerce",
    "Humanities",
  ]);
  const classes = await db.collection("classes").get();
  const classIdByName = new Map(
    classes.docs
      .filter((doc) => doc.data().isActive !== false)
      .map((doc) => [normalize(doc.data().name), doc.id]),
  );
  const groups = [
    { name: "Secondary (Class 9-10)", classNames: ["Class 9", "Class 10"], order: 1 },
    { name: "Senior Secondary (Class 11-12)", classNames: ["Class 11", "Class 12"], order: 2 },
  ];
  const collection = db.collection("classGroups");
  const existing = await collection.get();
  const existingNames = new Set(existing.docs.map((doc) => normalize(doc.data().name)));
  const existingIds = new Set(existing.docs.map((doc) => doc.id));
  const existingGroups = existing.docs.map((doc) => ({
    id: doc.id,
    classIds: Array.isArray(doc.data().classIds) ? (doc.data().classIds as string[]) : [],
    isActive: doc.data().isActive !== false,
  }));
  const batch = db.batch();
  const seededGroupIds: string[] = [];
  const missingClassNames: string[] = [];
  const conflicts: string[] = [];
  const now = new Date().toISOString();
  for (const group of groups) {
    const id = toDocumentId(group.name);
    if (existingNames.has(normalize(group.name)) || existingIds.has(id)) continue;
    const classIds = group.classNames.flatMap((name) => {
      const id = classIdByName.get(normalize(name));
      if (!id) missingClassNames.push(name);
      return id ? [id] : [];
    });
    if (classIds.length !== group.classNames.length) continue;
    const occupied = existingGroups.find(
      (item) => item.isActive && classIds.some((id) => item.classIds.includes(id)),
    );
    if (occupied) {
      conflicts.push(`${group.name} was not seeded because one or more classes are already in an active group.`);
      continue;
    }
    batch.create(collection.doc(id), {
      name: group.name,
      classIds,
      order: group.order,
      isActive: true,
      createdAt: now,
    });
    seededGroupIds.push(id);
  }
  if (seededGroupIds.length) await batch.commit();
  return { seededGroupIds, seededStreamIds, missingClassNames: [...new Set(missingClassNames)], conflicts };
}

export async function ensureCbseMasterDataDefaults() {
  return seedCbseClassGroups(getFirebaseAdminFirestore());
}

export async function ensureMasterDataDefaults() {
  const db = getFirebaseAdminFirestore();
  const classesBeforeDefaults = await db.collection("classes").get();
  await Promise.all(
    Object.entries(seedNames)
      .filter(
        ([type]) =>
          type !== "classes" || classesBeforeDefaults.empty,
      )
      .map(([type, names]) =>
      seedNamesIfMissing(db, type as MasterType, names),
      ),
  );

  const cbseSeedStatus = await ensureCbseMasterDataDefaults();

  const sessionCollection = db.collection("sessions");
  await db.runTransaction(async (transaction) => {
    const sessions = await transaction.get(sessionCollection);
    const active = sessions.docs.filter((doc) => doc.data().isActive !== false);
    const current = active.filter((doc) => doc.data().isCurrent === true);
    if (current.length > 1)
      current
        .slice(1)
        .forEach((doc) => transaction.update(doc.ref, { isCurrent: false }));
    if (current.length === 0 && active[0])
      transaction.update(active[0].ref, { isCurrent: true });
  });

  const classRows = await db.collection("classes").get();
  const existingSections = await db.collection("sections").get();
  const sectionNames = new Map(
    existingSections.docs.map((doc) => [
      normalize(doc.data().name),
      doc.data().name as string,
    ]),
  );
  for (const doc of classRows.docs) {
    const legacy = doc.data().section;
    if (typeof legacy !== "string" || !legacy.trim()) continue;
    for (const name of legacy
      .split(/[,;/]/)
      .map((part) => part.trim())
      .filter(Boolean)) {
      const key = normalize(name);
      if (!sectionNames.has(key)) sectionNames.set(key, name);
    }
  }
  if (sectionNames.size > existingSections.size) {
    const batch = db.batch();
    let index = 1;
    for (const [key, name] of sectionNames) {
      if (
        existingSections.docs.some((doc) => normalize(doc.data().name) === key)
      )
        continue;
      batch.set(db.collection("sections").doc(toDocumentId(name)), {
        name,
        order: index++,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
    }
    await batch.commit();
  }

  const timetables = await db.collection("timetables").get();
  const existingSlots = await db.collection("periodSlots").get();
  const knownSlots = new Set(
    existingSlots.docs.map(
      (doc) =>
        `${doc.data().periodNo}|${doc.data().startTime}|${doc.data().endTime}`,
    ),
  );
  const slotBatch = db.batch();
  let slotCount = 0;
  for (const timetable of timetables.docs) {
    const periods = Array.isArray(timetable.data().periods)
      ? timetable.data().periods
      : [];
    for (const period of periods) {
      if (
        typeof period !== "object" ||
        period === null ||
        !("periodNo" in period) ||
        !("startTime" in period) ||
        !("endTime" in period)
      )
        continue;
      const slot = period as {
        periodNo: number;
        startTime: string;
        endTime: string;
      };
      const key = `${slot.periodNo}|${slot.startTime}|${slot.endTime}`;
      if (knownSlots.has(key)) continue;
      knownSlots.add(key);
      const name = `Period ${slot.periodNo} (${slot.startTime}-${slot.endTime})`;
      slotBatch.set(db.collection("periodSlots").doc(toDocumentId(name)), {
        name,
        periodNo: slot.periodNo,
        startTime: slot.startTime,
        endTime: slot.endTime,
        order: slot.periodNo,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
      slotCount++;
    }
  }
  if (slotCount) await slotBatch.commit();

  const teachers = await db.collection("teachers").get();
  const designations = new Map<string, string>();
  for (const teacher of teachers.docs) {
    const name = teacher.data().designation;
    if (typeof name === "string" && name.trim())
      designations.set(normalize(name), name.trim());
  }
  if (designations.size)
    await seedNamesIfMissing(db, "designations", [...designations.values()]);

  return cbseSeedStatus;
}

export async function listMasterData(type: MasterType, includeInactive = true) {
  const snapshot = await getFirebaseAdminFirestore().collection(type).get();
  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }) as MasterItem)
    .filter((item) => includeInactive || item.isActive !== false)
    .sort(
      (a, b) =>
        Number(a.order || 0) - Number(b.order || 0) ||
        a.name.localeCompare(b.name),
    );
}

export async function findMasterDataUsage(
  type: MasterType,
  id: string,
  name?: string,
) {
  const db = getFirebaseAdminFirestore();
  const usages: Array<{ collection: string; id: string; label: string }> = [];
  const keys = referenceKeys[type];
  const legacyFieldsByType: Record<MasterType, string[]> = {
    classes: [
      "class",
      "classes",
      "className",
      "classApplyingFor",
      "classSection",
    ],
    classGroups: [],
    streams: [],
    sections: ["section", "classSection"],
    sessions: ["academicYear", "session"],
    subjects: [],
    designations: ["designation"],
    departments: ["department"],
    examTypes: ["examType"],
    weekdays: ["day", "weekday"],
    periodSlots: [],
  };
  const legacyFields = legacyFieldsByType[type];
  const aliases = new Set<string>([name || ""]);
  if (type === "weekdays") {
    const codeByDay: Record<string, string> = {
      monday: "mon",
      tuesday: "tue",
      wednesday: "wed",
      thursday: "thu",
      friday: "fri",
      saturday: "sat",
      sunday: "sun",
    };
    aliases.add(codeByDay[normalize(name)] || "");
  }
  for (const collectionName of watchedCollections[type]) {
    const snapshot = await db.collection(collectionName).get();
    for (const doc of snapshot.docs) {
      if (collectionName === type && doc.id === id) continue;
      const data = doc.data();
      const matches = (value: unknown, key = ""): boolean => {
        if (
          keys.includes(key) &&
          (value === id || (Array.isArray(value) && value.includes(id)))
        )
          return true;
        if (
          name &&
          legacyFields.includes(key) &&
          typeof value === "string" &&
          aliases.has(normalize(value))
        )
          return true;
        if (name && key === "classSection" && typeof value === "string") {
          const normalizedValue = normalize(value);
          const normalizedName = normalize(name);
          if (
            type === "classes" &&
            normalizedValue.startsWith(`${normalizedName} -`)
          )
            return true;
          if (
            type === "sections" &&
            normalizedValue.endsWith(`- ${normalizedName}`)
          )
            return true;
        }
        if (Array.isArray(value))
          return value.some((item) => matches(item, key));
        if (typeof value === "object" && value !== null)
          return Object.entries(value).some(([childKey, childValue]) =>
            matches(childValue, childKey),
          );
        return false;
      };
      if (matches(data))
        usages.push({
          collection: collectionName,
          id: doc.id,
          label: String(data.name || data.title || data.email || doc.id),
        });
    }
  }
  return usages;
}

async function assertUnique(
  type: MasterType,
  name: string,
  id?: string,
  code?: string,
) {
  const existing = await getFirebaseAdminFirestore().collection(type).get();
  const duplicate = existing.docs.find((doc) => {
    if (doc.id === id) return false;
    const data = doc.data();
    return (
      normalize(data.name) === normalize(name) ||
      (code && normalize(data.code) === normalize(code))
    );
  });
  if (duplicate) throw new Error(`“${name}” already exists in ${type}.`);
}

async function assertClassGroupMembership(
  value: Record<string, unknown>,
  id?: string,
) {
  const classIds = value.classIds as string[];
  const db = getFirebaseAdminFirestore();
  const [classDocs, groupSnapshot] = await Promise.all([
    Promise.all(
    classIds.map((classId) => db.collection("classes").doc(classId).get()),
    ),
    db.collection("classGroups").get(),
  ]);
  const classes = classDocs.map((doc) => ({
    id: doc.id,
    name: String(doc.data()?.name || ""),
    isActive: doc.exists && doc.data()?.isActive !== false,
  }));
  const groups = groupSnapshot.docs.map((doc) => ({
    id: doc.id,
    name: String(doc.data().name || ""),
    classIds: Array.isArray(doc.data().classIds)
      ? (doc.data().classIds as string[])
      : [],
    isActive: doc.data().isActive !== false,
  }));
  if (value.isActive === false) {
    const error = validateClassGroupRecord(classIds, classes, [], id);
    if (error) throw new Error(error);
    return;
  }
  const error = validateClassGroupRecord(classIds, classes, groups, id);
  if (error) throw new Error(error);
}

export async function createMasterData(type: MasterType, value: unknown) {
  const data = parseMaster(type, value);
  if (type === "classGroups") await assertClassGroupMembership(data);
  await assertUnique(
    type,
    String(data.name),
    undefined,
    typeof data.code === "string" ? data.code : undefined,
  );
  const db = getFirebaseAdminFirestore();
  const collection = db.collection(type);
  const documentId = toDocumentId(String(data.name));
  const ref =
    type === "sessions" || !documentId
      ? collection.doc()
      : collection.doc(documentId);
  if (type === "sessions") {
    await db.runTransaction(async (transaction) => {
      const current = await transaction.get(collection);
      const currentDocs = current.docs.filter(
        (doc) => doc.data().isCurrent === true,
      );
      const makeCurrent = data.isCurrent === true || currentDocs.length === 0;
      if (data.isCurrent === true || currentDocs.length === 0)
        currentDocs.forEach((doc) =>
          transaction.update(doc.ref, { isCurrent: false }),
        );
      else if (currentDocs.length > 1) {
        const keep =
          currentDocs.find((doc) => doc.data().isActive !== false) ||
          currentDocs[0];
        currentDocs
          .filter((doc) => doc.id !== keep.id)
          .forEach((doc) => transaction.update(doc.ref, { isCurrent: false }));
      }
      transaction.create(ref, {
        ...data,
        isCurrent: makeCurrent,
        createdAt: new Date().toISOString(),
      });
    });
  } else {
    await ref.create({ ...data, createdAt: new Date().toISOString() });
  }
  return ref.id;
}

export async function updateMasterData(
  type: MasterType,
  id: string,
  value: unknown,
) {
  const data = parseMaster(type, value);
  if (type === "classGroups")
    await assertClassGroupMembership(data, id);
  if (type === "classes" && data.isActive === false) {
    const groups = await getFirebaseAdminFirestore()
      .collection("classGroups")
      .get();
    const activeGroup = activeGroupForClass(
      groups.docs.map((group) => ({
        id: group.id,
        name: String(group.data().name || ""),
        classIds: Array.isArray(group.data().classIds)
          ? (group.data().classIds as string[])
          : [],
        isActive: group.data().isActive !== false,
      })),
      id,
    );
    if (activeGroup)
      throw new Error(
        "This class belongs to an active Class Group. Deactivate or edit the Class Group before deactivating this class.",
      );
  }
  await assertUnique(
    type,
    String(data.name),
    id,
    typeof data.code === "string" ? data.code : undefined,
  );
  const db = getFirebaseAdminFirestore();
  const collection = db.collection(type);
  const ref = collection.doc(id);
  if (type === "sessions") {
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(collection);
      const old = snapshot.docs.find((doc) => doc.id === id);
      const currentDocs = snapshot.docs.filter(
        (doc) => doc.id !== id && doc.data().isCurrent === true,
      );
      const requestedCurrent = data.isCurrent === true;
      const activeCurrent = currentDocs.filter(
        (doc) => doc.data().isActive !== false,
      );
      const candidates = snapshot.docs.filter(
        (doc) => doc.id !== id && doc.data().isActive !== false,
      );
      let makeThisCurrent = requestedCurrent;
      let nextCurrent = activeCurrent[0];
      if (requestedCurrent) {
        currentDocs.forEach((doc) =>
          transaction.update(doc.ref, { isCurrent: false }),
        );
      } else if (old?.data().isCurrent === true) {
        nextCurrent ||= candidates[0];
        if (!nextCurrent && data.isActive !== false) makeThisCurrent = true;
        else if (!nextCurrent)
          throw new Error(
            "Activate another session before deactivating the current session.",
          );
        else transaction.update(nextCurrent.ref, { isCurrent: true });
        currentDocs
          .filter((doc) => doc.id !== nextCurrent?.id)
          .forEach((doc) => transaction.update(doc.ref, { isCurrent: false }));
      } else if (!currentDocs.length) {
        nextCurrent = candidates[0];
        if (nextCurrent)
          transaction.update(nextCurrent.ref, { isCurrent: true });
        else if (data.isActive !== false) makeThisCurrent = true;
        else
          throw new Error("At least one active session must remain current.");
      } else {
        const keep = activeCurrent[0] || currentDocs[0];
        currentDocs
          .filter((doc) => doc.id !== keep?.id)
          .forEach((doc) => transaction.update(doc.ref, { isCurrent: false }));
        if (!activeCurrent.length && keep?.data().isActive === false) {
          const fallback = candidates[0];
          if (fallback) transaction.update(fallback.ref, { isCurrent: true });
          else if (data.isActive !== false) makeThisCurrent = true;
          else
            throw new Error("At least one active session must remain current.");
        }
      }
      transaction.set(
        ref,
        { ...data, isCurrent: makeThisCurrent },
        { merge: true },
      );
    });
  } else {
    await ref.set(data, { merge: true });
  }
}

export async function deleteMasterData(type: MasterType, id: string) {
  const db = getFirebaseAdminFirestore();
  const ref = db.collection(type).doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists)
    throw new Error("This master data item no longer exists.");
  const data = snapshot.data()!;
  const usages = await findMasterDataUsage(type, id, String(data.name || ""));
  if (usages.length) {
    const where = usages
      .slice(0, 5)
      .map((usage) => `${usage.collection}/${usage.id} (${usage.label})`)
      .join(", ");
    throw new Error(
      `This item is in use: ${where}${usages.length > 5 ? ` and ${usages.length - 5} more` : ""}. Deactivate it instead.`,
    );
  }
  if (type === "sessions" && data.isCurrent === true) {
    await db.runTransaction(async (transaction) => {
      const sessions = await transaction.get(db.collection("sessions"));
      const next = sessions.docs.find(
        (doc) => doc.id !== id && doc.data().isActive !== false,
      );
      if (!next)
        throw new Error(
          "Create and activate another session before deleting the current session.",
        );
      const activeCurrent = sessions.docs.find(
        (doc) =>
          doc.id !== id &&
          doc.data().isCurrent === true &&
          doc.data().isActive !== false,
      );
      sessions.docs
        .filter(
          (doc) =>
            doc.id !== id &&
            doc.data().isCurrent === true &&
            doc.id !== activeCurrent?.id,
        )
        .forEach((doc) => transaction.update(doc.ref, { isCurrent: false }));
      if (!activeCurrent) transaction.update(next.ref, { isCurrent: true });
      transaction.delete(ref);
    });
  } else {
    await ref.delete();
  }
}

export async function bulkCreateMasterData(
  type: MasterType,
  values: unknown[],
) {
  if (values.length > 500)
    throw new Error("Add no more than 500 items at a time.");
  const results: Array<{ name: string; ok: boolean; error?: string }> = [];
  for (const value of values) {
    try {
      await createMasterData(type, value);
      results.push({
        name: String((value as Record<string, unknown>)?.name || ""),
        ok: true,
      });
    } catch (error) {
      results.push({
        name: String((value as Record<string, unknown>)?.name || ""),
        ok: false,
        error: error instanceof Error ? error.message : "Could not add item.",
      });
    }
  }
  return results;
}

export function isMasterType(value: string): value is MasterType {
  return (masterTypes as readonly string[]).includes(value);
}
