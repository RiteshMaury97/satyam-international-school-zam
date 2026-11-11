# Validation Manual Test Sheet

Use a disposable local database for writes. Invalid values and expected messages below come from the current registry. API commands use BASE=http://localhost:3000.

## Forms and controls
### Enquiry / complaint

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| name (CONTACT-01) |    (spaces only) → Enter at least 2 characters | Rule: trim, 2â€“80 for enquiry; complaint optional â‰¤80 | — |
| phone (CONTACT-02) | 987654321 (9 digits) → Enter a 10-digit mobile number starting with 6-9 | Valid: 9876543210; also try 6876543210; reject 5876543210 and 987654321. | — |
| email (CONTACT-03) | not-an-email → Enter a valid email address | Valid: 9876543210; also try 6876543210; reject 5876543210 and 987654321. | — |
| message (CONTACT-06) | not-a-number → Enter a message with at least 10 characters | Rule: trim; 10â€“500 enquiry / 10â€“1500 complaint | — |
| website (CONTACT-07) |    (spaces only) → Invalid submission | Rule: must be empty | — |

### Enquiry

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| subject (CONTACT-04) | __invalid_option__ → Choose a subject | Try each listed option; reject __invalid_option__. Rule: fixed subject enum | — |

### Complaint

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| category (CONTACT-05) | __invalid_option__ → Choose a complaint category | Try each listed option; reject __invalid_option__. Rule: complaint category, bounded text | — |

### Parent complaint

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| parentName (PARENT-01) |    (spaces only) → Enter at least 2 characters | Rule: trim; 2â€“80 Unicode-compatible | — |
| phone (PARENT-02) | 987654321 (9 digits) → Enter a 10-digit mobile number starting with 6-9 | Valid: 9876543210; also try 6876543210; reject 5876543210 and 987654321. | — |
| studentName (PARENT-03) |    (spaces only) → Enter at least 2 characters | Rule: trim; 2â€“80 Unicode-compatible | — |
| classSection (PARENT-04) |    (spaces only) → Enter the student's class and section | Rule: trim; 2â€“40 | — |
| category (PARENT-05) | __invalid_option__ → Choose a complaint category | Try each listed option; reject __invalid_option__. Rule: fixed complaint category enum | — |
| incidentDate (PARENT-06) | 2025-02-30 → Incident date cannot be today or in the future | Rule: valid ISO calendar date strictly before today | — |
| message (PARENT-07) | not-a-number → Describe the concern in at least 10 characters | Rule: trim; 10â€“1000 | — |
| website (PARENT-08) |    (spaces only) → Invalid submission | Rule: must be empty | — |

### Student complaint

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| studentName (STUDENT-01) |    (spaces only) → Enter at least 2 characters | Rule: trim; 2â€“80 Unicode-compatible | — |
| classSection (STUDENT-02) |    (spaces only) → Choose your class and section | Rule: trim; 2â€“40 | — |
| rollNumber (STUDENT-03) | not-a-number → Roll number is too long | Rule: trim; â‰¤30 | — |
| category (STUDENT-04) | __invalid_option__ → Choose a complaint category | Try each listed option; reject __invalid_option__. Rule: fixed student complaint category enum | — |
| message (STUDENT-05) | not-a-number → Describe your concern in at least 10 characters | Rule: trim; 10â€“1000 | — |
| attachment (STUDENT-06) | malware.exe containing plain text → Choose a valid attachment | safe file name, allowed extension/MIME/signature, â‰¤ configured limit | Wrong type: malware.exe; oversized: safe file name, allowed extension/MIME/signature, â‰¤ configured limit |
| website (STUDENT-07) |    (spaces only) → Invalid submission | Rule: must be empty | — |

### Privacy request

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| name (PRIVACY-01) |    (spaces only) → Enter at least 2 characters | Rule: trim; 2â€“80 Unicode-compatible | — |
| email (PRIVACY-02) | not-an-email → Enter a valid email address | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |
| requestType (PRIVACY-03) | __invalid_option__ → Select a request type | Try each listed option; reject __invalid_option__. Rule: access/correction/deletion | — |
| details (PRIVACY-04) |    (spaces only) → Details must be 1000 characters or fewer | Rule: trim; â‰¤1000 | — |
| website (PRIVACY-05) |    (spaces only) → Invalid submission | Rule: must be empty | — |

