# Unused Files Audit Report

Audit date: 2026-11-14. Scope: Next.js App Router source, admin UI, APIs, scripts, tests, and public assets. **Report only:** no project code or config files were changed. Existing working tree was already dirty at audit start; see the note near the end.

## Summary

“Reported candidates” below are files that may be unused after manual checking. The C export section lists unused-export suggestions inside otherwise-used modules and does not add those modules to the unused-file count. Manual scripts/tests and duplicate assets are documented separately and are not counted as unused files.

| Category | Candidate count | Candidate size (KB) | Confidence / disposition |
|---|---:|---:|---|
| A. Frontend components and utilities | 7 | 2.7 | 7 HIGH |
| B. Admin components, pages, tabs | 0 | 0 | No verified candidates |
| C. Library/server files | 1 | 0.1 | 1 HIGH; plus export suggestions below |
| D. API routes | 4 | 5.8 | 4 LOW; needs caller confirmation |
| E. Unlinked routes | 1 | 0.9 | 1 LOW |
| F. Public assets | 12 | 1,777.2 | 12 LOW; external/CMS use possible |
| G. npm packages | 1 | n/a | 1 HIGH candidate (`@imagekit/next`) |
| **Unused file candidates (A–F)** | **25** | **1,786.7** | **8 HIGH files; 17 LOW files** |
| H. Manual scripts and tests (excluded) | 9 | n/a | Preserve; maintenance/test artifacts |
| I. Exact duplicate asset pairs (excluded) | 1 pair | 192.9 potentially redundant | Confirm which URL paths are needed |
| J. Empty files/folders | 0 | 0 | None detected |

High-confidence file candidates total **8 files / approximately 2.8 KB**. Sizes are rounded to 0.1 KB; directory/barrel files may round to 0.0 KB.

## A. Unused frontend components and utilities

HIGH means repository-wide import/reference scan found no consumer, dynamic import, or used barrel. Components used by the dashboard are imported directly; their unused `index.ts` barrel files do not make the components themselves unused.

| File path | Size (KB) | Last git commit | Confidence | Evidence |
|---|---:|---|---|---|
| `src/components/shared/form/FormStatus/FormStatus.tsx` | 0.5 | 2026-11-11 | HIGH (chain) | No consumer found; only `FormStatus/index.ts` re-exports it, and that barrel has no consumer. Root of unused chain: this component. |
| `src/components/shared/form/FormStatus/index.ts` | 0.0 | 2026-11-11 | HIGH | No imports found; re-exports only the unused FormStatus component. |
| `src/components/shared/form/DateRangePicker/index.ts` | 0.1 | 2026-11-13 | HIGH | No barrel imports found. `DateRangePicker.tsx` is used directly by `AnalyticsSection.tsx`; that implementation is active. |
| `src/components/shared/ui/ChartCard/index.ts` | 0.0 | 2026-11-13 | HIGH | No barrel imports found. `ChartCard.tsx` is directly used in analytics and certificate analytics. |
| `src/components/shared/ui/SectionNav/index.ts` | 0.0 | 2026-11-13 | HIGH | No barrel imports found. `SectionNav.tsx` is directly used in `AnalyticsSection.tsx`. |
| `src/features/master-data/components/MasterLabel.tsx` | 0.5 | 2026-11-11 | HIGH | Exact symbol search found only its declaration; component is not imported or dynamically loaded. Its `useMasterData` dependency has other consumers and is not a candidate. |

| `src/features/profile/api.ts` | 1.6 | 2026-11-14 | HIGH | No imports of `getOwnProfile`, `saveOwnProfile`, `getOwnActivity`, `ProfileActivity`, or `ProfileRequestError` found outside this file; they are not dynamically loaded. |

## B. Admin panel components, pages, and tabs

No admin page, tab, or component was confirmed unused after checking imports and Next route conventions. The admin paths surfaced by route scanning are App Router entries or are referenced through feature code. Knip flagged an export named `OverviewPanel` in `src/components/admin/console/dashboard-panels.tsx`; see C. The containing module is used, so it is not reported as an unused file or duplicate replacement.

## C. Library/server files and unused exports

### Unused file

| File path | Size (KB) | Last git commit | Confidence | Evidence |
|---|---:|---|---|---|
| `src/types/index.ts` | 0.1 | 2026-11-08 | HIGH | It exports `SchoolContact`; exact repository search found no consumer or barrel import. |

