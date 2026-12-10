<div align="center">
  <img src="public/sis-logo.png" alt="Satyam International School crest" width="150" />
  <h1>Satyam International School</h1>
  <p><strong>Nurturing Knowledge &bull; Building Character</strong></p>
  <p>Devi Dayal Marg, Lodipur, Zamania, Ghazipur, Uttar Pradesh 232329, India</p>
  <p>
    <a href="https://sischool.in">sischool.in</a> &middot;
    <a href="tel:+919125884343">+91 91258 84343</a> &middot;
    <a href="mailto:sischoolzam@gmail.com">sischoolzam@gmail.com</a>
  </p>
  <p><strong>CBSE Affiliation No.:</strong> 2134306 &nbsp;&middot;&nbsp; <strong>School Code:</strong> 72252 &nbsp;&middot;&nbsp; <strong>UDISE:</strong> 09651113316</p>
  <img src="public/img/schoolbuilding/satyam-school-building.jpeg" alt="Satyam International School campus building" width="900" />
</div>

## Project overview

A mobile first school website built with Next.js 15 App Router, strict TypeScript, Tailwind CSS, Firebase Authentication and Firestore, Firebase Admin SDK, ImageKit, Cloudflare Turnstile, Zod and React Hook Form.

## Project purpose

This project is the public website and content-management application for **Satyam International School in Lodipur, Zamania, Ghazipur, Uttar Pradesh**. It gives the school one maintained online place to share verified information, notices, learning resources and ways to contact the school. It also provides authorized staff with a secure admin panel for keeping that information current and handling incoming requests.

The site is intended to make routine school information easier to find without requiring families, students or applicants to contact the school for every update. It supports the school's communication and administrative workflows; it is not a replacement for in-person school services or any separate school, CRM, or transfer-certificate portal.

### Who the site is for

- **Prospective parents and families** can learn about the school, admissions, fees, facilities, curriculum, policies and how to contact the school or submit an admission enquiry.
- **Current students and families** can find school notices, calendars, timetables, CBSE resources, model papers, school information and complaint/contact channels.
- **Job applicants** can review open positions and submit an application with supporting documents.
- **School administrators and authorized staff** can manage public content, notices, resources, staff and academic data; review form submissions and community reviews; and manage users, permissions, notifications and reporting according to their assigned access.

### What the application provides

