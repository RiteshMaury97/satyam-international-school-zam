# Validation Manual Test Sheet

Field-level checks derived from VALIDATION_REGISTRY.md. For writes, use a disposable local database.

## Forms and controls
### CONTACT-01 — Enquiry / complaint / name
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CONTACT-02 — Enquiry / complaint / phone
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CONTACT-03 — Enquiry / complaint / email
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CONTACT-04 — Enquiry / subject
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CONTACT-05 — Complaint / category
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CONTACT-06 — Enquiry / complaint / message
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CONTACT-07 — Enquiry / complaint / website
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PARENT-01 — Parent complaint / parentName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PARENT-02 — Parent complaint / phone
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PARENT-03 — Parent complaint / studentName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PARENT-04 — Parent complaint / classSection
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PARENT-05 — Parent complaint / category
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PARENT-06 — Parent complaint / incidentDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PARENT-07 — Parent complaint / message
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PARENT-08 — Parent complaint / website
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### STUDENT-01 — Student complaint / studentName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### STUDENT-02 — Student complaint / classSection
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### STUDENT-03 — Student complaint / rollNumber
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### STUDENT-04 — Student complaint / category
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### STUDENT-05 — Student complaint / message
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### STUDENT-06 — Student complaint / attachment
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### STUDENT-07 — Student complaint / website
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PRIVACY-01 — Privacy request / name
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PRIVACY-02 — Privacy request / email
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PRIVACY-03 — Privacy request / requestType
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PRIVACY-04 — Privacy request / details
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### PRIVACY-05 — Privacy request / website
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-01 — Admission / studentName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-02 — Admission / dateOfBirth
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-03 — Admission / gender
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-04 — Admission / aadhaarNumber
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-05 — Admission / panNumber
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-06 — Admission / classApplyingFor
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-07 — Admission / fatherName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-08 — Admission / motherName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-09 — Admission / guardianIsParent
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-10 — Admission / guardianName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-11 — Admission / guardianRelation
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-12 — Admission / phone
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-13 — Admission / email
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-14 — Admission / previousSchool
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-15 — Admission / previousSchoolAddress
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-16 — Admission / lastClassPassed
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-17 — Admission / board
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-18 — Admission / previousRollNumber
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-19 — Admission / previousResult
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-20 — Admission / address
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-21 — Admission / message
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-22 — Admission uploads / studentPhoto
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-22-02 — Admission uploads / marksheet
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-22-03 — Admission uploads / birthCertificate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-22-04 — Admission uploads / studentAadhaar
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-22-05 — Admission uploads / fatherAadhaar
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-22-06 — Admission uploads / motherAadhaar
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-22-07 — Admission uploads / transferCertificate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMISSION-23 — Admission / consent
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-01 — Career application / jobId
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-02 — Career application / fullName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-03 — Career application / parentName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-04 — Career application / dob
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-05 — Career application / gender
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-06 — Career application / phone
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-07 — Career application / email
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-08 — Career application / address
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-09 — Career application / city
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-10 — Career application / state
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-11 — Career application / pin
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-12 — Career application / employmentType
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-13 — Career application / subject
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-14 — Career application / employmentStatus
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-15 — Career application / expectedSalary
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-16 — Career application / organization
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-17 — Career application / designation
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-18 — Career application / joiningDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-19 — Career education (repeatable) / qualification
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-19-02 — Career education (repeatable) / specialization
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-19-03 — Career education (repeatable) / institution
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-19-04 — Career education (repeatable) / board
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-19-05 — Career education (repeatable) / year
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-19-06 — Career education (repeatable) / score
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-19-07 — Career education (repeatable) / grade
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-20 — Career work history (repeatable) / organization
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-20-02 — Career work history (repeatable) / designation
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-20-03 — Career work history (repeatable) / department
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-20-04 — Career work history (repeatable) / startDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-20-05 — Career work history (repeatable) / endDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-20-06 — Career work history (repeatable) / experience
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-20-07 — Career work history (repeatable) / responsibilities
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-20-08 — Career work history (repeatable) / reason
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-21 — Career position-specific questions / `question-{id}`
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-22 — Career position-specific / referenceOne
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-22-02 — Career position-specific / skillsText
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-23 — Career documents / resume
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-23-02 — Career documents / photo
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-23-03 — Career documents / documents (repeatable)
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-24 — Career declaration / declaration
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-25 — Career privacy consent / privacyConsent
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-26 — Career application / turnstileToken
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01 — Vacancy editor / title
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-02 — Vacancy editor / slug
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-03 — Vacancy editor / department
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-04 — Vacancy editor / employmentType
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-05 — Vacancy editor / location
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-06 — Vacancy editor / openings
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-07 — Vacancy editor / experience
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-08 — Vacancy editor / qualification
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-09 — Vacancy editor / salaryRange
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-10 — Vacancy editor / description
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-11 — Vacancy editor / responsibilities
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-12 — Vacancy editor / skills
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-13 — Vacancy editor / eligibility
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-14 — Vacancy editor / requiredDocuments
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-15 — Vacancy editor / questions
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-16 — Vacancy editor / startDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-17 — Vacancy editor / closingDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-01-18 — Vacancy editor / status
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-02 — Recruitment settings / notificationEmail
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-02-02 — Recruitment settings / retentionMonths
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-03 — Interview scheduling / date
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-03-02 — Interview scheduling / time
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-03-03 — Interview scheduling / mode
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-03-04 — Interview scheduling / type
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-03-05 — Interview scheduling / venue
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-03-06 — Interview scheduling / meetingLink
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-03-07 — Interview scheduling / instructions
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-04 — Evaluation / qualification
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-04-02 — Evaluation / experience
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-04-03 — Evaluation / communication
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-04-04 — Evaluation / subjectKnowledge
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-04-05 — Evaluation / overallSuitability
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-04-06 — Evaluation / comments
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-05 — Applicant status and notes / status
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### CAREERS-ADMIN-05-02 — Applicant status and notes / notes
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-01 — Public careers apply route / job query parameter
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-02 — Public CBSE notices / cursor
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-03 — Admin recruitment / status
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-03-02 — Admin recruitment / search
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-04 — Admin submissions / search
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-04-02 — Admin submissions / status
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-04-03 — Admin submissions / type
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-04-04 — Admin submissions / id
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-05 — Contact directions / travel mode
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### SEARCH-05-02 — Contact directions / starting location
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-01 — Admin login / email
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-01-02 — Admin login / password
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-02 — Change password / currentPassword
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-02-02 — Change password / newPassword
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-03 — Admin profile / displayName
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-03-02 — Admin profile / photoURL
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-04 — Role editor / role name
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-04-02 — Role editor / description
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-04-03 — Role editor / permissions
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-05 — Create administrator / name
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-05-02 — Create administrator / email
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-05-03 — Create administrator / roleId
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-06 — Assign role / uid
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-06-02 — Assign role / roleId
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-07 — News manager / title
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-07-02 — News manager / date
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-07-03 — News manager / category
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-07-04 — News manager / body
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-07-05 — News manager / class
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-07-06 — News manager / session
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-07-07 — News manager / document URL/name
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-07-08 — News manager / search
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-07-09 — News manager / status/category/class/session/date filters
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08 — CBSE notice editor / title
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-02 — CBSE notice editor / noticeNumber
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-03 — CBSE notice editor / categories
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-04 — CBSE notice editor / tags
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-05 — CBSE notice editor / audience
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-06 — CBSE notice editor / classes
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-07 — CBSE notice editor / subjects
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-08 — CBSE notice editor / session
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-09 — CBSE notice editor / publicationDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-10 — CBSE notice editor / effectiveDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-11 — CBSE notice editor / languages
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-08-12 — CBSE notice editor / document fields
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-09 — JSON record manager / staff name
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-09-02 — JSON record manager / photoUrl
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-09-03 — JSON record manager / photoAlt; resource-specific JSON fields
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-10 — Page/block/settings editors / page title/slug
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-10-02 — Page/block/settings editors / block content
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-10-03 — Page/block/settings editors / settings key/value and page metadata
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-11 — Submission notes / note
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-12 — Manual enquiry / name
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-12-02 — Manual enquiry / phone
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-12-03 — Manual enquiry / email
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-12-04 — Manual enquiry / subject
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-12-05 — Manual enquiry / message
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### ADMIN-13 — Admin search / admin section search
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01 — CBSE public board / search
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-02 — CBSE public board / category
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-03 — CBSE public board / tag
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-04 — CBSE public board / class
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-05 — CBSE public board / session
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-06 — CBSE public board / audience
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-07 — CBSE public board / language
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-08 — CBSE public board / fromDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-09 — CBSE public board / toDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-10 — CBSE public board / sort
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-01-11 — CBSE public board / page
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-02 — Admin CBSE board / search
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-02-02 — Admin CBSE board / status
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-02-03 — Admin CBSE board / category
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-02-04 — Admin CBSE board / class
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-02-05 — Admin CBSE board / session
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-02-06 — Admin CBSE board / fromDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-02-07 — Admin CBSE board / toDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-02-08 — Admin CBSE board / sort
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-02-09 — Admin CBSE board / page
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-03 — Admin news board / search
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-03-02 — Admin news board / status
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-03-03 — Admin news board / category
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-03-04 — Admin news board / class
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-03-05 — Admin news board / session
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-03-06 — Admin news board / fromDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-03-07 — Admin news board / toDate
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-03-08 — Admin news board / sort
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-03-09 — Admin news board / page
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-04 — Career application list / search
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-04-02 — Career application list / status
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### FILTER-04-03 — Career application list / page
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### UPLOAD-01 — Shared admin upload / file/folder
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-01 — Visitor analytics / path
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-02 — Revalidate content / type
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-02-02 — Revalidate content / slug
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-03 — Revalidate page / slug
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-04 — Favorite notice / noticeId
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-04-02 — Favorite notice / favorite action
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-05 — Admin careers evaluation / applicationId
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-05-02 — Admin careers evaluation / five scores
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-05-03 — Admin careers evaluation / comments
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-06 — Admin interview create/update / applicationId/date/time/mode/type/venue/link/instructions/interviewers/feedback/result
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-07 — Admin applicant update / status
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-07-02 — Admin applicant update / notes
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

