import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { analyticsVisitSchema } from "@/lib/validation/api-inputs";
import {
  browserFamily,
  normalizePublicPagePath,
  normalizeTrackedPath,
  recordVisitorPageView,
  recordUntrackedPublicPageView,
} from "@/lib/visitor-analytics";

export const runtime = "nodejs";

function clientAddress(request: NextRequest): string | null {
  const forwardedAddress = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const address = forwardedAddress || request.headers.get("x-real-ip")?.trim();
  if (!address || address.length > 64 || isIP(address) === 0) return null;
  return address.toLowerCase().replace(/^::ffff:/, "");
}

function sameSiteRequest(request: NextRequest): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const expectedHost =
      request.headers.get("x-forwarded-host") || new URL(request.url).host;
    return new URL(origin).host.toLowerCase() === expectedHost.toLowerCase();
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const responseHeaders = { "Cache-Control": "no-store, max-age=0" };
  if (request.headers.get("x-sis-analytics-consent") !== "true") {
    return NextResponse.json(
      { error: "Analytics consent is required." },
      { status: 403, headers: responseHeaders },
    );
  }
  if (!sameSiteRequest(request)) {
    return NextResponse.json(
      { error: "Request rejected." },
      { status: 403, headers: responseHeaders },
    );
  }
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .includes("application/json")
  ) {
    return NextResponse.json(
      { error: "Unsupported content type." },
      { status: 415, headers: responseHeaders },
    );
  }
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 1024) {
      return NextResponse.json(
        { error: "Request is too large." },
        { status: 413, headers: responseHeaders },
      );
    }
    const rawBody = await request.text();
    if (rawBody.length > 1024) {
      return NextResponse.json(
        { error: "Request is too large." },
        { status: 413, headers: responseHeaders },
      );
    }
    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Invalid request." },
        { status: 400, headers: responseHeaders },
      );
    }
    const parsed = analyticsVisitSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json(
        { error: "Invalid analytics event." },
        { status: 400, headers: responseHeaders },
      );
    const path = normalizeTrackedPath(parsed.data.path);
    if (path) {
      const stats = await recordVisitorPageView(
        path,
        clientAddress(request),
        browserFamily(request.headers.get("user-agent") || ""),
      );
      return NextResponse.json(stats, { headers: responseHeaders });
    }
    if (!normalizePublicPagePath(parsed.data.path))
      return new NextResponse(null, { status: 204, headers: responseHeaders });
    const allPageViews = await recordUntrackedPublicPageView();
    return NextResponse.json({ allPageViews }, { headers: responseHeaders });
  } catch {
    return NextResponse.json(
      { error: "Visitor statistics are temporarily unavailable." },
      { status: 503, headers: responseHeaders },
    );
  }
}
