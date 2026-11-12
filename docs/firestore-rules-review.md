# Firestore rules review

Reviewed all collection matches and the recursive default-deny rule in `firestore.rules`. The Firebase Admin SDK bypasses client rules; protected server routes must enforce their own authorization. Firestore rules do not mask fields: a successful document read returns the whole document. Public `onlyPublicFields` conditions therefore reject documents containing keys outside the named allowlist.

## Client access by collection

| Collection/path | Client read allowed? Fields exposed | Client write allowed? |
|---|---|---|
| `pages` | No. Server-rendered public page loader validates and projects fields. | No. |
| `news` | Yes, Published documents only; title, summary, body, category, status, published, publishAt, unpublishAt, createdAt, updatedAt, isPinned, sortOrder, image, imageUrl. | No (server/Admin SDK only) |
| `gallery` | Yes, Published documents only; title, date, cover, coverPhoto, coverUrl, coverTitle, coverPublicId, photos, status, published, createdAt, updatedAt. | No (server/Admin SDK only) |
| `galleryAlbums` | Yes, Published documents only; same safe projection as gallery. | No (server/Admin SDK only) |
| `galleryPhotos` | Yes, Published documents only; albumId, title, caption, url, imageUrl, filePath, alt, sortOrder, status, published, createdAt. | No (server/Admin SDK only) |
| `socialPosts` | Yes, Published and within publish window; title, caption, platform, url, thumbnail, category, tags, isPinned, sortOrder, postedAt, status, publishAt, unpublishAt. | No (server/Admin SDK only) |
| `documents` | Yes, Published documents only; title, description, category, fileUrl, url, fileName, mimeType, status, published, createdAt, updatedAt, sortOrder. | No (server/Admin SDK only) |
| `calendarEvents` | No. | No. |
| `cbse_notices` | Yes, Published, active, in permitted class range; title, description, noticeNumber, categories, tags, targetAudience, classes, subjects, academicSession, publicationDate, effectiveDate, attachments, languages, status, isFeatured, isPinned, isPublished, expiresAt, favoriteCount, sourceName, sourcePageUrl, originalNoticeUrl, createdAt, updatedAt. | No (server/Admin SDK only) |
| `cbse_notice_favorites` | No. | No. |
| `cbse_sync_control` | No. | No. |
| `cbse_sync_runs` | No. | No. |
| `cbse_notice_tombstones` | No. | No. |
| `careerJobs` | No. | No. |
| `careerApplications` | No. | No. |
| `careerApplicationDedupe` | No. | No. |
| `careerRateLimits` | No. | No. |
| `careerInterviews` | No. | No. |
| `careerEvaluations` | No. | No. |
| `careerEmailLogs` | No. | No. |
| `careerAdminNotes` | No. | No. |
| `careerSettings` | No. | No. |
| `staff` | No. | No. |
| `staffPublic` | Yes, All docs only when keys are name, designation, subject, photo. | No (server/Admin SDK only) |
| `teachers` | No. | No. |
| `teachersPublic` | Yes, All docs only when keys are name, designation, subject, photo. | No (server/Admin SDK only) |
| `subjects` | Yes, All docs only when keys are name, code, isActive, order. | No (server/Admin SDK only) |
| `classes` | Yes, All docs only when keys are name, section, order, isActive. | No (server/Admin SDK only) |
| `timetables` | Yes, All docs only when keys are classId, day, periods. | No (server/Admin SDK only) |
| `examTimetables` | Yes, All docs only when keys are examType, classId, academicYear, entries. | No (server/Admin SDK only) |
| `cbseModelPapers` | Yes, Published only; title, description, sessionId/sessionName, classId/className, subjectId/subjectName, paperType, questionPaper, markingScheme, hasMarkingScheme, difficulty, tags, isPublished, updatedAt, examTypeId, maxMarks, durationMinutes, solutionVideoUrl. | No (server/Admin SDK only) |
| `users` | No on the user document. | No on the user document. |
| `savedPapers` | Yes, only matching authenticated uid; `paperId`, `createdAt`. | Owner may create/update/delete only with keys `paperId`, `createdAt`; `paperId` must match the document ID. |
| `paperAttempts` | Yes, only matching authenticated uid; `paperId`, `startedAt`, `completedAt`, `score`, `answers`, `updatedAt`. | Owner may create/update/delete only those keys; create/update require string `paperId` and timestamp `startedAt`. |
| `cbseNoticeFavorites` | Yes, only matching authenticated uid; `noticeId`, `createdAt`. | Owner may create/update/delete only those keys; noticeId must match document ID. |
| `notifications` | No. | No. |
| `notificationSettings` | No. | No. |
| `notificationThrottles` | No. | No. |
| `userNotifications/items` | Yes, only matching authenticated uid; title/body/referenceId/href/type/severity/mandatory/createdAt/uid/readAt/archivedAt/dedupeKey. | Only owner may update readAt/archivedAt; no create/delete. |
| `userNotifications/meta` | Yes, only matching authenticated uid at meta/summary; unreadCount, updatedAt. | No. |
| `disclosure` | No direct client read; public page is server-projected. | No. |
| `settings` | No direct client read; public content is server-rendered. | No. |
| `adminRoles` | No. | No. |
| `roles` | No. | No. |
| `adminAuditLogs` | No. | No. |
| `auditLogs` | No. | No. |
| `adminSessions` | No. | No. |
| `authChallenges` | No. | No. |
| `usernames` | No. | No. |
| `userEmails` | No. | No. |
| `activityLogs` | No. | No. |
| `adminSecuritySettings` | No. | No. |
| `emailChangeChallenges` | No. | No. |
| `passwordResetChallenges` | No. | No. |
| `passwordResetGrants` | No. | No. |
| `adminAuthRateLimits` | No. | No. |
| `adminAuthFailureBuckets` | No. | No. |
| `admissionEnquiries` | No. | No. |
| `generalEnquiries` | No. | No. |
| `parentComplaints` | No. | No. |
| `studentComplaints` | No. | No. |
| `privacyRequests` | No. | No. |
| `admissionRateLimits` | No. | No. |
| `contactFormRateLimits` | No. | No. |
| `privacyRequestRateLimits` | No. | No. |
| `mediaAssets` | No. | No. |
| `siteAnalyticsDaily` | No. | No. |
| `siteAnalyticsPageDaily` | No. | No. |
| `siteAnalyticsPages` | No. | No. |
| Any unmatched path | No. Recursive default deny. | No. |