### REQUEST-07-03 — Admin applicant update / interview
- [ ] Empty submit/value: expect the field error shown for this field in the registry; form submission is blocked.
- [ ] Invalid value: violate the field rule; expect a connected inline error and rejected submission.
- [ ] Boundary: test min/max edges and just outside each edge; expect edge values accepted and outside values rejected.
- [ ] Very long value: paste 10,000 characters; expect bounded input or validation rejection.
- [ ] Special characters: try Unicode, quotes, markup, and punctuation; expect safe rendering and schema-consistent result.
- [ ] Wrong/big file: for file fields, submit wrong MIME/signature and a file above the limit; expect rejection.
- [ ] Direct API: submit malformed data and an extra unknown property; expect a 4xx validation response.

## API routes
### `src/app/api/admin/[resource]/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/audit-log/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/applications/[applicationId]/documents/[documentId]/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/applications/[applicationId]/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/applications/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/evaluations/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/interviews/[interviewId]/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/interviews/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/jobs/[jobId]/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/jobs/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/reports/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/careers/settings/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/cbse-notices/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/me/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/profile/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/roles/assign/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/roles/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/session/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/sessions/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/submission-attachment/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/admin/users/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/analytics/visit/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/careers/applications/confirmation/[applicationId]/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/careers/applications/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/careers/contact/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/careers/jobs/[slug]/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/careers/jobs/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/cbse/sync/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/cbse-notices/[noticeId]/favorite/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/cbse-notices/favorites/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/cbse-notices/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/cloudinary/sign/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/forms/[type]/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/forms/admission/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/privacy/data-request/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/revalidate/pages/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