### Admission

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| studentName (ADMISSION-01) |    (spaces only) → Enter at least 2 characters | Rule: trim; 2â€“80 Unicode-compatible | — |
| dateOfBirth (ADMISSION-02) | 2025-02-30 → Student must be aged 2 to 19 years | Rule: valid date; completed age 2â€“19 | — |
| gender (ADMISSION-03) | __invalid_option__ → Select a gender | Try each listed option; reject __invalid_option__. Rule: fixed gender enum | — |
| aadhaarNumber (ADMISSION-04) | not-a-number → Enter a 12-digit Aadhaar number | Rule: 12 digits | — |
| panNumber (ADMISSION-05) | not-a-number → Enter a valid PAN number | Rule: blank or uppercase PAN format | — |
| classApplyingFor (ADMISSION-06) | __invalid_option__ → Select a valid class | Try each listed option; reject __invalid_option__. Rule: fixed Nurseryâ€“Class 12 enum | — |
| fatherName (ADMISSION-07) |    (spaces only) → Enter both parents' names or provide guardian details | Rule: optional 0â€“80; required if guardian mode is off | — |
| motherName (ADMISSION-08) |    (spaces only) → Enter both parents' names or provide guardian details | Rule: optional 0â€“80; required if guardian mode is off | — |
| guardianIsParent (ADMISSION-09) |    (spaces only) → â€” | Rule: boolean; controls guardian fields | — |
| guardianName (ADMISSION-10) |    (spaces only) → Enter the guardian's name | Rule: optional 0â€“80; required if guardian mode is on | — |
| guardianRelation (ADMISSION-11) | __invalid_option__ → Select the guardian's relation | Try each listed option; reject __invalid_option__. Rule: blank or approved relation; required if guardian mode is on | — |
| phone (ADMISSION-12) | 987654321 (9 digits) → Enter a 10-digit mobile number starting with 6-9 | Valid: 9876543210; also try 6876543210; reject 5876543210 and 987654321. | — |
| email (ADMISSION-13) | not-an-email → Enter a valid email address | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |
| previousSchool (ADMISSION-14) |    (spaces only) → Enter the previous school name | Rule: trim; 2â€“150 | — |
| previousSchoolAddress (ADMISSION-15) |    (spaces only) → Previous school address is too long | Rule: trim; â‰¤300 | — |
| lastClassPassed (ADMISSION-16) | __invalid_option__ → Select a valid last class passed | Try each listed option; reject __invalid_option__. Rule: fixed Nurseryâ€“Class 12 enum | — |
| board (ADMISSION-17) | __invalid_option__ → Select a valid board | Try each listed option; reject __invalid_option__. Rule: blank or approved board enum | — |
| previousRollNumber (ADMISSION-18) | not-a-number → Roll number is too long | Rule: trim; â‰¤50 | — |
| previousResult (ADMISSION-19) |    (spaces only) → Enter marks as a percentage (0-100), CGPA (0-10), or a grade such as A1 | Rule: trim; â‰¤20; percentage 0â€“100 or CGPA 0â€“10 (â‰¤2 decimals), optional `%`, or allowed grade | — |
| address (ADMISSION-20) |    (spaces only) → Address is too long | Rule: trim; â‰¤500 | — |
| message (ADMISSION-21) | not-a-number → Message is too long | Rule: trim; â‰¤1000 | — |
| consent (ADMISSION-23) |    (spaces only) → Please agree to the Privacy policy before submitting | Rule: must be true | — |

### Admission uploads

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| studentPhoto (ADMISSION-22) | malware.exe containing plain text → Choose a valid file no larger than 5 MB | Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. | Wrong type: malware.exe; oversized: Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. |
| marksheet (ADMISSION-22-02) | malware.exe containing plain text → Choose a valid file no larger than 5 MB | Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. | Wrong type: malware.exe; oversized: Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. |
| birthCertificate (ADMISSION-22-03) | malware.exe containing plain text → Choose a valid file no larger than 5 MB | Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. | Wrong type: malware.exe; oversized: Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. |
| studentAadhaar (ADMISSION-22-04) | malware.exe containing plain text → Choose a valid file no larger than 5 MB | Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. | Wrong type: malware.exe; oversized: Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. |
| fatherAadhaar (ADMISSION-22-05) | malware.exe containing plain text → Choose a valid file no larger than 5 MB | Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. | Wrong type: malware.exe; oversized: Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. |
| motherAadhaar (ADMISSION-22-06) | malware.exe containing plain text → Choose a valid file no larger than 5 MB | Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. | Wrong type: malware.exe; oversized: Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. |
| transferCertificate (ADMISSION-22-07) | malware.exe containing plain text → Choose a valid file no larger than 5 MB | Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. | Wrong type: malware.exe; oversized: Allowed types/limits: Each file: safe filename, allowed extension/MIME/signature, â‰¤5MB; student photo image-only; test 6 MB. |