## Public-directory and website review

Raw `teachers` and `staff` documents are denied to clients. Public projections `teachersPublic` and `staffPublic` allow only `name`, `designation`, `subject`, and `photo`. `getAcademicsData()` is server-only and now sends only a public teacher projection; public teacher profile UI no longer renders phone, email, qualification, experience, or bio. The data migration script copies remaining staff/teacher fields into `{collection}/{id}/private/details`, removes them from the root document, and creates the public projection; it is dry-run unless `--apply` is supplied.

The website reads pages, gallery, disclosure, calendar, CBSE notices, model papers, and settings through server loaders/API routes using the Admin SDK. Direct client reads for pages, disclosure, settings, and calendar are denied. Other public data documents can be read only if every top-level key is on their allowlist. Public content fields exposed for those collections are listed in the table. Nested `photos`, `attachments`, `thumbnail`, and timetable `periods`/`entries` values are returned as complete nested values; their schema is governed by the server validators and should be checked against live records before allowing direct client reads.

The local production build was started on port 3317 and returned HTTP 200 for `/`, `/teachers`, `/teachers/test`, `/timetable`, `/school-info/academic-calendar`, `/notices`, `/sis-memories`, `/sis-memories/test`, and `/student/model-papers`. Dynamic detail paths used test IDs and rendered their not-found/fallback page normally. No change to those page routes or their public-facing layout was observed. Nested public field shapes returned without rule-level per-element validation are: gallery photo `title`, `public_id`, `secure_url`, `alt`; CBSE attachment `name`, `language`, `fileType`, `originalUrl`, `fileSize`; timetable period `periodNo`, `startTime`, `endTime`, `subjectId`, `teacherId`; exam entry `date`, `day`, `startTime`, `endTime`, `subjectId`; model paper question/marking scheme fields defined by the public model-paper record. These values are all returned to any client that can read the containing document, so changes to these schemas should be reviewed before adding fields.

The migration dry-run found one teacher root document with `photoFileId`, `qualification`, `experience`, `email`, `phone`, `bio`, and `joiningDate`. These are moved to `teachers/{id}/private/details`; the public mirror keeps only `name`, `designation`, `subject`, and `photo`. No staff root documents were found by the dry-run, so no staff sensitive field names were observed. `email`, `phone`, `joiningDate`, and `photoFileId` are personal/contact/storage metadata; qualification, experience, and bio are removed from public-readable root documents as requested.

## Auth and claims

Rules use only `request.auth.uid` for personal records; they never trust client-sent role fields or admin claims. Admin/API authorization reads the trusted server session, Firebase Auth custom claims for account eligibility, and Firestore role documents for effective permissions. The RBAC migration sets `admin`, `superadmin`, `roleIds`, and permission version claims; `getAdminAccess()` resolves role documents on each request, so role permission edits take effect immediately. Claim refresh/version 2 is applied when users/roles are assigned or migrated.

## Verification notes

`npm run test:rules` runs the Firestore Emulator against `firestore.rules`, covering personal-record isolation, class B and D denial, safe public projections, and proving admin/superadmin claim values do not bypass client rules. Public-page checks were made locally against the production build; no production deployment or production database was accessed. The rules were not deployed.
