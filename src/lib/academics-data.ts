import "server-only";
import { unstable_cache } from "next/cache";
import type { QuerySnapshot } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import type {
  ExamTimetable,
  PublicTeacher,
  SchoolClass,
  Subject,
  WeeklyTimetable,
} from "@/features/academics/schema";

function rows<T>(snapshot: QuerySnapshot): T[] {
  const serialize = (value: unknown): unknown => {
    if (value instanceof Date) return value.toISOString();
    if (
      typeof value === "object" &&
      value !== null &&
      "toDate" in value &&
      typeof value.toDate === "function"
    )
      return (value.toDate() as Date).toISOString();
    if (Array.isArray(value)) return value.map(serialize);
    if (typeof value === "object" && value !== null)
      return Object.fromEntries(
        Object.entries(value).map(([key, child]) => [key, serialize(child)]),
      );
    return value;
  };
  return snapshot.docs.map(
    (doc) => serialize({ id: doc.id, ...doc.data() }) as T,
  );
}

export const getAcademicsData = unstable_cache(
  async () => {
    const db = getFirebaseAdminFirestore();
    const [teachers, subjects, classes, timetables, examTimetables] =
      await Promise.all([
        db.collection("teachers").where("isActive", "==", true).get(),
        db.collection("subjects").get(),
        db.collection("classes").orderBy("order").get(),
        db.collection("timetables").get(),
        db.collection("examTimetables").get(),
      ]);
    return {
      teachers: teachers.docs.map((doc) => {
        const teacher = doc.data();
        return {
          id: doc.id,
          name: String(teacher.name ?? ""),
          designation: String(teacher.designation ?? ""),
          photoUrl: String(teacher.photoUrl ?? ""),
          qualification: String(teacher.qualification ?? ""),
          experience: String(teacher.experience ?? ""),
          email: String(teacher.email ?? ""),
          subjectIds: Array.isArray(teacher.subjectIds)
            ? teacher.subjectIds.map(String)
            : [],
        } satisfies PublicTeacher;
      }),
      subjects: subjects.docs.map((doc) => ({
        id: doc.id,
        name: String(doc.get("name") ?? ""),
        code: String(doc.get("code") ?? ""),
        isActive: doc.get("isActive") !== false,
        order: Number(doc.get("order") ?? 0),
      })) as Subject[],
      classes: classes.docs.map((doc) => ({
        id: doc.id,
        name: String(doc.get("name") ?? ""),
        section: String(doc.get("section") ?? ""),
        order: Number(doc.get("order") ?? 0),
      })) as SchoolClass[],
      timetables: rows<WeeklyTimetable>(timetables),
      examTimetables: rows<ExamTimetable>(examTimetables),
    };
  },
  ["school-academics-data"],
  { revalidate: 300, tags: ["school-academics"] },
);