The public site includes school and admissions information, an online admission enquiry, general enquiries and parent/student complaint forms, public notices and calendars, academic and CBSE resources, teachers and staff information, school memories, community reviews, careers and job applications, privacy and disclosure pages, and optional links to external school services. The admin application provides authenticated content and operations tools for the workflows listed under [Content and admin workflows](#content-and-admin-workflows).

Form submissions are validated and protected on the server before they are stored. Public content is read through server loaders and filtered to published records; administrative changes use permission-checked server routes. Firestore rules deny direct browser writes. See [Firebase setup](#firebase-setup) and [SEO, accessibility and security](#seo-accessibility-and-security) for the trust boundaries and deployment requirements.

### Codebase map

- `src/app/` contains public routes, admin routes, API endpoints, metadata and sitemap/robots handlers.
- `src/components/` contains shared UI and page-level components, including the admin console and public forms.
- `src/features/` groups larger areas such as academics, careers, dashboards, school calendar, roles, users and CBSE resources.
- `src/lib/` contains Firebase access, data loaders, validation, formatting, email and other server/client utilities.
- `firestore.rules` defines the browser access policy for Firestore. Trusted server code uses Firebase Admin and must enforce its own authentication, authorization and input validation.

The project is built for the school and the people who use its website. Before publishing, school staff must review and replace the marked content placeholders listed in [School supplied content still required](#school-supplied-content-still-required) with accurate, school-approved information.

## Requirements

- Node.js 24.x (also configured in `package.json` for Vercel builds)
- npm 10 or later
- A Firebase project with Authentication and Firestore enabled
- An ImageKit account
- A Cloudflare Turnstile widget

## Local setup

```bash
npm install
cp .env.example .env.local
# Fill in the environment values below
npm run dev
```

Open `http://localhost:3000`. Restart the development server after changing environment variables.

## Environment variables

| Variable                            | Where it is used                                                                                 | Required                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| `NEXT_PUBLIC_FIREBASE_API_KEY`      | Firebase browser SDK                                                                             | Yes                                               |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`  | Firebase browser SDK                                                                             | Yes                                               |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`   | Firebase browser SDK                                                                             | Yes                                               |
| `FIREBASE_ADMIN_PROJECT_ID`         | Firebase Admin SDK                                                                               | Yes                                               |
| `FIREBASE_ADMIN_CLIENT_EMAIL`       | Firebase Admin service account                                                                   | Yes                                               |
| `FIREBASE_ADMIN_PRIVATE_KEY`        | Firebase Admin service account private key; preserve newlines or use `\n`                        | Yes                                               |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | ImageKit URL endpoint, such as `https://ik.imagekit.io/your_id`                                  | Yes                                               |
| `IMAGEKIT_PRIVATE_KEY`              | Server side ImageKit uploads and signed private downloads                                        | Yes; never expose to browsers                     |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`    | Turnstile browser widget                                                                         | Yes for forms and admin login                     |
| `TURNSTILE_SECRET_KEY`              | Server side Turnstile Siteverify                                                                 | Yes for forms and admin login                     |
| `NEXT_PUBLIC_TC_LOGIN_URL`          | Optional transfer certificate portal link on `/login`                                            | Optional                                          |
| `NEXT_PUBLIC_SITE_URL`              | Canonical URL for secure appointment links and email links                                       | Set to the deployed HTTPS site URL                |
| `NEXT_PUBLIC_CRM_LOGIN_URL`         | Optional school CRM link on `/login`                                                             | Optional                                          |
| `ANALYTICS_HASH_SECRET`             | Secret used to hash visitor identifiers                                                          | Recommended; keep stable                          |
| `NOTIFY_EMAIL`                      | Form notification recipient                                                                      | Yes if email notifications are required           |
| `SMTP_HOST`                         | SMTP server hostname                                                                             | Optional, required for email notifications        |
| `SMTP_PORT`                         | SMTP server port, usually `587`                                                                  | Optional, required for email notifications        |
| `SMTP_SECURE`                       | `true` for implicit TLS, otherwise `false`                                                       | Optional                                          |
| `SMTP_USER`                         | SMTP username                                                                                    | Optional, required for email notifications        |
| `SMTP_PASSWORD`                     | SMTP password or app password                                                                    | Optional, required for email notifications        |
| `SMTP_FROM`                         | Verified sender address                                                                          | Optional, required for email notifications        |
| `SCHOOL_NAME`                       | School name displayed in every generated email                                                   | Optional; defaults to Satyam International School |
| `SCHOOL_ADDRESS`                    | School postal address in generated email footers                                                 | Optional                                          |
| `SCHOOL_PHONE`                      | School contact phone in generated email footers                                                  | Optional                                          |
| `SCHOOL_EMAIL`                      | School contact email in generated email footers                                                  | Optional                                          |
| `SCHOOL_WEBSITE`                    | HTTPS school website in generated email footers                                                  | Optional                                          |
| `SCHOOL_TAGLINE`                    | Short school tagline beneath the email logo                                                      | Optional                                          |
| `SCHOOL_EMAIL_LOGO_URL`             | Public HTTPS logo URL; when unset, the school logo is attached inline from `public/sis-logo.png` | Optional                                          |
| `REVALIDATE_SECRET`                 | Bearer secret for on demand cache revalidation                                                   | Recommended                                       |
| `ADMIN_SEED_EMAIL`                  | One time first administrator bootstrap                                                           | Only while seeding                                |
| `ADMIN_SEED_PASSWORD`               | One time first administrator password                                                            | Only while seeding                                |

Never prefix private credentials with `NEXT_PUBLIC_`. Never commit `.env.local`, service account JSON, ImageKit secrets or Turnstile secrets.

## Firebase setup

1. Create a Firebase project and register a Web app.
2. Copy the Web app API key, Auth domain and Project ID into the three `NEXT_PUBLIC_FIREBASE_*` variables.
3. In Firebase Authentication, enable **Email/Password** and **Google** sign in. Add the deployed site domain to Firebase Authentication's authorized domains for Google popup sign in.
4. Create a Firestore database in production mode.
5. In Project settings, create a service account key. Put its project ID, client email and private key into `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL` and `FIREBASE_ADMIN_PRIVATE_KEY`. For `.env.local`, a multiline private key is accepted; escaped `\n` is also normalized by the server helper.
6. Deploy the checked in rules:

   ```bash
   firebase login
   firebase use YOUR_FIREBASE_PROJECT_ID
   firebase deploy --only firestore:rules
   ```

7. Assign the `admin: true` custom claim only to approved school administrators. The initial account created by `seed:admin` is also given `superadmin: true`. Both email/password and Google login are accepted only for users with administrator claims. Verify the rules in the Firebase console or Emulator Suite before production. Public reads are limited to published public content. Browser writes are denied. Form submissions, admin reads and content mutations use server routes with Firebase Admin SDK; Admin SDK operations bypass Firestore Security Rules and must remain protected by server authentication and validation.

### Administrator roles

- Sign in as a superadmin and open **Roles & access** in the admin console to create roles and choose their section permissions.
- Assign a role to an existing Firebase Authentication user by UID. The user must sign in again before their new administrator claim takes effect.
- Roles can grant access to the dashboard, submissions, pages, settings, news, uploads, gallery, documents and staff. Role assignment cannot grant superadmin status; that claim must be set through a trusted Firebase Admin process.
- Role definitions are stored in the server-only `adminRoles` Firestore collection. API routes check permissions server-side on every request. Existing administrators without a role keep their previous full access until a superadmin assigns a role.

### Firestore collections

- Public published content: `pages`, `news`, `gallery`, `documents`, `staff`, `disclosure`.
- Public site configuration: `settings` (currently readable by the public; store only non sensitive display settings here).
- Restricted submissions: `admissionEnquiries`, `generalEnquiries`, `parentComplaints`, `studentComplaints`.
- Restricted operational data: `admissionRateLimits`, `contactFormRateLimits`, `mediaAssets`.
- Appointment booking data: `bookings`, `bookingAuthorities`, `bookingSettings`, `bookingSlotLocks`, `bookingEmailLogs`, and hashed `bookingRateLimits`. These collections are server-only; browser access is denied by rules.

The rules deny client writes to all collections. Do not put passwords, private keys, student records or other confidential information in public content collections.

### Create the first administrator

1. Add Firebase Admin credentials to the local environment.
2. Set `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` to the intended administrator email and a strong, unique temporary password.
3. Run:

   ```bash
   npm run seed:admin
   ```

4. The script creates the Firebase Authentication user if it does not exist, updates the password if it already exists, and assigns the custom claim `admin: true`.
5. Remove `ADMIN_SEED_PASSWORD` from `.env.local` and from the hosting environment immediately after seeding. Do not leave the seed password configured in production.
6. Open `/admin/login`, sign in with that account, and confirm the admin dashboard loads. Additional administrators should be provisioned deliberately and assigned the `admin: true` custom claim through a trusted administrative process.

The admin session is an HTTP only, Secure, SameSite Strict cookie. The server verifies the Firebase session and the `admin` custom claim for protected admin pages and API routes. The middleware cookie presence check is only an early redirect; it is not the authorization boundary.

## ImageKit setup

1. Create an ImageKit account and configure its URL endpoint.
2. Set `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` and `IMAGEKIT_PRIVATE_KEY`. Keep the private key server side; browser uploads go through authenticated application APIs.
3. Public school images are uploaded as public assets. Career, admission and complaint documents are private and delivered through short lived signed links after administrator authorization.
4. Use uploaded ImageKit URLs and file paths when editing gallery albums, staff profiles, school page image slots and disclosure documents.
5. Copy any existing media and private document files into ImageKit and update their Firestore records before deploying. Records without ImageKit URLs will no longer load or download.

## Cloudflare Turnstile setup

1. In the Cloudflare dashboard, open Turnstile and create a widget for the production hostname `sischool.in` and any additional hostname used for preview deployments.
2. Choose the managed challenge mode unless the school's security requirements specify otherwise.
3. Copy the Site Key to `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and Secret Key to `TURNSTILE_SECRET_KEY`.
4. Add both values to the hosting environment. The site key is public; the secret key must remain server side.
5. The admission form, general enquiry form, parent complaint form, student complaint form and admin login all require a Turnstile token. Their API routes validate the token with Cloudflare Siteverify before continuing.
6. For local testing only, Cloudflare's always pass test keys are:
   - Site key: `1x00000000000000000000AA`
   - Secret key: `1x0000000000000000000000000000000AA`

Replace test keys with production keys before launch. A missing or invalid token must be rejected by the server even if a browser form is manipulated.

## Content and admin workflows

- `/admin` is the protected content console.
- **Pages** manages Firestore `pages` records used by About Us and School Info content pages.
- **Documents** manages ImageKit PDFs and metadata for timetables, model papers, syllabus and CBSE curriculum pages.
- **Staff** manages staff name, role, department, ImageKit photo, alt text and display order.
- **Timetables & Teachers** manages teacher profiles, subject and class references, weekly class schedules and exam schedules. Teacher photos use ImageKit; schedules store only Firestore IDs for linked teachers and subjects.
- **Gallery** manages published SIS Memories albums and photo metadata.
- Public content is filtered to published records and cached for up to one hour. The admin save flow calls the revalidation endpoint for the relevant content type.

To seed initial editable page templates after Firebase Admin is configured:

```bash
npm run seed:pages
```

The seed script is intended for initial page records. Review its output in Firestore before publishing the pages.

### Academic timetable system

The `teachers`, `subjects`, `classes`, `timetables` and `examTimetables` collections are the source of truth. Weekly periods reference teacher and subject document IDs; exam entries contain no teacher field. The public pages are `/timetable`, `/exam-timetable`, `/teachers` and `/teachers/[id]`. Admin access is granted through the **Academics** role permission. Firestore reads are public for these collections and direct writes require the Firebase `admin` claim; application writes additionally pass the server-side permission check. No composite indexes are required by the current collection reads and clash checks.

Teacher spreadsheet imports accept `.xlsx`, `.xls` and `.csv` files, with columns `name`, `email`, `phone`, `designation`, `qualification`, `experience` and `subjects`. Subject values are matched against existing subject names/codes or added when missing. Duplicate email/phone rows are flagged/skipped.

Manual verification checklist:

1. Add a teacher with an ImageKit photo, edit the profile, and confirm replacing the photo removes the previous ImageKit file.
2. Download the teacher template, import a spreadsheet with valid and invalid rows, and confirm row errors and duplicate handling before import.
3. Add subjects/classes, build a weekly timetable, and verify a teacher clash in another class/day/period is rejected; copy a day and confirm the target schedules.
4. Create, edit, delete, and duplicate half-yearly and annual exam schedules; confirm weekdays follow the selected dates and no teacher field appears.
5. Open `/timetable`, `/exam-timetable`, `/teachers`, and a teacher profile on desktop/mobile; verify linked names/subjects, empty states, responsive tables, and teacher-specific weekly periods.

## Forms and email notifications

Admission enquiries are stored in `admissionEnquiries`. General enquiries are stored in `generalEnquiries`, parent complaints in `parentComplaints`, and student complaints in `studentComplaints`. Server routes validate payloads with Zod, verify Turnstile, apply a Firestore based rate limit and store the submission. SMTP notification failures do not roll back a successfully stored enquiry.

Configure `NOTIFY_EMAIL` and the `SMTP_*` values if email notifications are required. All application-generated email uses the shared school branded template with the logo, message title/content, and school contact details. Set the `SCHOOL_*` variables to customize the details; `SCHOOL_EMAIL_LOGO_URL` accepts a public HTTPS image, while the default logo is embedded as an inline attachment. Use an SMTP provider and sender address authorized for the school's domain. Test delivery and spam handling before launch.

### Appointment bookings

Families can request an in-person or phone appointment at `/contact/book-appointment`. The server validates the selected authority and slot, applies Turnstile and hashed-IP/email throttling, and claims the slot in a Firestore transaction. Requesters receive a high-entropy, expiring manage link by email to view, cancel or reschedule; the raw token is never stored. Booking notification email failures are recorded and do not undo an accepted booking. Configure `NEXT_PUBLIC_SITE_URL`, Turnstile, SMTP and school contact details before enabling the route.

Administrators manage appointments at `/admin/bookings`. Access is separated into `bookings.*`, `bookingHosts.*`, and `bookingSettings.*`; the `meeting_host` role uses assigned-record scope and must be linked to a host authority UID. Configure verified contact emails and weekly availability before making an authority public. `npm run seed:booking-authorities` previews starter authorities; set `APPLY_BOOKING_AUTHORITIES=true` to apply. Seeded contacts intentionally have blank emails until verified in the admin module. The Vercel reminder endpoint runs hourly and requires `CRON_SECRET`. Booking retention can be configured; only completed and cancelled appointments are eligible for cleanup. Preview built-in role changes with `npm run migrate:admin-rbac` before applying. Deploy rules and indexes and run `npm run test:bookings`, `npm run test:rbac`, `npm run test:notifications`, and the Firestore rules emulator before release. See [booking operations checklist](docs/booking-manual-checklist.md).

## SEO, accessibility and security

- `src/app/sitemap.ts` generates the XML sitemap, including the configured public pages and published gallery album routes.
- `src/app/robots.ts` allows public pages and disallows `/admin` and `/api/`.
- Public routes provide canonical URLs, unique titles and descriptions, Open Graph and Twitter metadata. The homepage emits School and FAQ JSON LD structured data. The generated Open Graph image is served from `/opengraph-image`.
- `next.config.ts` sets Content Security Policy, HSTS, frame and content type protections, Referrer Policy and Permissions Policy. CSP explicitly permits `challenges.cloudflare.com` and the configured ImageKit endpoint, along with the Firebase endpoints used by the client SDK.
- Admin session cookies are `HttpOnly`, `Secure`, `SameSite=Strict` and path scoped to `/`.
- `firestore.rules` denies browser writes and restricts submission reads to admin authenticated clients. Server routes use Firebase Admin and must keep their own authorization checks.
- The site uses a fixed light theme and includes a skip link, visible keyboard focus, semantic landmarks, responsive navigation and reduced motion CSS.

Before production, run the manual test matrix in the release checklist below using the actual production domain and credentials. Do not treat static source checks as a substitute for browser testing.

## Deploy to Vercel (recommended)

1. Push the project to a Git repository and import it in Vercel. The checked in `vercel.json` selects the Next.js framework; keep the project root at the repository root and use the detected Next.js build settings.
2. Add the production values from `.env.example` under Vercel Project Settings > Environment Variables. Set public Firebase and Turnstile site keys as well as server-only Firebase Admin, ImageKit, Turnstile, and revalidation secrets. Add `NEXT_PUBLIC_TC_LOGIN_URL` and `NEXT_PUBLIC_CRM_LOGIN_URL` only if those destinations are ready. Add variables to Preview and Production as appropriate; `NEXT_PUBLIC_*` values are embedded during the build, so redeploy after changing them.
3. Use the Firebase production project and ImageKit account. Include the Vercel production and preview hostnames in the Turnstile widget while testing those deployments.
4. Add the school domain in Vercel's Domains settings and apply the DNS records Vercel provides. Confirm that the canonical URL and metadata use the intended production domain before launch.
5. Deploy Firestore rules with the Firebase CLI before enabling public forms.
6. Let Vercel run the production build using Node.js 24.x. Fix any build or type errors shown in the deployment log.
7. After deployment, check the homepage, `/robots.txt`, `/sitemap.xml`, Open Graph image, forms, admin login, ImageKit uploads and visitor analytics on the deployed URL.
8. Seed the first administrator from a trusted local environment or protected deployment job. Remove `ADMIN_SEED_PASSWORD` from Vercel immediately after seeding, then redeploy.
   For a Firebase App Hosting deployment instead, connect the repository to Firebase App Hosting, configure the same environment values as App Hosting backend secrets or environment variables, set the production domain and Turnstile hostname, and run the same Firestore rules deployment and post deployment checks. Never put Firebase Admin or ImageKit secrets in client build variables.

## Release checklist

Run these checks against a production preview with valid Firebase, ImageKit, SMTP and Turnstile credentials:

- [ ] Every desktop and mobile navigation link resolves to the intended page.
- [ ] Admission form accepts valid data with a valid Turnstile token.
- [ ] Admission form rejects missing, expired and invalid Turnstile tokens.
- [ ] General enquiry, parent complaint and student complaint forms accept valid submissions and reject invalid Turnstile tokens.
- [ ] Appointment booking lists only active public authorities and free slots; verify India timezone dates, lead time, blackouts, per-day limits and simultaneous requests for one slot.
- [ ] Booking submission rejects invalid Turnstile, honeypot, malformed data and throttled requests; confirm raw IP and manage tokens are not stored.
- [ ] Requester manage links work; invalid or expired links return a generic response; cancellation and rescheduling honor the cutoff and notify requester and authority.
- [ ] Admin booking permissions, assignment scope, status transitions, notes, email logs, export, authority settings and retention cleanup match each role.
- [ ] Reminder cron rejects missing/wrong `CRON_SECRET`, sends each eligible reminder once, and records delivery failures.
- [ ] Admin login rejects invalid Turnstile tokens and non admin accounts.
- [ ] No horizontal overflow at 390 CSS pixels and at 320 CSS pixels.
- [ ] Keyboard only navigation reaches every link, menu, form field, button and dialog control in a logical order; focus is visible.
- [ ] Reduced motion is respected with the operating system preference enabled.
- [ ] The fixed light theme is checked on the homepage, forms, document lists, staff directory, disclosure page and admin login.
- [ ] Print preview for Mandatory Public Disclosure is readable and omits site navigation and footer.
- [ ] Firestore rules are deployed and verified with unauthenticated, authenticated non admin and admin test identities.
- [ ] Check mobile Lighthouse Performance, Accessibility and SEO. Target 90 or higher in each category; record the tested URL, date, device profile and report before release.

## Available commands

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm run seed:pages
npm run seed:admin
```

## School supplied content still required

Replace every marked `{{...}}` value and every empty content slot with school approved information before final publication. The current placeholders are:

### Homepage and brand assets

- `{{School building photograph}}` and the official school logo or brand asset.

### About Us pages

- About School: `{{School introduction}}`, `{{School vision}}`, `{{School mission}}`, `{{School approach to learning}}`.
- Director’s desk: `{{Director’s message}}`, `{{Director’s vision and priorities}}`, plus the approved director portrait.
- General Instruction: `{{General instructions introduction}}`, `{{Attendance and punctuality instructions}}`, `{{Student conduct instructions}}`, `{{Parent communication instructions}}`.
- Principal Desk: `{{Principal’s message}}`, `{{Principal’s academic vision}}`, `{{Principal’s message to students and parents}}`, plus the approved principal portrait.
- Special Features: `{{Learning environment details}}`, `{{Academic features}}`, `{{Co curricular activities details}}`, `{{Student support features}}`.

### Admission and School Info pages

- Admission Procedure: `{{Dates to be confirmed by the school}}`, `{{Class wise eligibility to be confirmed by the school}}`, `{{Class wise eligibility to be confirmed}}`, `{{Admission step to be confirmed}}`, `{{Admission step to be confirmed by the school}}`, `{{Details and dates to be confirmed by the school}}`, `{{Details to be confirmed by the school}}`, `{{Documents required for admission to be confirmed by the school}}`, and `{{Required documents to be confirmed by the school}}`.
- Mode of Admission: `{{Eligibility to be confirmed}}`, `{{Class wise criteria to be confirmed by the school}}`, `{{Admission process to be confirmed}}`, and `{{Process details to be confirmed by the school}}`.
- Academic System: `{{School to confirm}}` for any missing school approved details.
- Co – Curricular Activities: `{{Activity to be confirmed}}`, `{{Activity details to be confirmed by the school}}`, and each `{{ImageKit image to be added}}` slot.
- School Uniform: `{{Boys uniform details to be confirmed by the school}}`, `{{Girls uniform details to be confirmed by the school}}`, and approved boys’ and girls’ uniform photographs. The page renderer also marks missing uniform copy as `{{Uniform details to be confirmed by the school}}`.
- Fill any other page specific `{{Details to be confirmed by the school}}` values with approved copy.

### Documents and staff

- Upload the confirmed Class Time Table, Model Papers, Annual Exam Time Table, Half Yearly Time Table, SiS syllabus PDFs for 2025-26, 2024-25, 2023-24 and 2022-23, and CBSE Class 9 and Class 10 curriculum PDFs.
- Add each staff member’s confirmed name, role, department, ImageKit photograph and accurate image alt text. Do not publish sample or invented staff identities.

### Mandatory Public Disclosure

- Fill every `{{Information to be provided by the school}}` and `{{Disclosure item title to be provided}}` field with verified information.
- Supply the official `{{Last updated date to be provided by the school}}` and each `{{Document not provided}}` PDF link.
- Supply confirmed teaching staff `{{Designation to be provided}}`, `{{Qualification to be provided}}` and `{{Experience to be provided}}` values.
- Provide all official general information, certificates, affiliation details, results and academic data, teaching staff details, and school infrastructure figures. Do not estimate or infer statutory disclosure values.

### Legal, contact and operational details

- `{{Full privacy policy}}`, including the data controller contact, purposes, lawful basis or consent process, retention periods, data rights, grievance contact and child data handling details approved by the school.
- Confirm that the primary phone number supports WhatsApp before using the WhatsApp contact link.
- Confirm the production deployment provider and domain DNS ownership before launch. Vercel is the documented primary deployment path; Firebase App Hosting is included as an alternative.
