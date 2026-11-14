import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { auditAdminAction } from "@/lib/admin-audit";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { hasCertificatePortalCredentials } from "@/lib/certificate-portal/firebase";
import {
  certificatePortalCacheTag,
  getCertificatePortalStats,
} from "@/features/certificate-portal/stats";

export const dynamic = "force-dynamic";

function portalAdminUrl(): string {
  const configured = process.env.CERT_PORTAL_ADMIN_URL;
  if (!configured) return "https://tc.sischool.in/admin";
  try {
    const url = new URL(configured);
    return url.protocol === "https:"
      ? url.toString()
      : "https://tc.sischool.in/admin";
  } catch {
    return "https://tc.sischool.in/admin";
  }
}

async function authorize() {
  const session = await verifyAdminSession();
  if (!session)
    return {
      response: NextResponse.json(
        { error: "Session expired." },
        { status: 401 },
      ),
    };
  const access = await getAdminAccess(session);
  if (!access.permissions.includes("certificatePortal.view"))
    return {
      response: NextResponse.json({ error: "Forbidden." }, { status: 403 }),
    };
  if (!hasCertificatePortalCredentials() && !access.superadmin)
    return {
      response: NextResponse.json({ error: "Not found." }, { status: 404 }),
    };
  return { session, access };
}

export async function GET(request: NextRequest) {
  const authorization = await authorize();
  if ("response" in authorization) return authorization.response;
  const stats = await getCertificatePortalStats();
  if (request.nextUrl.searchParams.get("format") === "csv") {
    if (stats.status !== "available")
      return NextResponse.json(
        { error: "Certificate portal data is unavailable." },
        { status: 503 },
      );
    const rows = [
      "Session,Certificates,Downloads",
      ...stats.certificatesBySession.map((item) =>
        [item.session, item.certificates, item.downloads]
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(","),
      ),
    ].join("\r\n");
    await auditAdminAction(
      authorization.session,
      "certificate_portal.csv_exported",
      "certificate-portal",
      {
        rows: stats.certificatesBySession.length,
      },
    );
    return new NextResponse(rows, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          "attachment; filename=certificate-portal-analytics.csv",
        "Cache-Control": "private, no-store",
      },
    });
  }
  return NextResponse.json(
    { stats, adminUrl: portalAdminUrl() },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function POST() {
  const authorization = await authorize();
  if ("response" in authorization) return authorization.response;
  revalidateTag(certificatePortalCacheTag);
  await auditAdminAction(
    authorization.session,
    "certificate_portal.cache_refreshed",
    "certificate-portal",
  );
  const stats = await getCertificatePortalStats();
  return NextResponse.json(
    { stats, adminUrl: portalAdminUrl() },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
