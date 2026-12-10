import { NextResponse } from "next/server";
import { getBookingAuthorities } from "@/lib/bookings/data";
import { listMasterData } from "@/lib/services/masterDataService";

export const runtime = "nodejs";
export async function GET() {
  try {
    const [allAuthorities, departmentItems] = await Promise.all([
      getBookingAuthorities(true),
      listMasterData("departments", false),
    ]);
    const departments = departmentItems.map((item) => item.name);
    const authorities = allAuthorities.filter((item) =>
      departments.includes(String(item.department ?? "")),
    );
    return NextResponse.json(
      {
        departments,
        authorities: authorities.map(
          ({ id, displayName, designation, department, photoUrl, topics }) => ({
            id,
            displayName,
            designation,
            department,
            photoUrl: photoUrl ?? null,
            topics,
          }),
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