### Career application

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| jobId (CAREERS-01) | __invalid_option__ → Select a current vacancy | Try each listed option; reject __invalid_option__. Rule: must reference a published job | — |
| fullName (CAREERS-02) |    (spaces only) → Enter at least 2 characters | Rule: trim; 2â€“80 Unicode-compatible | — |
| parentName (CAREERS-03) |    (spaces only) → Name must be 80 characters or fewer | Rule: trim; â‰¤80 | — |
| dob (CAREERS-04) | 2025-02-30 → Applicant must be aged 18 to 65 years | Rule: blank or valid date; completed age 18â€“65 | — |
| gender (CAREERS-05) | __invalid_option__ → Choose a valid gender | Try each listed option; reject __invalid_option__. Rule: blank or approved gender enum | — |
| phone (CAREERS-06) | 987654321 (9 digits) → Enter a 10-digit mobile number starting with 6-9 | Valid: 9876543210; also try 6876543210; reject 5876543210 and 987654321. | — |
| email (CAREERS-07) | not-an-email → Enter a valid email address | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |
| address (CAREERS-08) |    (spaces only) → Address is too long | Rule: trim; â‰¤500 | — |
| city (CAREERS-09) |    (spaces only) → Value is too long | Rule: trim; â‰¤100 | — |
| state (CAREERS-10) |    (spaces only) → Value is too long | Rule: trim; â‰¤100 | — |
| pin (CAREERS-11) | not-a-number → Enter a 6-digit PIN code | Rule: blank or 6 digits | — |
| employmentType (CAREERS-12) | __invalid_option__ → Choose a valid employment type | Try each listed option; reject __invalid_option__. Rule: blank or Full-time/Part-time/Contract | — |
| subject (CAREERS-13) |    (spaces only) → Value is too long | Rule: trim; â‰¤120 | — |
| employmentStatus (CAREERS-14) | __invalid_option__ → Value is too long | Try each listed option; reject __invalid_option__. Rule: trim; â‰¤100 | — |
| expectedSalary (CAREERS-15) |    (spaces only) → Value is too long | Rule: trim; â‰¤80 | — |
| organization (CAREERS-16) |    (spaces only) → Value is too long | Rule: trim; â‰¤180 | — |
| designation (CAREERS-17) |    (spaces only) → Value is too long | Rule: trim; â‰¤140 | — |
| joiningDate (CAREERS-18) | 2025-02-30 → Enter a valid date | Rule: blank or valid ISO calendar date | — |
| turnstileToken (CAREERS-26) |    (spaces only) → Complete the security check | Rule: token required and verified server-side | — |

### Career education (repeatable)

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| qualification (CAREERS-19) |    (spaces only) → Enter a four-digit passing year / shared score message | Rule: Same schemas apply to every row; passing year four digits; score uses shared scoreSchema (blank allowed) | — |
| specialization (CAREERS-19-02) |    (spaces only) → Enter a four-digit passing year / shared score message | Rule: Same schemas apply to every row; passing year four digits; score uses shared scoreSchema (blank allowed) | — |
| institution (CAREERS-19-03) |    (spaces only) → Enter a four-digit passing year / shared score message | Rule: Same schemas apply to every row; passing year four digits; score uses shared scoreSchema (blank allowed) | — |
| board (CAREERS-19-04) | __invalid_option__ → Enter a four-digit passing year / shared score message | Try each listed option; reject __invalid_option__. Rule: Same schemas apply to every row; passing year four digits; score uses shared scoreSchema (blank allowed) | — |
| year (CAREERS-19-05) |    (spaces only) → Enter a four-digit passing year / shared score message | Rule: Same schemas apply to every row; passing year four digits; score uses shared scoreSchema (blank allowed) | — |
| score (CAREERS-19-06) | not-a-number → Enter a four-digit passing year / shared score message | Rule: Same schemas apply to every row; passing year four digits; score uses shared scoreSchema (blank allowed) | — |
| grade (CAREERS-19-07) |    (spaces only) → Enter a four-digit passing year / shared score message | Rule: Same schemas apply to every row; passing year four digits; score uses shared scoreSchema (blank allowed) | — |

### Career work history (repeatable)

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| organization (CAREERS-20) | 2025-02-30 → End date must be on or after the start date | Rule: Same bounds for every row; end date cannot precede start date | — |
| designation (CAREERS-20-02) | 2025-02-30 → End date must be on or after the start date | Rule: Same bounds for every row; end date cannot precede start date | — |
| department (CAREERS-20-03) | 2025-02-30 → End date must be on or after the start date | Rule: Same bounds for every row; end date cannot precede start date | — |
| startDate (CAREERS-20-04) | 2025-02-30 → End date must be on or after the start date | Rule: Same bounds for every row; end date cannot precede start date | — |
| endDate (CAREERS-20-05) | 2025-02-30 → End date must be on or after the start date | Rule: Same bounds for every row; end date cannot precede start date | — |
| experience (CAREERS-20-06) | 2025-02-30 → End date must be on or after the start date | Rule: Same bounds for every row; end date cannot precede start date | — |
| responsibilities (CAREERS-20-07) | 2025-02-30 → End date must be on or after the start date | Rule: Same bounds for every row; end date cannot precede start date | — |
| reason (CAREERS-20-08) | 2025-02-30 → End date must be on or after the start date | Rule: Same bounds for every row; end date cannot precede start date | — |

