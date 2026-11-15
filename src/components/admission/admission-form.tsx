"use client";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { Button } from "@/components/shared/ui/Button";

import { Turnstile } from "@marsidev/react-turnstile";
import { useEffect, useState, type FormEvent } from "react";
import {
  CalendarBlank,
  CheckCircle,
  FileArrowUp,
  GraduationCap,
  Info,
  Paperclip,
  UsersThree,
} from "@phosphor-icons/react";
import {
  admissionEnquirySchema,
  type AdmissionEnquiryInput,
} from "@/lib/admission-schema";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import { FormSection } from "@/components/shared/form/FormSection";
import { FieldError } from "@/components/shared/form/FieldError";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { ADMISSION_BOARDS, ADMISSION_CLASSES } from "@/lib/admission-options";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import { readValidationFailure } from "@/lib/validation/client-errors";
import { ageOnDate, isoDateSchema } from "@/lib/validation/fields";

const steps = [
  "Student Details",
  "Parent / Guardian",
  "Academic Details",
  "Upload Documents",
  "Review & Submit",
];
const uploadFields = [
  ["studentPhoto", "Student's Photograph", true],
  ["marksheet", "Previous School Result / Mark Sheet", true],
  ["birthCertificate", "Birth Certificate", true],
  ["studentAadhaar", "Aadhaar Card (Student)", true],
  ["fatherAadhaar", "Aadhaar Card (Father)", true],
  ["motherAadhaar", "Aadhaar Card (Mother)", true],
  ["transferCertificate", "Transfer / School Leaving Certificate", false],
] as const;

const draftKey = "sis-admission-draft-v1";
const emptyValues: Record<string, string | boolean> = {
  studentName: "",
  gender: "",
  aadhaarNumber: "",
  panNumber: "",
  dateOfBirth: "",
  classApplyingFor: "",
  fatherName: "",
  motherName: "",
  guardianIsParent: false,
  guardianName: "",
  guardianRelation: "",
  phone: "",
  email: "",
  address: "",
  previousSchool: "",
  previousSchoolAddress: "",
  lastClassPassed: "",
  board: "",
  previousRollNumber: "",
  previousResult: "",
  message: "",
  consent: false,
  website: "",
};
const stepFields: Record<number, string[]> = {
  0: [
    "studentName",
    "gender",
    "aadhaarNumber",
    "panNumber",
    "dateOfBirth",
    "classApplyingFor",
  ],
  1: [
    "fatherName",
    "motherName",
    "guardianIsParent",
    "guardianName",
    "guardianRelation",
    "phone",
    "email",
  ],
  2: [
    "previousSchool",
    "previousSchoolAddress",
    "lastClassPassed",
    "board",
    "previousRollNumber",
    "previousResult",
    "address",
    "message",
  ],
  4: ["consent"],
};
const fieldStep: Record<string, number> = Object.fromEntries(
  Object.entries(stepFields).flatMap(([stepNumber, fields]) =>
    fields.map((field) => [field, Number(stepNumber)]),
  ),
);
function isAllowedUpload(key: string, file: File): boolean {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const photo = key === "studentPhoto";
  const extensionMatches =
    file.type === "image/jpeg"
      ? ["jpg", "jpeg"].includes(extension ?? "")
      : file.type === "image/png"
        ? extension === "png"
        : file.type === "application/pdf" && !photo
          ? extension === "pdf"
          : false;
  const safeName =
    file.name.length > 0 &&
    file.name.length <= 180 &&
    !/[\\/\u0000-\u001f\u007f]/.test(file.name) &&
    file.name !== "." &&
    file.name !== "..";
  return Boolean(extensionMatches && safeName && file.size > 0);
}

