import { NextResponse } from "next/server";
import { getBookingAuthorities } from "@/lib/bookings/data";
import { listMasterData } from "@/lib/services/masterDataService";
import { getAcademicsData } from "@/lib/academics-data";

export const runtime = "nodejs";
export async function GET() {
  try {
    const [allAuthorities, departmentItems, academics] = await Promise.all([
      getBookingAuthorities(true),
      listMasterData("departments", false),
      getAcademicsData(),
    ]);
    const departments = departmentItems.map((item) => item.name);
    const teachers = new Map(academics.teachers.map((teacher) => [teacher.id, teacher]));
    const authorities = allAuthorities.filter((item) =>
      departments.includes(String(item.department ?? "")) &&
      (item.department?.trim().toLocaleLowerCase() !== "class teacher" ||
        Boolean(item.linkedTeacherId && teachers.has(item.linkedTeacherId))),
    );
    return NextResponse.json(
      {
        departments,
        authorities: authorities.map(
          ({ id, displayName, designation, department, linkedTeacherId, photoUrl, topics }) => {
            const teacher = linkedTeacherId ? teachers.get(linkedTeacherId) : undefined;
            return {
            id,
            displayName: teacher?.name ?? displayName,
            designation: teacher?.designation || designation,
            department,
            linkedTeacherId: linkedTeacherId ?? null,
            photoUrl: photoUrl ?? null,
            topics,
            };
          },
        ),
      },
      {
        headers: {
          "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Booking options are temporarily unavailable." },
      { status: 503 },
    );
  }
}
