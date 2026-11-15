import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV !== "production";
const imageKitEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim();
const imageKitOrigin = (() => {
  if (!imageKitEndpoint) return " https://ik.imagekit.io";
  try {
    const parsed = new URL(imageKitEndpoint);
    return parsed.protocol === "https:"
      ? ` ${parsed.origin}`
      : " https://ik.imagekit.io";
  } catch {
    return " https://ik.imagekit.io";
  }
})();
const imageKitHostname = (() => {
  if (!imageKitEndpoint) return "ik.imagekit.io";
  try {
    return new URL(imageKitEndpoint).hostname;
  } catch {
    return "ik.imagekit.io";
  }
})();
const firebaseAuthDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim();
const firebaseAuthOrigin = (() => {
  if (!firebaseAuthDomain) return "";
  try {
    const parsed = new URL(
      firebaseAuthDomain.includes("://")
        ? firebaseAuthDomain
        : `https://${firebaseAuthDomain}`,
    );
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? ` ${parsed.origin}`
      : "";
  } catch {
    return "";
  }
})();
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com https://accounts.google.com https://apis.google.com https://www.googletagmanager.com https://www.instagram.com https://platform.twitter.com${firebaseAuthOrigin}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${imageKitOrigin} https://www.gstatic.com https://i.ytimg.com`,
  "font-src 'self' data: https://fonts.gstatic.com",
  `connect-src 'self' https://challenges.cloudflare.com https://accounts.google.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com https://firebaseappcheck.googleapis.com https://firebase.googleapis.com https://firebaseinstallations.googleapis.com https://www.googleapis.com https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com${firebaseAuthOrigin}`,
  `frame-src 'self' https://challenges.cloudflare.com https://accounts.google.com https://apis.google.com https://www.google.com https://www.youtube-nocookie.com https://www.facebook.com https://www.instagram.com https://www.linkedin.com${firebaseAuthOrigin}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDevelopment ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self)",
  },
  { key: "Cross-Origin-Resource-Policy", value: "same-site" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  distDir: isDevelopment ? "next-dev" : ".next",
  images: {
    remotePatterns: [{ protocol: "https", hostname: imageKitHostname }],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // Retired admin aliases. Keep these direct to their canonical pages.
      {
        source: "/admin/user-roles",
        destination: "/admin/users",
        permanent: true,
      },
      {
        source: "/admin/master-data/roles",
        destination: "/admin/roles",
        permanent: true,
      },
      {
        source: "/admin/careers/applications",
        destination: "/admin/careers?tab=applications",
        permanent: true,
      },
      // Canonicalize duplicate public pages and the two approved slug renames.
      {
        source: "/school-info/class-time-table",
        destination: "/timetable",
        permanent: true,
      },
      {
        source: "/school-info/annual-exam-time-table",
        destination: "/exam-timetable",
        permanent: true,
      },
      {
        source: "/school-info/half-yearly-time-table",
        destination: "/exam-timetable",
        permanent: true,
      },
      {
        source: "/school-info/mandatory-public-disclosure",
        destination: "/mandatory-public-disclosure",
        permanent: true,
      },
      {
        source: "/leadership/co-ordinator",
        destination: "/leadership/coordinator",
        permanent: true,
      },
      {
        source: "/contact/students-complaint-box",
        destination: "/contact/student-complaint-box",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