### Career position-specific questions

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| `question-{id}` (CAREERS-21) | __invalid_option__ → Answer this required question | Try each listed option; reject __invalid_option__. Rule: Requiredness and text â‰¤2000 follow the selected positionâ€™s question config; unknown answers rejected | — |

### Career position-specific

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| referenceOne (CAREERS-22) |    (spaces only) → Check this field | Rule: â‰¤500 / â‰¤4000 and parsed to bounded arrays | — |
| skillsText (CAREERS-22-02) |    (spaces only) → Check this field | Rule: â‰¤500 / â‰¤4000 and parsed to bounded arrays | — |

### Career documents

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| resume (CAREERS-23) | malware.exe containing plain text → Choose an allowed file within the size limit | MIME/extension/signature/size/count/filename checked client and server | Wrong type: malware.exe; oversized: MIME/extension/signature/size/count/filename checked client and server |
| photo (CAREERS-23-02) | malware.exe containing plain text → Choose an allowed file within the size limit | MIME/extension/signature/size/count/filename checked client and server | Wrong type: malware.exe; oversized: MIME/extension/signature/size/count/filename checked client and server |
| documents (repeatable) (CAREERS-23-03) | malware.exe containing plain text → Choose an allowed file within the size limit | MIME/extension/signature/size/count/filename checked client and server | Wrong type: malware.exe; oversized: MIME/extension/signature/size/count/filename checked client and server |

### Career declaration

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| declaration (CAREERS-24) |    (spaces only) → Accept the declaration | Rule: must be true | — |

### Career privacy consent

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| privacyConsent (CAREERS-25) |    (spaces only) → Accept the privacy notice | Rule: must be true | — |

### Vacancy editor

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| title (CAREERS-ADMIN-01) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| slug (CAREERS-ADMIN-01-02) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| department (CAREERS-ADMIN-01-03) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| employmentType (CAREERS-ADMIN-01-04) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| location (CAREERS-ADMIN-01-05) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| openings (CAREERS-ADMIN-01-06) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| experience (CAREERS-ADMIN-01-07) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| qualification (CAREERS-ADMIN-01-08) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| salaryRange (CAREERS-ADMIN-01-09) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| description (CAREERS-ADMIN-01-10) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| responsibilities (CAREERS-ADMIN-01-11) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| skills (CAREERS-ADMIN-01-12) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| eligibility (CAREERS-ADMIN-01-13) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| requiredDocuments (CAREERS-ADMIN-01-14) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| questions (CAREERS-ADMIN-01-15) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| startDate (CAREERS-ADMIN-01-16) | 2025-02-30 → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| closingDate (CAREERS-ADMIN-01-17) | 2025-02-30 → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |
| status (CAREERS-ADMIN-01-18) | __invalid_option__ → Check the vacancy details | Try each listed option; reject __invalid_option__. Rule: trim; field-specific requiredness and max/range bounds per strict careerJobSchema | — |

### Recruitment settings

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| notificationEmail (CAREERS-ADMIN-02) | not-an-email → Enter a valid recruitment email and retention period | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |
| retentionMonths (CAREERS-ADMIN-02-02) |    (spaces only) → Enter a valid recruitment email and retention period | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |

### Interview scheduling

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| date (CAREERS-ADMIN-03) | 2025-02-30 → Check the interview details | Try each listed option; reject __invalid_option__. Rule: ISO date; 24-hour time; allowed modes/types; bounded text and URL | — |
| time (CAREERS-ADMIN-03-02) | 2025-02-30 → Check the interview details | Try each listed option; reject __invalid_option__. Rule: ISO date; 24-hour time; allowed modes/types; bounded text and URL | — |
| mode (CAREERS-ADMIN-03-03) | 2025-02-30 → Check the interview details | Try each listed option; reject __invalid_option__. Rule: ISO date; 24-hour time; allowed modes/types; bounded text and URL | — |
| type (CAREERS-ADMIN-03-04) | 2025-02-30 → Check the interview details | Try each listed option; reject __invalid_option__. Rule: ISO date; 24-hour time; allowed modes/types; bounded text and URL | — |
| venue (CAREERS-ADMIN-03-05) | 2025-02-30 → Check the interview details | Try each listed option; reject __invalid_option__. Rule: ISO date; 24-hour time; allowed modes/types; bounded text and URL | — |
| meetingLink (CAREERS-ADMIN-03-06) | 2025-02-30 → Check the interview details | Try each listed option; reject __invalid_option__. Rule: ISO date; 24-hour time; allowed modes/types; bounded text and URL | — |
| instructions (CAREERS-ADMIN-03-07) | 2025-02-30 → Check the interview details | Try each listed option; reject __invalid_option__. Rule: ISO date; 24-hour time; allowed modes/types; bounded text and URL | — |