### Knip unused-export suggestions: top 30 modules by file size

These modules are in use; only the named exports were reported by Knip as unreferenced. Findings are **MEDIUM** pending manual review of external/type-generation or reflective consumers. Keep this distinction clear: these are not 30 unused files. Sizes and dates are for the containing module.

| Module | Unused export(s) suggested | Size (KB) | Last git commit | Confidence |
|---|---|---:|---|---|
| `src/components/admin/console/dashboard-panels.tsx` | `OverviewPanel` | 52.7 | 2026-11-12 | MEDIUM |
| `src/lib/services/masterDataService.ts` | `masterTypes`, `ensureCbseMasterDataDefaults`, `findMasterDataUsage` | 23.4 | 2026-11-11 | MEDIUM |
| `src/lib/permissions.ts` | `PERMISSIONS`, `OWN_SCOPE_PERMISSIONS`, `SYSTEM_ROLE_KEYS`, `can`, `canAny`, `canAll` | 16.5 | 2026-11-14 | MEDIUM |
| `src/lib/notifications/service.ts` | `notifyCbseSyncDigest` | 12.4 | 2026-11-12 | MEDIUM |
| `src/features/academics/schema.ts` | `schoolDaySchema`, `CBSE_RESOURCE_TYPE_IDS`, `cbseDocumentFileSchema`, `cbseCurriculumRecordSchema`, `cbseSyllabusRecordSchema`, `periodSchema`, `examEntrySchema` | 11.4 | 2026-11-12 | MEDIUM |
| `src/lib/validation/admin.ts` | `adminRoleIdSchema`, `adminUserCreateSchema` | 10.5 | 2026-11-14 | MEDIUM |
| `src/features/dashboard/registry.ts` | `permittedWidgets` | 8.4 | 2026-11-14 | MEDIUM |
| `src/features/school-calendar/calendar-utils.ts` | `parseStrictDDMMYYYY`, `excelSerialToISODate`, `isValidTime` | 7.7 | 2026-11-11 | MEDIUM |
| `src/features/cbse-curriculum/validation.ts` | `normalizeDuplicatePart` | 7.7 | 2026-11-11 | MEDIUM |
| `src/lib/admin-rbac.ts` | `getAdminPermissions` | 7.4 | 2026-11-14 | MEDIUM |
| `src/features/certificate-portal/stats.ts` | `certificatePortalStatsSchema`, `normalizeSessionLabel`, `certificatePortalCacheTtlSeconds` | 5.5 | 2026-11-14 | MEDIUM |
| `src/lib/validation/fields.ts` | `normalizePhone`, `adminLoginSchema`, `changePasswordSchema`, `searchTextSchema`, `pastDateSchema`, `SCORE_ERROR_MESSAGE`, `ALLOWED_SCORE_GRADES`, `idSchema`, `dateRangeSchema` | 5.4 | 2026-11-11 | MEDIUM |
| `src/features/master-data/hooks/useMasterData.ts` | `useClasses`, `useSubjects` | 5.3 | 2026-11-11 | MEDIUM |
| `src/lib/document-data.ts` | `getPublishedSchoolDocuments`, `getDocumentClasses` | 4.6 | 2026-11-12 | MEDIUM |
| `src/lib/page-content.ts` | `isSchoolPageSlug` | 3.4 | 2026-11-09 | MEDIUM |
| `src/lib/admin-auth.ts` | `getAdminSessionMaxAge` | 3.2 | 2026-11-12 | MEDIUM |
| `src/lib/leadership-profiles.ts` | `leadershipProfiles` | 3.1 | 2026-11-09 | MEDIUM |
| `src/lib/cbse-notice-types.ts` | `CBSE_NOTICE_STATUSES`, `CBSE_NOTICE_SOURCE_TAGS`, `CBSE_NOTICE_CATEGORIES` | 3.0 | 2026-11-11 | MEDIUM |
| `src/lib/email/career-notifications.ts` | `sendCareerNotice` | 2.9 | 2026-11-10 | MEDIUM |
| `src/components/shared/layout/Breadcrumb/Breadcrumb.tsx` | `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis` | 2.9 | 2026-11-11 | MEDIUM |
| `src/features/users/schema.ts` | `userUpdateSchema` | 2.7 | 2026-11-13 | MEDIUM |
| `src/features/cbse-model-papers/schema.ts` | `modelPaperFileSchema` | 2.7 | 2026-11-12 | MEDIUM |
| `src/lib/auth/settings.ts` | `DEFAULT_ADMIN_SECURITY_SETTINGS` | 2.2 | 2026-11-12 | MEDIUM |
| `src/lib/auth/username.ts` | `isValidUsername`, `normalizeUsername`, `reserveUsernameTransaction`, `usernamePattern`, `getUsernameAccount`, `getEmailAccount` | 2.2 | 2026-11-12 | MEDIUM |
| `src/features/users/username.ts` | `RESERVED_USERNAMES` | 2.2 | 2026-11-13 | MEDIUM |
| `src/lib/auth/otp.ts` | `invalidateUserChallenges`, `FieldValue` | 1.8 | 2026-11-12 | MEDIUM |
| `src/lib/auth/username-core.ts` | `usernamePattern` | 1.5 | 2026-11-13 | MEDIUM |
| `src/features/roles/schema.ts` | `roleStatusSchema` | 1.3 | 2026-11-13 | MEDIUM |
| `src/lib/cbse-notice-sort.ts` | `cbseNoticeDateValue`, `sortCbseNoticesNewestFirst` | 1.1 | 2026-11-10 | MEDIUM |
| `src/lib/validation/api-errors.ts` | `safeServerErrorResponse` | 0.9 | 2026-11-11 | MEDIUM |

