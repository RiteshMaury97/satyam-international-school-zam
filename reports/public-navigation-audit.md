# Public Navigation Route Audit

Audited from App Router source on 2026-11-14. This is a source-level check; production Firestore content and HTTP status could not be verified from this environment.

| Route | Status | Canonical destination |
|---|---|---|
| `/` | WORKING* | `/` |
| `/about/about-school` | MISSING | `/about/about-school` |
| `/about/directors-desk` | MISSING | `/about/directors-desk` |
| `/about/general-instruction` | MISSING | `/about/general-instruction` |
| `/about/principal-desk` | MISSING | `/about/principal-desk` |
| `/about/special-features` | MISSING | `/about/special-features` |
| `/about/student-leadership` | MISSING | `/about/student-leadership` |
| `/careers` | WORKING* | `/careers` |
| `/careers/[slug]` | WORKING* | `/careers/[slug]` |
| `/careers/apply` | WORKING* | `/careers/apply` |
| `/cbse-notices` | WORKING* | `/cbse-notices` |
| `/cbse-notices/[noticeId]` | WORKING* | `/cbse-notices/[noticeId]` |
| `/contact/contact-us` | WORKING* | `/contact/contact-us` |
| `/contact/enquiry` | WORKING* | `/contact/enquiry` |
| `/contact/parent-complaint-box` | WORKING* | `/contact/parent-complaint-box` |
| `/contact/students-complaint-box` | REDIRECTED (308) | `/contact/student-complaint-box` |
| `/cookie-policy` | WORKING* | `/cookie-policy` |
| `/exam-timetable` | WORKING* | `/exam-timetable` |
| `/fee-payment` | WORKING* | `/fee-payment` |
| `/fee-structure` | WORKING* | `/fee-structure` |
| `/leadership/[slug]` | WORKING* | `/leadership/[slug]` |
| `/leadership/co-ordinator` | REDIRECTED (308) | `/leadership/coordinator` |
| `/leadership/counselor` | MISSING | `/leadership/counselor` |
| `/leadership/founder` | MISSING | `/leadership/founder` |
| `/leadership/vice-principal` | MISSING | `/leadership/vice-principal` |
| `/mandatory-public-disclosure` | WORKING* | `/mandatory-public-disclosure` |
| `/notices` | WORKING* | `/notices` |
| `/online-admission-form` | WORKING* | `/online-admission-form` |
| `/partners/[slug]` | WORKING* | `/partners/[slug]` |
| `/partners/buddham-sharanam-mahavidyalaya` | MISSING | `/partners/buddham-sharanam-mahavidyalaya` |
| `/partners/satyam-iti` | MISSING | `/partners/satyam-iti` |
| `/privacy-policy` | WORKING* | `/privacy-policy` |
| `/privacy-request` | WORKING* | `/privacy-request` |
| `/school-info/academic-calendar` | WORKING* | `/school-info/academic-calendar` |
| `/school-info/academic-system` | MISSING | `/school-info/academic-system` |
| `/school-info/admission-procedure` | MISSING | `/school-info/admission-procedure` |
| `/school-info/annual-exam-time-table` | REDIRECTED (308) | `/exam-timetable` |
| `/school-info/cbse-links` | WORKING* | `/school-info/cbse-links` |
| `/school-info/cbse-syllabus` | WORKING* | `/school-info/cbse-syllabus` |
| `/school-info/class-time-table` | REDIRECTED (308) | `/timetable` |
| `/school-info/co-curricular-activities` | MISSING | `/school-info/co-curricular-activities` |
| `/school-info/half-yearly-time-table` | REDIRECTED (308) | `/exam-timetable` |
| `/school-info/mandatory-public-disclosure` | REDIRECTED (308) | `/mandatory-public-disclosure` |
| `/school-info/mode-of-admission` | MISSING | `/school-info/mode-of-admission` |
| `/school-info/school-awards` | WORKING* | `/school-info/school-awards` |
| `/school-info/school-uniform` | MISSING | `/school-info/school-uniform` |
| `/school-info/transport-facility` | WORKING* | `/school-info/transport-facility` |
| `/security` | WORKING* | `/security` |
| `/sis-memories` | WORKING* | `/sis-memories` |
| `/sis-memories/[albumId]` | WORKING* | `/sis-memories/[albumId]` |
| `/site-map` | WORKING* | `/site-map` |
| `/social` | WORKING* | `/social` |
| `/student/model-papers` | WORKING* | `/student/model-papers` |
| `/student/model-papers/[id]` | WORKING* | `/student/model-papers/[id]` |
| `/teachers` | WORKING* | `/teachers` |
| `/teachers/[id]` | WORKING* | `/teachers/[id]` |
| `/terms-of-use` | WORKING* | `/terms-of-use` |
| `/timetable` | WORKING* | `/timetable` |

* WORKING means an App Router page or dynamic route handler exists. Data-backed routes may render empty/fallback states when no published records are present.
* Redirected routes preserve old links and permanently redirect in one hop. The desk pages under `/about` remain canonical because source confirms they show the Managing Director and Principal; no equivalent `/leadership/managing-director` or `/leadership/principal` route exists, so those pairs are not duplicates.
* The brief labels the inventory as 56 pages; extracting its route entries including `/` yields 
58
 distinct entries because dynamic templates are included.