### Evaluation

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| qualification (CAREERS-ADMIN-04) |    (spaces only) → Check the evaluation scores | Rule: each score 0â€“5; comments â‰¤5000 | — |
| experience (CAREERS-ADMIN-04-02) |    (spaces only) → Check the evaluation scores | Rule: each score 0â€“5; comments â‰¤5000 | — |
| communication (CAREERS-ADMIN-04-03) |    (spaces only) → Check the evaluation scores | Rule: each score 0â€“5; comments â‰¤5000 | — |
| subjectKnowledge (CAREERS-ADMIN-04-04) |    (spaces only) → Check the evaluation scores | Rule: each score 0â€“5; comments â‰¤5000 | — |
| overallSuitability (CAREERS-ADMIN-04-05) |    (spaces only) → Check the evaluation scores | Rule: each score 0â€“5; comments â‰¤5000 | — |
| comments (CAREERS-ADMIN-04-06) |    (spaces only) → Check the evaluation scores | Rule: each score 0â€“5; comments â‰¤5000 | — |

### Applicant status and notes

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| status (CAREERS-ADMIN-05) | __invalid_option__ → Check the application update | Try each listed option; reject __invalid_option__. Rule: fixed status enum; notes â‰¤10000 | — |
| notes (CAREERS-ADMIN-05-02) | __invalid_option__ → Check the application update | Try each listed option; reject __invalid_option__. Rule: fixed status enum; notes â‰¤10000 | — |

### Contact directions

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| travel mode (SEARCH-05) | __invalid_option__ → Enter a starting location | Try each listed option; reject __invalid_option__. Rule: mode allowlist; trimmed origin bound before map URL generation | — |
| starting location (SEARCH-05-02) | __invalid_option__ → Enter a starting location | Try each listed option; reject __invalid_option__. Rule: mode allowlist; trimmed origin bound before map URL generation | — |

### Admin login

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| email (ADMIN-01) | not-an-email → Enter valid credentials | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |
| password (ADMIN-01-02) |    (spaces only) → Enter valid credentials | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |

### Change password

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| currentPassword (ADMIN-02) |    (spaces only) → Password does not meet requirements | Rule: current password nonempty; new password minimum 8 and bounded | — |
| newPassword (ADMIN-02-02) |    (spaces only) → Password does not meet requirements | Rule: current password nonempty; new password minimum 8 and bounded | — |

### Admin profile

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| displayName (ADMIN-03) | malware.exe containing plain text → Check profile details | 2â€“80; photo blank or HTTPS URL | Wrong type: malware.exe; oversized: 2â€“80; photo blank or HTTPS URL |
| photoURL (ADMIN-03-02) | malware.exe containing plain text → Check profile details | 2â€“80; photo blank or HTTPS URL | Wrong type: malware.exe; oversized: 2â€“80; photo blank or HTTPS URL |

### Role editor

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| role name (ADMIN-04) | __invalid_option__ → Enter a valid role | Try each listed option; reject __invalid_option__. Rule: bounded name, description and permission enum list | — |
| description (ADMIN-04-02) | __invalid_option__ → Enter a valid role | Try each listed option; reject __invalid_option__. Rule: bounded name, description and permission enum list | — |
| permissions (ADMIN-04-03) | __invalid_option__ → Enter a valid role | Try each listed option; reject __invalid_option__. Rule: bounded name, description and permission enum list | — |

### Create administrator

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| name (ADMIN-05) | __invalid_option__ → Check administrator details | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |
| email (ADMIN-05-02) | not-an-email → Check administrator details | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |
| roleId (ADMIN-05-03) | __invalid_option__ → Check administrator details | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |

### Assign role

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| uid (ADMIN-06) | __invalid_option__ → Provide a valid user UID and role selection | Try each listed option; reject __invalid_option__. Rule: UID/role bounded; role null only for removal | — |
| roleId (ADMIN-06-02) | __invalid_option__ → Provide a valid user UID and role selection | Try each listed option; reject __invalid_option__. Rule: UID/role bounded; role null only for removal | — |

