import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";

export const runtime = "nodejs";

export async function GET() {
  const admin = await verifyAdminSession();
  if (!admin)
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  const access = await getAdminAccess(admin);
  return NextResponse.json({ admin, permissions: access.permissions, superadmin: access.superadmin });
}
