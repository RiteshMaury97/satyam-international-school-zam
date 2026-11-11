import "server-only";
import { unstable_cache } from "next/cache";
import type { QuerySnapshot } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import type {
  ExamTimetable,
  SchoolClass,
  Subject,
  Teacher,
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
      teachers: rows<Teacher>(teachers),
      subjects: rows<Subject>(subjects),
      classes: rows<SchoolClass>(classes),
      timetables: rows<WeeklyTimetable>(timetables),
      examTimetables: rows<ExamTimetable>(examTimetables),
    };
  },
  ["school-academics-data"],
  { revalidate: 300, tags: ["school-academics"] },
);