### News manager

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| title (ADMIN-07) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: field bounds, date, enums, URL and date-range checks required | — |
| date (ADMIN-07-02) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: field bounds, date, enums, URL and date-range checks required | — |
| category (ADMIN-07-03) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: field bounds, date, enums, URL and date-range checks required | — |
| body (ADMIN-07-04) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: field bounds, date, enums, URL and date-range checks required | — |
| class (ADMIN-07-05) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: field bounds, date, enums, URL and date-range checks required | — |
| session (ADMIN-07-06) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: field bounds, date, enums, URL and date-range checks required | — |
| document URL/name (ADMIN-07-07) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: field bounds, date, enums, URL and date-range checks required | — |
| search (ADMIN-07-08) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: field bounds, date, enums, URL and date-range checks required | — |
| status/category/class/session/date filters (ADMIN-07-09) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: field bounds, date, enums, URL and date-range checks required | — |

### CBSE notice editor

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| title (ADMIN-08) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| noticeNumber (ADMIN-08-02) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| categories (ADMIN-08-03) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| tags (ADMIN-08-04) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| audience (ADMIN-08-05) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| classes (ADMIN-08-06) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| subjects (ADMIN-08-07) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| session (ADMIN-08-08) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| publicationDate (ADMIN-08-09) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| effectiveDate (ADMIN-08-10) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| languages (ADMIN-08-11) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |
| document fields (ADMIN-08-12) | 2025-02-30 → Check notice details | Try each listed option; reject __invalid_option__. Rule: `cbseNoticeEditableSchema`; list and URL constraints | — |

### JSON record manager

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| staff name (ADMIN-09) | malware.exe containing plain text → Check record details | resource-specific schema; image URL HTTPS; field-specific bounds | Wrong type: malware.exe; oversized: resource-specific schema; image URL HTTPS; field-specific bounds |
| photoUrl (ADMIN-09-02) | malware.exe containing plain text → Check record details | resource-specific schema; image URL HTTPS; field-specific bounds | Wrong type: malware.exe; oversized: resource-specific schema; image URL HTTPS; field-specific bounds |
| photoAlt; resource-specific JSON fields (ADMIN-09-03) | malware.exe containing plain text → Check record details | resource-specific schema; image URL HTTPS; field-specific bounds | Wrong type: malware.exe; oversized: resource-specific schema; image URL HTTPS; field-specific bounds |

### Page/block/settings editors

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| page title/slug (ADMIN-10) | __invalid_option__ → Check page/settings details | Try each listed option; reject __invalid_option__. Rule: page/block/settings-specific strict schema | — |
| block content (ADMIN-10-02) | __invalid_option__ → Check page/settings details | Try each listed option; reject __invalid_option__. Rule: page/block/settings-specific strict schema | — |
| settings key/value and page metadata (ADMIN-10-03) | __invalid_option__ → Check page/settings details | Try each listed option; reject __invalid_option__. Rule: page/block/settings-specific strict schema | — |

### Submission notes

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| note (ADMIN-11) |    (spaces only) → Enter a note | Rule: trim; bounded length; reject blank | — |

### Manual enquiry

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| name (ADMIN-12) |    (spaces only) → Enter a valid name | Rule: shared person-name rule; trim; bounded | — |
| phone (ADMIN-12-02) | 987654321 (9 digits) → Enter a valid phone number | Valid: 9876543210; also try 6876543210; reject 5876543210 and 987654321. | — |
| email (ADMIN-12-03) | not-an-email → Enter a valid email | Maximum 254; maximum + 1 is 255. | — |
| subject (ADMIN-12-04) | __invalid_option__ → Choose a subject | Try each listed option; reject __invalid_option__. Rule: fixed subject allowlist | — |
| message (ADMIN-12-05) | not-a-number → Enter a message with at least 10 characters | Minimum 10; maximum 500; maximum + 1 is 501. | — |

### Admin search

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| admin section search (ADMIN-13) |    (spaces only) → Search is too long | Maximum 100; maximum + 1 is 101. | — |

### CBSE public board

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| search (FILTER-01) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| category (FILTER-01-02) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| tag (FILTER-01-03) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| class (FILTER-01-04) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| session (FILTER-01-05) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| audience (FILTER-01-06) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| language (FILTER-01-07) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| fromDate (FILTER-01-08) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| toDate (FILTER-01-09) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| sort (FILTER-01-10) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |
| page (FILTER-01-11) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; choices from loaded options; valid date range; sort allowlist; page positive integer | — |

### Admin CBSE board

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| search (FILTER-02) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; enum filters; valid date range; sort/page bounds | — |
| status (FILTER-02-02) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; enum filters; valid date range; sort/page bounds | — |
| category (FILTER-02-03) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; enum filters; valid date range; sort/page bounds | — |
| class (FILTER-02-04) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; enum filters; valid date range; sort/page bounds | — |
| session (FILTER-02-05) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; enum filters; valid date range; sort/page bounds | — |
| fromDate (FILTER-02-06) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; enum filters; valid date range; sort/page bounds | — |
| toDate (FILTER-02-07) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; enum filters; valid date range; sort/page bounds | — |
| sort (FILTER-02-08) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; enum filters; valid date range; sort/page bounds | — |
| page (FILTER-02-09) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded text; enum filters; valid date range; sort/page bounds | — |

