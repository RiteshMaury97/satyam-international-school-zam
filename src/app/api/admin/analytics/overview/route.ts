import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { loadOverview } from "@/features/dashboard/analytics";

export async function GET() {
  const session = await verifyAdminSession();
  if (!session)
    return NextResponse.json(
      { error: "Your administrator session has expired." },
      { status: 401 },
    );
  try {
    const report = await loadOverview(session);
    return NextResponse.json(report, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Dashboard overview could not be loaded:", error);
    return NextResponse.json(
      { error: "Dashboard overview could not be loaded." },
      { status: 500 },
    );
  }
}
