import { NextResponse } from "next/server";
import { getBookingAuthorities } from "@/lib/bookings/data";

export const runtime = "nodejs";
export async function GET() {
  try {
    const authorities = await getBookingAuthorities(true);
    return NextResponse.json(
      {
        authorities: authorities.map(
          ({ id, displayName, designation, department, photoUrl, topics }) => ({
            id,
            displayName,
            designation,
            department: department || designation,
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