### Admin news board

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| search (FILTER-03) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded search, fixed options, valid date range, valid sort/page | — |
| status (FILTER-03-02) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded search, fixed options, valid date range, valid sort/page | — |
| category (FILTER-03-03) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded search, fixed options, valid date range, valid sort/page | — |
| class (FILTER-03-04) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded search, fixed options, valid date range, valid sort/page | — |
| session (FILTER-03-05) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded search, fixed options, valid date range, valid sort/page | — |
| fromDate (FILTER-03-06) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded search, fixed options, valid date range, valid sort/page | — |
| toDate (FILTER-03-07) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded search, fixed options, valid date range, valid sort/page | — |
| sort (FILTER-03-08) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded search, fixed options, valid date range, valid sort/page | — |
| page (FILTER-03-09) | 2025-02-30 → Invalid filter | Try each listed option; reject __invalid_option__. Rule: bounded search, fixed options, valid date range, valid sort/page | — |

### Career application list

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| search (FILTER-04) | __invalid_option__ → Search or status filter is invalid | Try each listed option; reject __invalid_option__. Rule: search â‰¤100; fixed status enum; positive bounded page | — |
| status (FILTER-04-02) | __invalid_option__ → Search or status filter is invalid | Try each listed option; reject __invalid_option__. Rule: search â‰¤100; fixed status enum; positive bounded page | — |
| page (FILTER-04-03) | __invalid_option__ → Search or status filter is invalid | Try each listed option; reject __invalid_option__. Rule: search â‰¤100; fixed status enum; positive bounded page | — |

### Shared admin upload

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| file/folder (UPLOAD-01) | malware.exe containing plain text → Choose a supported upload folder/file | extension/MIME/size/name; folder allowlist | Wrong type: malware.exe; oversized: extension/MIME/size/name; folder allowlist |

### Careers interviews

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| feedback (DISC-UI-01) |    (spaces only) → Feedback must be 5000 characters or fewer | Maximum 5000; maximum + 1 is 5001. | — |
| result (DISC-UI-02) |    (spaces only) → Result must be 1000 characters or fewer | Maximum 1000; maximum + 1 is 1001. | — |

### Sitemap

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| query (DISC-UI-03) |    (spaces only) → Search is limited to 100 characters | Maximum 100; maximum + 1 is 101. | — |

### Career field component

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| dynamic application field (DISC-UI-04) | 2025-02-30 → Field-specific application error | Valid: learner@example.com; reject 255-character address; max is 254 when specified. | — |

### Document list

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| class filter (DISC-UI-05) | __invalid_option__ → Choose a listed class | Try each listed option; reject __invalid_option__. Rule: only classes loaded for page | — |

### Shared search

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| search (DISC-UI-06) |    (spaces only) → Search must be 100 characters or fewer | Maximum 100; maximum + 1 is 101. | — |

### Shared filter

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| filter value (DISC-UI-07) | __invalid_option__ → Choose a listed filter | Try each listed option; reject __invalid_option__. Rule: values restricted to supplied option list | — |

### Shared submission table

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| submission status (DISC-UI-08) | __invalid_option__ → Choose a valid status | Try each listed option; reject __invalid_option__. Rule: enum new/contacted/closed | — |

### Block editor

| Field (ID) | Invalid input → exact expected message | Boundary values | File tests |
|---|---|---|---|
| list items (DISC-UI-09) |    (spaces only) → Page content is invalid | Rule: page block item validation | — |
| block text (DISC-UI-10) |    (spaces only) → Page content is invalid | Rule: page block text validation | — |

## API routes

Set ADMIN_COOKIE to a valid session cookie pair for protected routes. Without it, protected routes should return 401 before body validation. Each route has an unknown-field case and a bad/empty case.

### src/app/api/admin/[resource]/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/admin/pages" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/admin/pages" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/audit-log/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/admin/audit-log?unexpectedValidationProbe=1" -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/applications/[applicationId]/documents/[documentId]/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/admin/careers/applications/application-id/documents/document-id?unexpectedValidationProbe=1" -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/applications/[applicationId]/route.ts

- Extra unknown field / invalid request:
  curl -i -X PATCH "$BASE/api/admin/careers/applications/application-id" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X PATCH "$BASE/api/admin/careers/applications/application-id" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/applications/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/admin/careers/applications?unexpectedValidationProbe=1" -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/evaluations/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/admin/careers/evaluations" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/admin/careers/evaluations" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/interviews/[interviewId]/route.ts