function TextField({
  name,
  label,
  type = "text",
  required = false,
  values,
  setValues,
  error,
  placeholder = "",
  hint,
}: {
  name: keyof AdmissionEnquiryInput;
  label: string;
  type?: string;
  required?: boolean;
  values: Record<string, string | boolean>;
  setValues: (name: string, value: string | boolean) => void;
  error?: string;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <FormField
      label={label}
      required={required}
      error={error}
      hint={hint}
      htmlFor={name}
      labelClassName="block text-sm font-semibold text-text-primary"
    >
      {type === "date" ? (
        <DatePicker
          id={name}
          className={inputClassName}
          type="date"
          required={required}
          value={String(values[name] ?? "")}
          onChange={(event) => setValues(name, event.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <input
          id={name}
          className={inputClassName}
          type={type}
          required={required}
          value={String(values[name] ?? "")}
          onChange={(e) => setValues(name, e.target.value)}
          placeholder={placeholder}
        />
      )}
    </FormField>
  );
}

export function AdmissionForm() {
  const [step, setStep] = useState(0);
  const [values, setFormValues] =
    useState<Record<string, string | boolean>>(emptyValues);
  const [files, setFiles] = useState<Record<string, File>>({});
  const [token, setToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [draftStatus, setDraftStatus] = useState(
    "Drafts are saved in this browser.",
  );
  const birthDate = String(values.dateOfBirth ?? "");
  const applyingClass = String(values.classApplyingFor ?? "");
  const usualMinimumAge =
    applyingClass === "Nursery"
      ? 3
      : applyingClass === "LKG"
        ? 4
        : applyingClass === "UKG"
          ? 5
          : applyingClass.startsWith("Class ")
            ? Number(applyingClass.slice(6)) + 5
            : null;
  const classAgeHint =
    birthDate &&
    usualMinimumAge !== null &&
    isoDateSchema.safeParse(birthDate).success &&
    ageOnDate(birthDate) < usualMinimumAge
      ? `The student is below the usual minimum age of ${usualMinimumAge} for ${applyingClass}. The school office will review this.`
      : undefined;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftKey);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          values?: Record<string, unknown>;
          step?: unknown;
        };
        const restored = { ...emptyValues };
        for (const key of Object.keys(emptyValues)) {
          if (
            key === "aadhaarNumber" ||
            key === "panNumber" ||
            key === "website"
          )
            continue;
          const value = parsed.values?.[key];
          if (typeof value === typeof emptyValues[key])
            restored[key] = value as string | boolean;
        }
        setFormValues(restored);
        if (typeof parsed.step === "number" && Number.isInteger(parsed.step)) {
          setStep(Math.max(0, Math.min(4, parsed.step)));
        }
        setDraftStatus(
          "Draft restored. Re-enter Aadhaar/PAN and reselect documents for privacy.",
        );
      }
    } catch {
      try {
        localStorage.removeItem(draftKey);
      } catch {
        /* Storage can be disabled by browser policy. */
      }
      setDraftStatus(
        "A saved draft could not be read. You can start a new one.",
      );
    } finally {
      setDraftLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!draftLoaded || success) return;
    const timeout = window.setTimeout(() => {
      const draftValues = { ...values };
      delete draftValues.aadhaarNumber;
      delete draftValues.panNumber;
      delete draftValues.website;
      try {
        localStorage.setItem(
          draftKey,
          JSON.stringify({ values: draftValues, step }),
        );
        setDraftStatus(
          "Draft autosaved. Aadhaar/PAN and uploaded files are not stored in the browser.",
        );
      } catch {
        setDraftStatus(
          "Autosave is unavailable in this browser. Use Save Draft or keep this tab open.",
        );
      }
    }, 400);
    return () => window.clearTimeout(timeout);
  }, [draftLoaded, step, success, values]);

  function update(name: string, value: string | boolean) {
    setError("");
    setFormValues((current) => ({ ...current, [name]: value }));
    if (fieldErrors[name]) {
      const parsed = admissionEnquirySchema.safeParse({
        ...values,
        [name]: value,
      });
      setFieldErrors(parsed.success ? {} : zodFieldErrors(parsed.error));
    }
  }
  function saveDraft() {
    const draftValues = { ...values };
    delete draftValues.aadhaarNumber;
    delete draftValues.panNumber;
    delete draftValues.website;
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({ values: draftValues, step }),
      );
      setDraftStatus(
        "Draft saved. Aadhaar/PAN and uploaded files are not stored in the browser.",
      );
    } catch {
      setDraftStatus("Draft could not be saved in this browser.");
    }
  }
  function validateCurrentStep(): boolean {
    if (step <= 2) {
      const parsed = admissionEnquirySchema.safeParse(values);
      const allowedFields = new Set(stepFields[step]);
      const issues = parsed.success
        ? []
        : parsed.error.issues.filter((issue) =>
            allowedFields.has(String(issue.path[0] ?? "")),
          );
      if (issues.length) {
        setFieldErrors((current) => ({
          ...current,
          ...Object.fromEntries(
            issues.map((issue) => [String(issue.path[0]), issue.message]),
          ),
        }));
        setError(issues.map((issue) => issue.message).join(" "));
        requestAnimationFrame(() => {
          const first = String(issues[0]?.path[0] ?? "");
          const control = document.getElementById(first);
          control?.focus();
          control?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        return false;
      }
    }

    if (step === 3) {
      const fileIssues: string[] = [];
      const nextFileErrors: Record<string, string> = {};
      for (const [key, label, required] of uploadFields) {
        const file = files[key];
        if (required && !file) {
          fileIssues.push(`Upload ${label.toLowerCase()}.`);
          nextFileErrors[key] = `Upload ${label.toLowerCase()}.`;
        }
        if (!file) continue;
        if (file.size > 5 * 1024 * 1024) {
          fileIssues.push(`${label} must be 5 MB or smaller.`);
          nextFileErrors[key] = `${label} must be 5 MB or smaller.`;
        } else if (!isAllowedUpload(key, file)) {
          fileIssues.push(
            `${label} must be a valid JPG, PNG, or PDF${key === "studentPhoto" ? " image" : ""} file with a safe filename.`,
          );
          nextFileErrors[key] =
            "Choose a valid JPG, PNG, or PDF file with a safe filename.";
        }
      }
      if (fileIssues.length) {
        setFieldErrors((current) => ({ ...current, ...nextFileErrors }));
        setError(fileIssues.join(" "));
        return false;
      }
    }
    return true;
  }
  function nextStep() {
    setError("");
    setFieldErrors({});
    if (!validateCurrentStep()) return;
    setStep((current) => Math.min(4, current + 1));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = admissionEnquirySchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(zodFieldErrors(parsed.error));
      const firstIssue = parsed.error.issues[0];
      const invalidStep = fieldStep[String(firstIssue?.path[0] ?? "")] ?? 0;
      setStep(invalidStep);
      setError(
        parsed.error.issues
          .filter(
            (issue) =>
              (fieldStep[String(issue.path[0] ?? "")] ?? 0) === invalidStep,
          )
          .map((issue) => issue.message)
          .join(" ") || "Check the required fields.",
      );
      requestAnimationFrame(() => {
        const first = String(firstIssue?.path[0] ?? "");
        const control = document.getElementById(first);
        control?.focus();
        control?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }
    const fileIssues: string[] = [];
    const nextFileErrors: Record<string, string> = {};
    for (const [key, label, required] of uploadFields) {
      const file = files[key];
      if (required && !file) {
        fileIssues.push(`Upload ${label.toLowerCase()}.`);
        nextFileErrors[key] = `Upload ${label.toLowerCase()}.`;
      }
      if (file && file.size > 5 * 1024 * 1024) {
        fileIssues.push(`${label} must be 5 MB or smaller.`);
        nextFileErrors[key] = `${label} must be 5 MB or smaller.`;
      }
      if (file) {
        if (!isAllowedUpload(key, file)) {
          fileIssues.push(`${label} has an unsupported file type or filename.`);
          nextFileErrors[key] =
            "Choose a valid JPG, PNG, or PDF file with a safe filename.";
        }
      }
    }
    if (fileIssues.length) {
      setFieldErrors((current) => ({ ...current, ...nextFileErrors }));
      setStep(3);
      setError(fileIssues.join(" "));
      return;
    }
    if (!token) {
      setError("Complete the security check before submitting.");
      return;
    }
    if (!values.consent) {
      setError("Please agree to the privacy policy before submitting.");
      return;
    }
    setSaving(true);
    try {
      const data = new FormData();
      for (const [key, value] of Object.entries(parsed.data))
        data.append(key, String(value));
      data.append("turnstileToken", token);
      for (const [key, file] of Object.entries(files))
        data.append(`document_${key}`, file, file.name);
      const response = await fetch("/api/forms/admission", {
        method: "POST",
        body: data,
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setError(failure.message ?? "Your application could not be submitted.");
        setFieldErrors(failure.errors ?? {});
        setTurnstileKey((n) => n + 1);
        setToken("");
        return;
      }
      localStorage.removeItem(draftKey);
      setSuccess(true);
    } catch {
      setError("We could not connect to the school server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (success)
    return (
      <section className="rounded-2xl border border-green-200 bg-white p-8 text-center shadow-lg">
        <CheckCircle
          className="mx-auto text-green-600"
          size={52}
          weight="fill"
        />
        <h2 className="mt-4 text-2xl font-bold text-[#142456]">
          Application received
        </h2>
        <p className="mt-2 text-slate-600">
          Your admission application and documents have been sent securely to
          the school. Our team will contact you.
        </p>
        <p className="mt-4 text-sm text-slate-500">
          For assistance, call{" "}
          <a href="tel:+919125884343" className="font-semibold text-orange-700">
            +91 91258 84343
          </a>
          .
        </p>
      </section>
    );

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[290px_minmax(0,1fr)]"
    >
      <aside className="space-y-4 xl:sticky xl:top-24">
        <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 border-b border-orange-200 pb-3 text-lg font-bold text-[#142456]">
            <GraduationCap className="text-orange-600" size={26} />
            Admission Information
          </h2>
          <dl className="divide-y divide-orange-100 text-sm">
            <div className="py-3">
              <dt className="font-semibold">Academic Session</dt>
              <dd className="text-slate-600">2026 – 2027</dd>
            </div>
            <div className="py-3">
              <dt className="font-semibold">Classes</dt>
              <dd className="text-slate-600">Nursery to Class XII</dd>
            </div>
            <div className="py-3">
              <dt className="font-semibold">Mode</dt>
              <dd className="text-slate-600">Online Application</dd>
            </div>
            <div className="py-3">
              <dt className="font-semibold">Application Fee</dt>
              <dd className="text-slate-600">As per school guidelines</dd>
            </div>
          </dl>
        </section>
        <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 border-b border-orange-200 pb-3 text-lg font-bold text-[#142456]">
            <Info className="text-orange-600" size={24} />
            Instructions
          </h2>
          <ul className="mt-3 list-inside list-disc space-y-2 text-sm text-slate-700">
            <li>Fill in all details accurately.</li>
            <li>Use names as shown on official documents.</li>
            <li>Upload clear JPG, PNG, or PDF files, up to 5 MB each.</li>
            <li>Fields marked * are mandatory.</li>
          </ul>
        </section>
        <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 border-b border-orange-200 pb-3 text-lg font-bold text-[#142456]">
            <Paperclip className="text-orange-600" size={24} />
            Required Documents
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {uploadFields.map(([, title, required]) => (
              <li key={title} className="flex gap-2">
                <CheckCircle
                  size={17}
                  className="shrink-0 text-orange-500"
                  weight="fill"
                />
                {title}
                {required ? " *" : ""}
              </li>
            ))}
          </ul>
        </section>
      </aside>

      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-lg sm:p-6">
        <ol
          className="mb-6 grid grid-cols-5 gap-1"
          aria-label="Application steps"
        >
          {steps.map((title, index) => (
            <li
              key={title}
              className={`border-b-2 px-1 pb-3 text-center text-[11px] font-semibold sm:text-sm ${index === step ? "border-orange-500 text-orange-700" : index < step ? "border-green-500 text-green-700" : "border-slate-200 text-slate-500"}`}
            >
              <span
                className={`mx-auto mb-1 grid size-8 place-items-center rounded-full ${index === step ? "bg-orange-600 text-white" : index < step ? "bg-green-600 text-white" : "bg-slate-200 text-slate-700"}`}
              >
                {index + 1}
              </span>
              <span className="hidden sm:inline">{title}</span>
              <span className="sm:hidden">{title.split(" ")[0]}</span>
            </li>
          ))}
        </ol>
        <FormErrorSummary
          errors={Object.entries(fieldErrors).map(([id, message]) => ({
            id,
            label: id.replace(/([A-Z])/g, " $1"),
            message,
          }))}
        />
        <div className="space-y-6">
          {step === 0 && (
            <div data-admission-step="0" className="space-y-5">
              <FormSection
                title="Student Details"
                icon={<UsersThree className="text-orange-600" size={26} />}
              >
                <div className="grid gap-4 md:grid-cols-3">
                  <TextField
                    name="studentName"
                    label="Student's Full Name"
                    required
                    values={values}
                    setValues={update}
                    error={fieldErrors.studentName}
                  />
                  <TextField
                    name="dateOfBirth"
                    label="Date of Birth"
                    type="date"
                    required
                    values={values}
                    setValues={update}
                    error={fieldErrors.dateOfBirth}
                    hint={classAgeHint}
                  />
                  <FormField
                    label="Gender"
                    required
                    error={fieldErrors.gender}
                    htmlFor="gender"
                    labelClassName="block text-sm font-semibold text-text-primary"
                  >
                    <Select
                      id="gender"
                      required
                      className={inputClassName}
                      value={String(values.gender)}
                      onChange={(e) => update("gender", e.target.value)}
                    >
                      <option value="">Select gender</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </Select>
                  </FormField>
                  <TextField
                    name="aadhaarNumber"
                    label="Aadhaar Number (Student)"
                    required
                    values={values}
                    setValues={update}
                    placeholder="12 digit Aadhaar number"
                  />
                  <TextField
                    name="panNumber"
                    label="PAN Number (if available)"
                    values={values}
                    setValues={update}
                    placeholder="Enter PAN number"
                  />
                  <FormField
                    label="Class Applying For"
                    required
                    error={fieldErrors.classApplyingFor}
                    htmlFor="classApplyingFor"
                    labelClassName="block text-sm font-semibold text-text-primary"
                  >
                    <Select
                      id="classApplyingFor"
                      required
                      className={inputClassName}
                      value={String(values.classApplyingFor)}
                      onChange={(e) =>
                        update("classApplyingFor", e.target.value)
                      }
                    >
                      <option value="">Select class</option>
                      {ADMISSION_CLASSES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </Select>
                  </FormField>
                </div>
              </FormSection>
            </div>
          )}
          {step === 1 && (
            <div data-admission-step="1" className="space-y-5">
              <FormSection
                title="Parent / Guardian Details"
                icon={<UsersThree className="text-orange-600" size={26} />}
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <TextField
                    name="fatherName"
                    label="Father's Name"
                    required={!Boolean(values.guardianIsParent)}
                    values={values}
                    setValues={update}
                    error={fieldErrors.fatherName}
                  />
                  <TextField
                    name="motherName"
                    label="Mother's Name"
                    required={!Boolean(values.guardianIsParent)}
                    values={values}
                    setValues={update}
                    error={fieldErrors.motherName}
                  />
                  <FieldLabel className="flex items-center gap-2 text-sm md:col-span-2">
                    <Checkbox
                      checked={Boolean(values.guardianIsParent)}
                      onChange={(e) =>
                        update("guardianIsParent", e.target.checked)
                      } />
                    If parent names are unavailable, enter guardian details
                  </FieldLabel>
                  <TextField
                    name="guardianName"
                    label="Guardian's Name (if applicable)"
                    required={Boolean(values.guardianIsParent)}
                    values={values}
                    setValues={update}
                    error={fieldErrors.guardianName}
                  />
                  <FormField
                    label="Relation with Student"
                    required={Boolean(values.guardianIsParent)}
                    error={fieldErrors.guardianRelation}
                    htmlFor="guardianRelation"
                    labelClassName="block text-sm font-semibold text-text-primary"
                  >
                    <Select
                      id="guardianRelation"
                      required={Boolean(values.guardianIsParent)}
                      className={inputClassName}
                      value={String(values.guardianRelation)}
                      onChange={(e) =>
                        update("guardianRelation", e.target.value)
                      }
                    >
                      <option value="">Select relation</option>
                      {[
                        "Grandparent",
                        "Uncle/Aunt",
                        "Legal Guardian",
                        "Other",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </Select>
                  </FormField>
                  <TextField
                    name="phone"
                    label="Contact Number"
                    type="tel"
                    required
                    values={values}
                    setValues={update}
                    error={fieldErrors.phone}
                    placeholder="10 digit mobile number"
                  />
                  <TextField
                    name="email"
                    label="Email Address (optional)"
                    type="email"
                    values={values}
                    setValues={update}
                    error={fieldErrors.email}
                  />
                  <p className="text-xs text-slate-500 md:col-span-2">
                    Aadhaar and PAN information is stored securely and is not
                    included in notification emails.
                  </p>
                </div>
              </FormSection>
            </div>
          )}
          {step === 2 && (
            <div data-admission-step="2" className="space-y-5">
              <FormSection
                title="Previous School Details"
                icon={<CalendarBlank className="text-orange-600" size={26} />}
              >
                <div className="grid gap-4 md:grid-cols-3">
                  <TextField
                    name="previousSchool"
                    label="Previous School Name"
                    required
                    values={values}
                    setValues={update}
                    error={fieldErrors.previousSchool}
                  />
                  <TextField
                    name="previousSchoolAddress"
                    label="School Address"
                    values={values}
                    setValues={update}
                    error={fieldErrors.previousSchoolAddress}
                  />
                  <FormField
                    label="Last Class Passed"
                    required
                    error={fieldErrors.lastClassPassed}
                    htmlFor="lastClassPassed"
                    labelClassName="block text-sm font-semibold text-text-primary"
                  >
                    <Select
                      id="lastClassPassed"
                      required
                      className={inputClassName}
                      value={String(values.lastClassPassed)}
                      onChange={(e) =>
                        update("lastClassPassed", e.target.value)
                      }
                    >
                      <option value="">Select class</option>
                      {ADMISSION_CLASSES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField
                    label="Board / Affiliation"
                    error={fieldErrors.board}
                    htmlFor="board"
                    labelClassName="block text-sm font-semibold text-text-primary"
                  >
                    <Select
                      id="board"
                      className={inputClassName}
                      value={String(values.board)}
                      onChange={(e) => update("board", e.target.value)}
                    >
                      <option value="">Select board</option>
                      {ADMISSION_BOARDS.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </Select>
                  </FormField>
                  <TextField
                    name="previousRollNumber"
                    label="Admission / Roll Number"
                    values={values}
                    setValues={update}
                    error={fieldErrors.previousRollNumber}
                  />
                  <TextField
                    name="previousResult"
                    label="Previous Result / Marks (%)"
                    required
                    values={values}
                    setValues={update}
                    error={fieldErrors.previousResult}
                    placeholder="e.g. 85.50"
                  />
                  <FormField
                    className="md:col-span-3"
                    label="Residential Address"
                    error={fieldErrors.address}
                    htmlFor="address"
                    labelClassName="block text-sm font-semibold text-text-primary"
                  >
                    <textarea
                      id="address"
                      className={inputClassName}
                      rows={2}
                      value={String(values.address)}
                      onChange={(e) => update("address", e.target.value)}
                    />
                  </FormField>
                </div>
              </FormSection>
            </div>
          )}
          {step === 3 && (
            <div data-admission-step="3">
              <FormSection
                title="Document Uploads"
                icon={<FileArrowUp className="text-orange-600" size={26} />}
              >
                <p className="text-sm text-slate-600">
                  Upload clear JPG, PNG, or PDF files. Maximum size: 5 MB per
                  file. Photos must be images.
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {uploadFields.map(([key, title, required]) => (
                    <FieldLabel
                      key={key}
                      className="rounded-xl border border-dashed border-slate-300 p-4 text-sm"
                    >
                      <span className="block min-h-10 font-semibold text-[#142456]">
                        {title}
                        {required ? " *" : ""}
                      </span>
                      <input
                        id={key}
                        type="file"
                        accept={
                          key === "studentPhoto"
                            ? "image/jpeg,image/png"
                            : "image/jpeg,image/png,application/pdf"
                        }
                        required={required}
                        aria-required={required || undefined}
                        aria-invalid={Boolean(fieldErrors[key])}
                        aria-describedby={
                          fieldErrors[key] ? `${key}-error` : undefined
                        }
                        onChange={(e) => {
                          setError("");
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (
                            file.size > 5 * 1024 * 1024 ||
                            !isAllowedUpload(key, file)
                          ) {
                            setFieldErrors((current) => ({
                              ...current,
                              [key]:
                                file.size > 5 * 1024 * 1024
                                  ? "Choose a file no larger than 5 MB."
                                  : "Choose a valid JPG, PNG, or PDF file with a safe filename.",
                            }));
                            setFiles((current) => {
                              const next = { ...current };
                              delete next[key];
                              return next;
                            });
                            e.currentTarget.value = "";
                            return;
                          }
                          setFieldErrors((current) => {
                            const next = { ...current };
                            delete next[key];
                            return next;
                          });
                          setFiles((current) => ({ ...current, [key]: file }));
                        }}
                        className="mt-3 block w-full text-xs"
                      />
                      {files[key] && (
                        <span className="mt-2 block truncate text-xs text-green-700">
                          {files[key].name}
                        </span>
                      )}
                      <FieldError
                        id={`${key}-error`}
                        message={fieldErrors[key]}
                      />
                    </FieldLabel>
                  ))}
                </div>
              </FormSection>
            </div>
          )}
          {step === 4 && (
            <div data-admission-step="4" className="space-y-5">
              <FormSection
                title="Review & Submit"
                icon={<CheckCircle className="text-orange-600" size={26} />}
              >
                <p className="text-sm text-slate-600">
                  Check your application details before submitting. Student
                  identity numbers and uploaded copies are only available to
                  authorized administrators.
                </p>
                <dl className="grid gap-3 rounded-xl bg-orange-50 p-4 text-sm sm:grid-cols-2">
                  {Object.entries(values)
                    .filter(
                      ([key, value]) =>
                        value &&
                        !["website", "consent"].includes(key) &&
                        !key.toLowerCase().includes("aadhaar") &&
                        !key.toLowerCase().includes("pan"),
                    )
                    .map(([key, value]) => (
                      <div key={key}>
                        <dt className="font-semibold text-slate-600">
                          {key.replace(/([A-Z])/g, " $1")}
                        </dt>
                        <dd className="text-slate-900">{String(value)}</dd>
                      </div>
                    ))}
                  {uploadFields.map(([key, title]) => (
                    <div key={key}>
                      <dt className="font-semibold text-slate-600">{title}</dt>
                      <dd className="text-slate-900">
                        {files[key]?.name ?? "Not selected"}
                      </dd>
                    </div>
                  ))}
                </dl>
                <FieldLabel className="flex items-start gap-3 text-sm text-slate-700">
                  <Checkbox
                    id="consent"
                    checked={Boolean(values.consent)}
                    onChange={(e) => update("consent", e.target.checked)}
                    className="mt-1"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(fieldErrors.consent)}
                    aria-describedby={
                      fieldErrors.consent ? "consent-error" : undefined
                    } />
                  I am the parent or lawful guardian (where applying for a
                  child), and I agree that the school may use the student and
                  guardian details and documents provided to assess and respond
                  to this admission application. I have read the{" "}
                  <a
                    href="/privacy-policy"
                    className="text-orange-700 underline"
                  >
                    Privacy Policy
                  </a>
                  .
                  <FieldError
                    id="consent-error"
                    message={fieldErrors.consent}
                  />
                </FieldLabel>
                <Turnstile
                  key={turnstileKey}
                  siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
                  onSuccess={setToken}
                  onExpire={() => setToken("")}
                  onError={() => {
                    setToken("");
                    setError(
                      "The security check could not load. Refresh the check and try again.",
                    );
                  }}
                />
                <input
                  value={String(values.website)}
                  onChange={(e) => update("website", e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute -left-[10000px] h-px w-px"
                />
              </FormSection>
            </div>
          )}
        </div>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <Button
            variant="custom"
            type="button"
            onClick={() => {
              setError("");
              setStep((current) => Math.max(0, current - 1));
            }}
            disabled={step === 0}
            className="rounded-lg border border-orange-500 px-4 py-2.5 text-sm font-semibold text-[#142456] disabled:opacity-40"
          >
            ← Back
          </Button>
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-2">
            <Button
              variant="custom"
              type="button"
              onClick={saveDraft}
              className="rounded-lg border border-orange-500 px-4 py-2.5 text-sm font-semibold text-orange-800 transition hover:bg-orange-50"
            >
              Save Draft
            </Button>
            <span aria-live="polite" className="text-xs text-slate-500">
              {draftStatus}
            </span>
          </div>
          {step < 4 ? (
            <Button
              variant="custom"
              type="button"
              onClick={nextStep}
              className="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
            >
              Next: {steps[step + 1]} →
            </Button>
          ) : (
            <Button
              variant="custom"
              type="submit"
              disabled={saving || !token}
              className="rounded-lg bg-orange-600 px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50"
            >
              {saving ? "Submitting…" : "Submit Application →"}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
