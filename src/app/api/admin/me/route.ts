import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function GET() {
  const admin = await verifyAdminSession();
  if (!admin)
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  return NextResponse.json({ admin });
}
