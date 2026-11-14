import { NextResponse } from "next/server";
import { getNavigationPromotionData } from "@/features/navigation/server/promotions";

export async function GET() {
  const data = await getNavigationPromotionData();
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
    },
  });
}
