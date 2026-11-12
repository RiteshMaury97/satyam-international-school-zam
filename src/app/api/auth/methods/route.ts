import { NextResponse } from "next/server";
import { getAdminSecuritySettings } from "@/lib/auth/settings";

export const runtime = "nodejs";
export async function GET() {
  const settings = await getAdminSecuritySettings();
  return NextResponse.json(
    { googleEnabled: settings.googleLoginEnabled },
    { headers: { "Cache-Control": "no-store" } },
  );
}