- Extra unknown field / invalid request:
  curl -i -X PATCH "$BASE/api/admin/careers/interviews/interview-id" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X PATCH "$BASE/api/admin/careers/interviews/interview-id" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/interviews/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/admin/careers/interviews" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/admin/careers/interviews" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/jobs/[jobId]/route.ts

- Extra unknown field / invalid request:
  curl -i -X PATCH "$BASE/api/admin/careers/jobs/job-id" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X PATCH "$BASE/api/admin/careers/jobs/job-id" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/jobs/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/admin/careers/jobs" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/admin/careers/jobs" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/reports/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/admin/careers/reports?unexpectedValidationProbe=1" -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/careers/settings/route.ts

- Extra unknown field / invalid request:
  curl -i -X PATCH "$BASE/api/admin/careers/settings" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X PATCH "$BASE/api/admin/careers/settings" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/cbse-notices/route.ts

- Extra unknown field / invalid request:
  curl -i -X PATCH "$BASE/api/admin/cbse-notices" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X PATCH "$BASE/api/admin/cbse-notices" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/me/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/admin/me?unexpectedValidationProbe=1" -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/profile/route.ts

- Extra unknown field / invalid request:
  curl -i -X PATCH "$BASE/api/admin/profile" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X PATCH "$BASE/api/admin/profile" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/roles/assign/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/admin/roles/assign" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/admin/roles/assign" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/roles/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/admin/roles" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/admin/roles" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/session/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/admin/session" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/admin/session" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/sessions/route.ts

- Extra unknown field / invalid request:
  curl -i -X DELETE "$BASE/api/admin/sessions" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/submission-attachment/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/admin/submission-attachment?unexpectedValidationProbe=1" -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/admin/users/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/admin/users" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/admin/users" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/analytics/visit/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/analytics/visit" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}'
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/careers/applications/confirmation/[applicationId]/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/careers/applications/confirmation/application-id?unexpectedValidationProbe=1"
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/careers/applications/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/careers/applications" -F 'application={"unexpectedValidationProbe":true}' -F 'resume=@README.md'
- Empty or malformed body:
  curl -i -X POST "$BASE/api/careers/applications" -F 'application={}' -F 'resume=@README.md'
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/careers/contact/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/careers/contact?unexpectedValidationProbe=1"
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/careers/jobs/[slug]/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/careers/jobs/sample-job?unexpectedValidationProbe=1"
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/careers/jobs/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/careers/jobs?unexpectedValidationProbe=1"
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/cbse-notices/[noticeId]/favorite/route.ts

- Extra unknown field / invalid request:
  curl -i -X PATCH "$BASE/api/cbse-notices/0000000000000000000000000000000000000000000000000000000000000000/favorite" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}'
- Empty or malformed body:
  curl -i -X PATCH "$BASE/api/cbse-notices/0000000000000000000000000000000000000000000000000000000000000000/favorite" -H "Content-Type: application/json" -d '{}'
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/cbse-notices/favorites/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/cbse-notices/favorites?unexpectedValidationProbe=1"
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/cbse-notices/route.ts

- Extra unknown field / invalid request:
  curl -i -X GET "$BASE/api/cbse-notices?unexpectedValidationProbe=1"
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/cbse/sync/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/cbse/sync" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/cloudinary/sign/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/cloudinary/sign" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/cloudinary/sign" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

### src/app/api/forms/[type]/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/forms/enquiry" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}'
- Empty or malformed body:
  curl -i -X POST "$BASE/api/forms/enquiry" -H "Content-Type: application/json" -d '{}'
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/forms/admission/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/forms/admission" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}'
- Empty or malformed body:
  curl -i -X POST "$BASE/api/forms/admission" -H "Content-Type: application/json" -d '{}'
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/privacy/data-request/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/privacy/data-request" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}'
- Empty or malformed body:
  curl -i -X POST "$BASE/api/privacy/data-request" -H "Content-Type: application/json" -d '{}'
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/revalidate/pages/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/revalidate/pages" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}'
- Empty or malformed body:
  curl -i -X POST "$BASE/api/revalidate/pages" -H "Content-Type: application/json" -d '{}'
- Expected: 400/422 validation JSON; strict schemas reject unexpectedValidationProbe.

### src/app/api/revalidate/route.ts

- Extra unknown field / invalid request:
  curl -i -X POST "$BASE/api/revalidate" -H "Content-Type: application/json" -d '{"unexpectedValidationProbe":true}' -H "Cookie: $ADMIN_COOKIE"
- Empty or malformed body:
  curl -i -X POST "$BASE/api/revalidate" -H "Content-Type: application/json" -d '{}' -H "Cookie: $ADMIN_COOKIE"
- Expected: 401 with { error } without ADMIN_COOKIE; with a valid cookie, 400/422 validation JSON and the unknown key rejected.