### `src/app/api/revalidate/route.ts`
- [ ] Empty/malformed request: expect a documented 4xx JSON error (authentication errors may precede validation on protected routes).
- [ ] Invalid field and boundary values: expect schema rejection outside bounds and acceptance at valid bounds.
- [ ] Very long and special-character values: expect bounded rejection or safe normalized handling.
- [ ] Extra unknown field: expect strict schema rejection.
- [ ] Wrong/big file (upload routes): expect a 4xx MIME/signature/size rejection.

## Public API curl commands
Use a disposable server/database when invoking write endpoints.
```sh
BASE=http://localhost:3000
curl -i -X POST "$BASE/api/forms/enquiry" -H "Content-Type: application/json" -d '{}'
curl -i -X POST "$BASE/api/forms/parent-complaint" -H "Content-Type: application/json" -d '{}'
curl -i -X POST "$BASE/api/forms/student-complaint" -H "Content-Type: application/json" -d '{}'
curl -i -X POST "$BASE/api/forms/admission" -H "Content-Type: application/json" -d '{}'
curl -i -X POST "$BASE/api/privacy/data-request" -H "Content-Type: application/json" -d '{}'
curl -i "$BASE/api/careers/jobs"
curl -i "$BASE/api/careers/jobs/example"
curl -i "$BASE/api/cbse-notices"
curl -i -X POST "$BASE/api/analytics/visit" -H "Content-Type: application/json" -H "x-sis-analytics-consent: true" -d '{"path":"/"}'
```
