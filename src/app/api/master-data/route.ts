import { NextRequest, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { isMasterType, listMasterData } from "@/lib/services/masterDataService";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  if (!type || !isMasterType(type))
    return NextResponse.json({ error: "Choose a valid master data type." }, { status: 400 });
  try {
    const getItems = unstable_cache(
      () => listMasterData(type, false),
      ["public-master-data", type],
      { revalidate: 300, tags: ["master-data"] },
    );
    const items = await getItems();
    return NextResponse.json({ items }, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=240" } });
  } catch {
    return NextResponse.json({ error: "Master data is temporarily unavailable." }, { status: 503 });
  }
}
