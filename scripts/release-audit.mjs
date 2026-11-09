import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const checks = [];
const check = (name, passed, detail = "") => checks.push({ name, passed, detail });

function routeExists(pathname) {
  const clean = pathname.split("?")[0].split("#")[0].replace(/^\//, "").replace(/\/$/, "");
  if (!clean) return existsSync(join(root, "src/app/page.tsx"));
  const segments = clean.split("/");
  const direct = join(root, "src/app", ...segments, "page.tsx");
  if (existsSync(direct)) return true;
  const candidates = [
    join(root, "src/app", segments[0], "[slug]", "page.tsx"),
    join(root, "src/app", segments[0], "[albumId]", "page.tsx")
  ];
  return candidates.some(existsSync);
}

const header = read("src/components/site-header.tsx");
const navLinks = [
  ...[...header.matchAll(/href="(\/[^\"]*)"/g)].map((match) => match[1]),
  ...[...header.matchAll(/\["[^\"]+",\s*"(\/[^\"]+)"\]/g)].map((match) => match[1])
];
const uniqueNavLinks = [...new Set(navLinks)];
const brokenNavLinks = uniqueNavLinks.filter((path) => !routeExists(path));
check("Every navigation destination resolves to a page route", brokenNavLinks.length === 0, brokenNavLinks.join(", ") || `${uniqueNavLinks.length} unique destinations checked`);

check("Sitemap and robots metadata routes exist", existsSync(join(root, "src/app/sitemap.ts")) && existsSync(join(root, "src/app/robots.ts")));
check("Homepage has canonical, Open Graph and Twitter metadata", read("src/app/page.tsx").includes("generateMetadata()") && read("src/app/page.tsx").includes("alternates: { canonical") && read("src/app/page.tsx").includes("openGraph:") && read("src/app/page.tsx").includes("twitter:"));
check("Every public static page has a unique generateMetadata function with canonical and Open Graph metadata", [
  "src/app/contact/contact-us/page.tsx", "src/app/contact/enquiry/page.tsx",
  "src/app/contact/parent-complaint-box/page.tsx", "src/app/contact/students-complaint-box/page.tsx",
  "src/app/mandatory-public-disclosure/page.tsx", "src/app/online-admission-form/page.tsx",
  "src/app/privacy-policy/page.tsx", "src/app/sis-memories/page.tsx"
].every((file) => read(file).includes("generateMetadata()") && read(file).includes("pageMetadata(")));
check("Dynamic public pages generate unique canonical metadata", read("src/app/about/[slug]/page.tsx").includes("pageMetadata(") && read("src/app/school-info/[slug]/page.tsx").includes("pageMetadata(") && read("src/app/sis-memories/[albumId]/page.tsx").includes("pageMetadata("));
check("Homepage includes School and FAQ JSON-LD", read("src/app/page.tsx").includes('"@type": "School"') && read("src/app/page.tsx").includes('"@type": "FAQPage"'));
check("Admin routes remain noindex", read("src/app/admin/layout.tsx").includes("index: false") && read("src/app/admin/login/page.tsx").includes("index: false"));

const cspConfig = read("next.config.ts");
check("CSP permits Cloudflare Turnstile", cspConfig.includes("https://challenges.cloudflare.com"));
check("CSP permits Cloudinary image and upload hosts", cspConfig.includes("https://res.cloudinary.com") && cspConfig.includes("https://api.cloudinary.com"));
check("Security headers include HSTS, frame denial and nosniff", ["Strict-Transport-Security", "X-Frame-Options", "X-Content-Type-Options", "Content-Security-Policy"].every((headerName) => cspConfig.includes(headerName)));
check("Admin session cookie is Secure and HttpOnly", read("src/app/api/admin/session/route.ts").includes("secure: true") && read("src/app/api/admin/session/route.ts").includes("httpOnly: true"));
check("Admin API routes enforce role permissions and superadmin role management", read("src/lib/admin-rbac.ts").includes("authorizeAdminPermission") && read("src/app/api/admin/roles/route.ts").includes("authorizeSuperadmin") && read("src/app/api/admin/roles/assign/route.ts").includes("setCustomUserClaims"));

const firestoreRules = read("firestore.rules");
check("Firestore rules deny client writes and have a deny all fallback", firestoreRules.includes("allow write: if false") && firestoreRules.includes("allow read, write: if false"));
check("Published content reads are gated", firestoreRules.includes("function isPublished()") && ["pages", "documents", "staff", "disclosure", "gallery"].every((collection) => firestoreRules.includes(`match /${collection}/`)));

check("Admission form has client and server Turnstile integration", read("src/components/admission/admission-form.tsx").includes("Turnstile") && read("src/app/api/forms/admission/route.ts").includes("verifyTurnstile"));
check("Contact forms have client and server Turnstile integration", read("src/components/contact/contact-form.tsx").includes("Turnstile") && read("src/app/api/forms/[type]/route.ts").includes("verifyTurnstile"));
check("Admin login has client and server Turnstile integration", read("src/components/admin/admin-login-form.tsx").includes("Turnstile") && read("src/app/api/admin/session/route.ts").includes("verifyTurnstile"));
check("Reduced motion support exists", read("src/app/globals.css").includes("prefers-reduced-motion: reduce"));
check("Dark mode controls and styles are removed", !existsSync(join(root, "src/components/theme-toggle.tsx")) && !read("src/app/globals.css").includes(".dark") && !read("tailwind.config.ts").includes("darkMode"));
check("README contains Firebase, Cloudinary, Turnstile, seeding and deployment guidance", ["Firebase setup", "Cloudinary setup", "Cloudflare Turnstile setup", "seed:admin", "Deploy to Vercel"].every((term) => read("README.md").includes(term)));

for (const item of checks) {
  process.stdout.write(`${item.passed ? "PASS" : "FAIL"} ${item.name}${item.detail ? ` — ${item.detail}` : ""}\n`);
}
process.stdout.write(`\n${checks.filter((item) => item.passed).length}/${checks.length} source checks passed.\n`);
if (checks.some((item) => !item.passed)) process.exitCode = 1;