Knip also showed additional unused-export suggestions outside the top-30-by-size list: `src/components/shared/layout/Breadcrumb/index.ts` (`Breadcrumb`, `BreadcrumbEllipsis`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbList`, `BreadcrumbPage`, `BreadcrumbSeparator`); `src/features/careers/services/ids.ts` (`reserveApplicationId`); `src/features/cbse-notice-favorites.ts` (`cbseFavoriteDocumentId`); `src/lib/csv-export.ts` (`DEFAULT_CSV_EXPORT_MAX_ROWS`, `HARD_CSV_EXPORT_MAX_ROWS`); `src/lib/validation/api-inputs.ts` (`adminSessionRequestSchema`); `src/lib/social/types.ts` (`SOCIAL_PLATFORMS`); plus the already listed exports in `src/features/certificate-portal/stats.ts` and `src/lib/validation/fields.ts` if ranking/module grouping differs. Treat as MEDIUM until manually verified.

## D. API routes with no local callers

No matching local caller was found in source/scripts/config for the route path. These are LOW because third-party callbacks, scheduled services, or clients outside this repository may call them. Confirm deployment/webhook/scheduler configuration before any cleanup.

| File path | Served path | Size (KB) | Last git commit | Confidence | Evidence |
|---|---|---:|---|---|---|
| `src/app/api/revalidate/pages/route.ts` | `/api/revalidate/pages` | 1.6 | 2026-11-11 | LOW | Exact route/path search found no caller or docs reference. Could be an external page-revalidation integration. |
| `src/app/api/cron/cleanup-security/route.ts` | `/api/cron/cleanup-security` | 1.8 | 2026-11-12 | LOW | No local scheduler/config reference; handler is designed for bearer-secret invocation. External cron may call it. `vercel.json` only shows a different CBSE sync schedule. |
| `src/app/api/careers/jobs/[slug]/route.ts` | `/api/careers/jobs/:slug` | 1.0 | 2026-11-11 | LOW | No matching frontend fetch found; listing/application use `/api/careers/jobs` collection endpoint. External consumers remain possible. |
| `src/app/api/admin/auth-failure/route.ts` | `/api/admin/auth-failure` | 1.4 | 2026-11-12 | LOW | No local string/path caller found. The handler records failed sign-in buckets; check login deployment/client integrations before deciding. |

The two CBSE API handlers surfaced by broad scans are **not candidates**: `src/app/api/admin/cbse-curriculum/route.ts` and `src/app/api/admin/cbse-syllabus/route.ts` are used through the CBSE records manager’s type-based request flow and shared CBSE API implementation.

## E. Unlinked routes

| Route file | URL | Size (KB) | Last git commit | Confidence | Reachability / audience |
|---|---|---:|---|---|---|
| `src/app/429/page.tsx` | `/429` | 0.9 | 2026-11-09 | LOW | No local link/reference found. Reachable by typing the URL; likely intended as a public rate-limit/status page. Verify whether middleware/proxy or an upstream host should route users here. This is an unlinked route, not an unused file. |

The root `/` route is linked through the site header and is not unlinked. All `page.tsx` files were excluded from unused-file conclusions because App Router discovers them by convention.

## F. Public assets without a static source reference

Exact basename scans found no reference in source/scripts/docs/config for these assets. They are LOW, since asset URLs may be stored in Firestore/CMS content, loaded dynamically, referenced by external systems, or include spaces/encoded names. The total potentially removable size is **1,777.2 KB**; this is only a review estimate, not a recommended deletion total.

| Asset path | Size (KB) | Last git commit | Confidence | Evidence / caveat |
|---|---:|---|---|---|
| `public/schoolbuilding/WhatsApp Image 2026-11-09 at 2.14.15 PM.jpeg` | 4.1 | 2026-11-09 | LOW | No exact basename reference found; may be a CMS-uploaded school image. |
| `public/partner/satyam-international-school-logo.jpg` | 18.2 | 2026-11-09 | LOW | No exact basename reference found; external/partner use possible. |
| `public/og-image.svg` | 0.8 | 2026-11-08 | LOW | No exact basename reference found; Next metadata may instead use generated `opengraph-image.tsx`. Confirm deployed metadata/fallback use. |
| `public/og-image.png` | 60.0 | 2026-11-08 | LOW | Same caveat as SVG; no source basename reference found. |
| `public/Leaderphoto/G20Logo.png` | 37.3 | 2026-11-13 | LOW | No exact basename reference found; may be content-managed. |
| `public/Leaderphoto/CbseDelhiLogo.png` | 52.8 | 2026-11-13 | LOW | No exact basename reference found; may be content-managed. |
| `public/img/school-community-festival.jpg` | 220.7 | 2026-11-09 | LOW | No exact basename reference found; CMS/external content possible. |
| `public/img/school-community-ceremony.jpg` | 301.2 | 2026-11-09 | LOW | No exact basename reference found; CMS/external content possible. |
| `public/img/independence-day-school-performance.jpg` | 274.9 | 2026-11-09 | LOW | No exact basename reference found; CMS/external content possible. |
| `public/img/student-cultural-program-stage.jpg` | 291.8 | 2026-11-09 | LOW | No exact basename reference found; CMS/external content possible. |
| `public/img/student-cultural-performance.jpg` | 247.0 | 2026-11-09 | LOW | No exact basename reference found; CMS/external content possible. |
| `public/icons/icon-512.png` | 268.4 | 2026-11-08 | LOW | No exact basename reference found; app manifest/browser installation may reference icon paths indirectly. |

Convention assets excluded from this table include `public/offline.css` (explicitly linked by `public/offline.html`), offline HTML, manifest and standard favicon/touch icons. Their lack of source imports is not evidence of being unused.

## G. npm dependencies

| Package | Section | Confidence | Evidence |
|---|---|---|---|
| `@imagekit/next` | dependencies | HIGH candidate | Both Knip and depcheck reported it unused; repository source/config scan found no import or config reference. Confirm no consumer is injected externally before removing from package metadata. |

Depcheck’s other warnings were excluded as tool false positives: `@types/react-dom` is needed by React/JSX typing; `autoprefixer` is configured in `postcss.config.mjs`; `eslint-config-next` is referenced by ESLint config. `@next/env` was flagged only from the standalone `scripts/prune-cbse-notices.ts`; it is provided through Next’s package tree and that script is a manual maintenance tool.

## H. Manual scripts, one-off migrations, and tests (not unused)

These files are retained as maintenance/test artifacts. Knip’s “unused file” result does not mean these are dead code. Paths absent from package scripts are manually run and should be preserved unless their operational history is confirmed.

| File path | Size (KB) | Last modified/commit | `package.json` reference | Reason excluded |
|---|---:|---|---|---|
| `scripts/backfill-class-b-scope.ts` | n/a | Not in candidate metadata list | No | One-off data backfill; manual script. |
| `scripts/build-validation-test-sheet.mjs` | n/a | Not in candidate metadata list | No | Validation/QA support script. |
| `scripts/firestore-rules-emulator.test.mjs` | n/a | Not in candidate metadata list | Yes (`test:rules`) | Test executed through Firebase emulator script. |
| `scripts/migrate-cbse-notice-favorites.ts` | n/a | Not in candidate metadata list | No | One-off migration. |
| `scripts/migrate-public-staff-fields.ts` | n/a | Not in candidate metadata list | No | One-off migration. |
| `scripts/prune-cbse-notices.ts` | n/a | Not in candidate metadata list | No | Manual cleanup script; also accounts for depcheck’s `@next/env` warning. |
| `scripts/remove-cbse-academic-source-notices.ts` | n/a | Not in candidate metadata list | No | One-off migration/removal utility. |
| `src/features/school-calendar/calendar-utils.test.mjs` | 2.1 | 2026-11-11 | Not individually listed | Test file; not an app module. |
| `tests/admin-login-separation.test.mjs` | 1.9 | 2026-11-12 | Not individually listed | Test file; not an app module. |

Other manually executed entry scripts are listed under ENTRY POINTS below. “n/a” means exact metadata was not included for these excluded files; no cleanup decision is implied.

## I. Duplicates and suspicious names

| Finding | Files | Size | Confidence | Evidence |
|---|---|---:|---|---|
| Exact duplicate image content (SHA-256 match) | `public/sis-logo.png`; `public/partner/sis-logo.png` | 192.9 KB each; one copy could save 192.9 KB | HIGH that contents match; LOW that either URL is unused | Both SHA-256 hashes are `EF5B12535FD384E096D57407B82EF64C33729C7544CD8FE3CB4B913388A3221F`. The two paths may both be referenced independently. |

Name scan found `test` names that correspond to tests, plus `scripts/build-validation-test-sheet.mjs` which is a QA script. No unreferenced `copy`, `old`, `backup`, `temp`, or `v2` file was confirmed. `news-manager.tsx` matched a naive `new` substring scan but is an active feature file, not a backup.

## J. Empty folders and empty/comment-only files

No zero-byte TS/TSX/JS/JSX/MJS/CJS files were found. No empty folders were confirmed. Comment-only source files were not reported by Knip as unused; no separate comment-only candidates were found in the manual review.

## HIGH-confidence file paths

```text
src/components/shared/form/FormStatus/FormStatus.tsx
src/components/shared/form/FormStatus/index.ts
src/components/shared/form/DateRangePicker/index.ts
src/components/shared/ui/ChartCard/index.ts
src/components/shared/ui/SectionNav/index.ts
src/features/master-data/components/MasterLabel.tsx
src/features/profile/api.ts
src/types/index.ts
```

## ENTRY POINTS: never report these as unused

- **Framework/router:** Next.js 15.5.6 App Router in `src/app`; React 19; `@/*` resolves to `./src/*` in `tsconfig.json`.
- **Application routes:** all `src/app/**/page.tsx`; root and nested `layout.tsx`; `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`; `route.ts` API handlers; route-level metadata/convention files such as `opengraph-image.tsx`, icons, robots, sitemap, and manifest when present. Dynamic route segments are included.
- **Runtime/config:** `next.config.ts`, root `middleware.ts`, `next-env.d.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `tailwind.config.ts`, `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `vercel.json`, `package.json`, and public manifest/favicon/offline assets.
- **Package scripts:** `dev`, `build`, `start`, `lint`, `typecheck`, `check:validation`, `test` and its `test:*` scripts; `migrate:admin-usernames`, `audit:admin-usernames`, `create:super-admin`, `seed:pages`, `seed:admin`, `migrate:admin-rbac`, `audit:release`. Their referenced scripts are operational entry points even when no source imports them.
- **Source roots scanned:** `src/app`, `src/components`, `src/features`, `src/lib`, `src/hooks`, `src/types`; root `scripts`, `tests`, `public`, and config/documentation references. 463 TS/JS source, test, and script files were counted; 91 API route handlers and 64 public assets were checked separately.

## Tools, commands, and repeatability

No temporary config files were created. Knip/Madge/depcheck were invoked through `npx`; no permanent dependency or package file was added.

- Project tooling first: `npm run typecheck`; `npm run lint`; `npm test`.
- `npx --yes knip --include files,exports,dependencies --reporter compact` (Next-aware default project detection).
- `npx --yes madge --extensions ts,tsx,js,jsx --orphans src`.
- `npx --yes madge --extensions ts,tsx,js,jsx --circular src`.
- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`.
- `npx --yes depcheck`.
- Reference scans: `rg -n` over `src`, `scripts`, `docs`, `public`, package/config files for candidate basenames, exports, and API path strings; path inventory via `rg --files`; `Get-FileHash -Algorithm SHA256` for public assets; `git log -1 --format=%cs -- <path>` and `Get-Item` for commit dates and sizes.
- API candidates were additionally checked against source, scripts, `vercel.json`, and docs. Dynamic CBSE route construction was manually inspected.

### Tool results and limits

- `npm run lint`: passed, 0 errors and 26 warnings.
- `npm run typecheck`: failed on stale generated `.next/types` references to missing `src/app/fee-payment/page.js` (three generated type errors); corresponding `src/app/fee-payment/page.tsx` exists.
- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`: same generated `.next` failure plus unused local/import warnings in `src/app/api/admin/users/route.ts`, `src/features/academics/components/TimetableManager.tsx`, `src/features/admin/careers/components/InterviewsTab.tsx`, `src/features/careers/components/CareersHero.tsx`, `src/features/careers/services/application-security.ts`, `src/features/cbse-model-papers/components/ModelPaperBrowser.tsx`, `src/features/dashboard/analytics.ts`, `src/features/school-calendar/components/PublicCalendar.tsx`, and `src/lib/auth/username-core.ts`. These are local symbols/imports, not confirmed unused files.
- `npm test`: stopped at one failing RBAC source assertion in `src/lib/permissions.test.ts` (expects `authorizeSuperadmin()` in `src/app/api/admin/roles/route.ts`). Earlier careers and CBSE suites and 16/17 RBAC assertions passed; later suites did not run because the command chains with `&&`.
- Knip reported 18 unused files, 37 unused export symbols (grouped by modules), and the `@imagekit/next` dependency. Scripts/tests/public convention assets were excluded after manual verification.
- Madge processed ~440 files, emitted 203 resolver warnings, and reported no circular dependencies. Its orphan list includes Next routes and convention roots, so it was not treated as definitive for App Router files.
- Depcheck reported `@imagekit/next`, `@types/react-dom`, `autoprefixer`, `eslint-config-next`, and `@next/env`; the latter four were manually verified as false positives or script-only/transitive use as described above.
- `noUnusedLocals` findings above are symbol-level warnings. They are not independently sufficient to report containing source files as unused.

## Needs my decision

- `src/app/api/revalidate/pages/route.ts`: possible external revalidation caller.
- `src/app/api/cron/cleanup-security/route.ts`: check deployed cron/scheduler configuration.
- `src/app/api/careers/jobs/[slug]/route.ts`: determine whether external clients use the detail API.
- `src/app/api/admin/auth-failure/route.ts`: verify deployed login client integration.
- `src/app/429/page.tsx`: decide whether to link it or retain as direct-access status route.
- All 12 assets in F: check Firestore/CMS content and external asset URLs; `og-image.*` and icon paths may be convention/dynamic references.
- `@imagekit/next`: confirm nothing injects or relies on it outside repository source/config before dependency cleanup.
- The 30 module export groups in C: review generated/dynamic API, type exports, tests, and external consumers before removing exports.
- Duplicate `sis-logo.png` paths: confirm both public URLs are not used by external integrations before deduplicating.

## Recommended cleanup order (no changes performed)

1. Review the seven HIGH file candidates, starting with the unused FormStatus chain and empty barrel exports.
2. Review MEDIUM symbol-level exports inside active modules.
3. Check LOW-confidence static assets against database/CMS values and deployed metadata; then consolidate confirmed duplicate assets.
4. Confirm API caller/scheduler/webhook integrations before considering route removal.
5. Review `/429` as a route-navigation decision; retain all Next convention files unless their route is intentionally retired.
6. Check the `@imagekit/next` runtime/deployment integration before package removal.
7. Keep migrations, maintenance scripts, and tests until their operational use/history is confirmed.

## Working tree

`git status --short` was already dirty at audit start (including dashboard, profile, auth, and certificate-portal changes and untracked feature/API directories). This audit made no edits to those files. Only this requested report is created by the audit; do not infer that existing working-tree changes were made by the audit.