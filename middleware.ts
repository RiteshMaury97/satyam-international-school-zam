import { NextRequest, NextResponse } from "next/server";

function trustedOrigins(): Set<string> {
  const configured = [
    process.env.NEXT_PUBLIC_SITE_URL,
    "https://sischool.in",
    "https://www.sischool.in",
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    ...(process.env.NODE_ENV !== "production"
      ? ["http://localhost:3000", "http://127.0.0.1:3000"]
      : []),
  ];
  return new Set(
    configured.flatMap((value) => {
      if (!value) return [];
      try {
        return [new URL(value).origin];
      } catch {
        return [];
      }
    }),
  );
}

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (
    /\/(?:\.env|\.git|wp-admin|wp-login\.php|phpmyadmin)(?:\/|$)/i.test(path)
  ) {
    return new NextResponse(null, { status: 404 });
  }

  const isApi = path.startsWith("/api/");
  const isAdminApi = path.startsWith("/api/admin/");
  const isUnsafeMethod = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  if (isApi && isUnsafeMethod) {
    const contentType =
      request.headers.get("content-type")?.toLowerCase() ?? "";
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    const maxLength = contentType.includes("multipart/form-data")
      ? 40 * 1024 * 1024
      : 100 * 1024;
    if (contentLength > maxLength) {
      return NextResponse.json(
        { error: "Request is too large." },
        { status: 413 },
      );
    }
  }
  if (isApi && isUnsafeMethod) {
    const origin = request.headers.get("origin");
    if (origin) {
      try {
        if (!trustedOrigins().has(new URL(origin).origin)) {
          return NextResponse.json(
            { error: "Request rejected." },
            { status: 403 },
          );
        }
      } catch {
        return NextResponse.json(
          { error: "Request rejected." },
          { status: 403 },
        );
      }
    } else if (isAdminApi) {
      return NextResponse.json({ error: "Request rejected." }, { status: 403 });
    }
  }

  const requestId = crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-request-id", requestId);
  const continueResponse = () => {
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    response.headers.set("x-request-id", requestId);
    return response;
  };

  if (isApi) return continueResponse();
  if (
    path === "/admin/login" ||
    path === "/admin/set-password" ||
    path === "/admin/forgot-password"
  )
    return continueResponse();

  const hasSession = Boolean(
    request.cookies.get("__Host-sis_admin_session")?.value &&
    request.cookies.get("__Host-sis_admin_session_id")?.value,
  );
  if (!hasSession) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  return continueResponse();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
