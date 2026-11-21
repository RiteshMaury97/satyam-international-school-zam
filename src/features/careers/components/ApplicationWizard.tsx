"use client";

import { Select } from "@/components/shared/ui/Select";
import { formatSchoolDateTime } from "@/lib/format/date";
import { FieldLabel } from "@/components/shared/form/Field";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import { useEffect, useState, type FormEvent } from "react";
import type { CareerJob } from "@/features/careers/types";
import { inputClassName } from "@/components/shared/form/FormField";
import { Button } from "@/components/shared/ui/Button";
import { PersonalInfoStep } from "./PersonalInfoStep";
import { EducationStep } from "./EducationStep";
import { ExperienceStep } from "./ExperienceStep";
import { PositionSpecificStep } from "./PositionSpecificStep";
import { DocumentUploadStep } from "./DocumentUploadStep";
import { ApplicationReview } from "./ApplicationReview";
import {
  applicationSchema,
  applicationStepSchemas,
} from "@/features/careers/schemas";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { readValidationFailure } from "@/lib/validation/client-errors";
import { zodFieldErrors } from "@/lib/validation/api-errors";

type Success = {
  applicationId: string;
  applicantName: string;
  jobTitle: string;
  submittedAt: string;
};
type Education = {
  qualification: string;
  specialization: string;
  institution: string;
  board: string;
  year: string;
  score: string;
  grade: string;
};
type Employment = {
  organization: string;
  designation: string;
  department: string;
  startDate: string;
  endDate: string;
  experience: string;
  responsibilities: string;
  reason: string;
};
const employmentFields = [
  ["Subject specialisation", "subject"],
  ["Current employment status", "employmentStatus"],
  ["Expected monthly salary", "expectedSalary"],
  ["Current organisation", "organization"],
  ["Previous designation", "designation"],
  ["Total work experience", "totalExperience"],
  ["Teaching experience", "teachingExperience"],
  ["Administrative experience", "administrativeExperience"],
] as const;
function mapCareerErrors(errors: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(errors).map(([key, message]) => [
      key
        .replace(/^qualifications\.(\d+)\.(\w+)$/, "education-$1-$2")
        .replace(/^employmentHistory\.(\d+)\.(\w+)$/, "work-$1-$2")
        .replace(/^answers\.(.+)$/, "question-$1"),
      message,
    ]),
  );
}

export function ApplicationWizard({ initialJob }: { initialJob: string }) {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [jobId, setJobId] = useState(initialJob);
  const [step, setStep] = useState(0);
  const [educationCount, setEducationCount] = useState(1);
  const [employmentCount, setEmploymentCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [success, setSuccess] = useState<Success | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/careers/jobs")
      .then((r) => r.json())
      .then((x: { jobs?: CareerJob[] }) => setJobs(x.jobs ?? []))
      .catch(() => setError("Vacancies could not be loaded."));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const currentValues = Object.fromEntries(
      [...fields.entries()].filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    );
    const data: Record<string, string> = { ...values, ...currentValues, jobId };
    const qualifications: Education[] = Array.from(
      { length: educationCount },
      (_, i) => ({
        qualification: String(data[`education-${i}-qualification`] || ""),
        specialization: String(data[`education-${i}-specialization`] || ""),
        institution: String(data[`education-${i}-institution`] || ""),
        board: String(data[`education-${i}-board`] || ""),
        year: String(data[`education-${i}-year`] || ""),
        score: String(data[`education-${i}-score`] || ""),
        grade: String(data[`education-${i}-grade`] || ""),
      }),
    ).filter((item) => Object.values(item).some(Boolean));
    const employmentHistory: Employment[] = Array.from(
      { length: employmentCount },
      (_, i) => ({
        organization: String(data[`work-${i}-organization`] || ""),
        designation: String(data[`work-${i}-designation`] || ""),
        department: String(data[`work-${i}-department`] || ""),
        startDate: String(data[`work-${i}-startDate`] || ""),
        endDate: String(data[`work-${i}-endDate`] || ""),
        experience: String(data[`work-${i}-experience`] || ""),
        responsibilities: String(data[`work-${i}-responsibilities`] || ""),
        reason: String(data[`work-${i}-reason`] || ""),
      }),
    ).filter((item) => Object.values(item).some(Boolean));
    const baseFields = [
      "fullName",
      "parentName",
      "dob",
      "gender",
      "phone",
      "email",
      "address",
      "city",
      "state",
      "pin",
      "subject",
      "employmentType",
      "employmentStatus",
      "expectedSalary",
      "organization",
      "designation",
      "joiningDate",
      "totalExperience",
      "teachingExperience",
      "administrativeExperience",
    ];
    const applicantFields = Object.fromEntries(
      baseFields.map((key) => [key, data[key] ?? ""]),
    );
    const answers = Object.fromEntries(
      Object.entries(data)
        .filter(([key]) => key.startsWith("question-"))
        .map(([key, value]) => [key.slice("question-".length), value]),
    );
    const payload = {
      ...applicantFields,
      jobId,
      qualifications,
      employmentHistory,
      answers,
      skills: String(data.skillsText || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      references: [String(data.referenceOne || "")].filter(Boolean),
      declaration: fields.has("declaration"),
      privacyConsent: fields.has("privacyConsent"),
      turnstileToken: token,
    };
    const stepPayload =
      step === 0
        ? {
            jobId,
            ...Object.fromEntries(
              [
                "fullName",
                "parentName",
                "dob",
                "gender",
                "phone",
                "email",
                "address",
                "city",
                "state",
                "pin",
              ].map((key) => [key, applicantFields[key] ?? ""]),
            ),
          }
        : step === 1
          ? {
              ...Object.fromEntries(
                [
                  "employmentType",
                  "subject",
                  "employmentStatus",
                  "expectedSalary",
                  "organization",
                  "designation",
                  "joiningDate",
                  "totalExperience",
                  "teachingExperience",
                  "administrativeExperience",
                ].map((key) => [key, applicantFields[key] ?? ""]),
              ),
              qualifications,
              employmentHistory,
            }
          : step === 2
            ? {
                answers,
                skills: payload.skills,
                references: payload.references,
              }
            : payload;
    const stepSchema =
      step === 0
        ? applicationStepSchemas.personal
        : step === 1
          ? applicationStepSchemas.employment
          : step === 2
            ? applicationStepSchemas.position
            : applicationSchema;
    const validation = stepSchema.safeParse(stepPayload);
    const answerErrors: Record<string, string> = {};
    if (step === 2) {
      for (const question of jobs.find((job) => job.id === jobId)?.questions ??
        [])
        if (question.required && !String(answers[question.id] ?? "").trim())
          answerErrors[`question-${question.id}`] =
            "Answer this required question.";
    }
    if (step < 3) {
      const errors = validation.success
        ? answerErrors
        : {
            ...mapCareerErrors(zodFieldErrors(validation.error)),
            ...answerErrors,
          };
      if (Object.keys(errors).length) {
        setFieldErrors(errors);
        setError(Object.values(errors)[0] ?? "Check the highlighted fields.");
        const first = Object.keys(errors)[0];
        requestAnimationFrame(() => {
          const control =
            document.getElementById(first) ??
            document.querySelector<HTMLElement>(`[name="${first}"]`);
          control?.focus();
          control?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        return;
      }
      setFieldErrors({});
      setError("");
      setStep(step + 1);
      return;
    }
    if (!validation.success) {
      setFieldErrors(mapCareerErrors(zodFieldErrors(validation.error)));
      setError(
        validation.error.issues[0]?.message ?? "Check the application details.",
      );
      return;
    }
    const resume = fields.get("resume");
    const photo = fields.get("photo");
    const documents = fields
      .getAll("documents")
      .filter((file): file is File => file instanceof File && file.size > 0);
    const selectedFiles = [resume, photo, ...documents].filter(
      (file): file is File => file instanceof File && file.size > 0,
    );
    const badFiles = selectedFiles.some(
      (file) =>
        file.size > 5 * 1024 * 1024 ||
        file.name.length > 180 ||
        /[\\/\u0000-\u001f\u007f]/.test(file.name) ||
        !(
          (file.type === "application/pdf" &&
            file.name.toLowerCase().endsWith(".pdf")) ||
          (file.type === "image/jpeg" && /\.jpe?g$/i.test(file.name)) ||
          (file.type === "image/png" &&
            file.name.toLowerCase().endsWith(".png"))
        ),
    );
    if (!(resume instanceof File) || resume.size === 0) {
      setFieldErrors({ resume: "Upload your resume PDF." });
      setError("Upload your resume PDF.");
      return;
    }
    if (
      badFiles ||
      selectedFiles.length > 12 ||
      selectedFiles.reduce((sum, file) => sum + file.size, 0) > 20 * 1024 * 1024
    ) {
      setFieldErrors({
        documents:
          "Choose supported, non-empty files under the file count and size limits.",
      });
      setError(
        "Choose supported, non-empty files under the file count and size limits.",
      );
      return;
    }
    setBusy(true);
    setError("");
    const upload = new FormData();
    upload.set("application", JSON.stringify(payload));
    for (const name of ["resume", "photo", "documents"])
      for (const file of fields.getAll(name))
        if (file instanceof File && file.size) upload.append(name, file);
    try {
      const response = await fetch("/api/careers/applications", {
        method: "POST",
        body: upload,
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        const mapped = mapCareerErrors(failure.errors ?? {});
        setFieldErrors(mapped);
        setError(failure.message ?? "Application could not be submitted.");
        return;
      }
      const result = (await response.json()) as { application?: Success };
      if (!result.application)
        throw new Error("Application could not be submitted.");
      setSuccess(result.application);
      form.reset();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Application could not be submitted.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (success)
    return (
      <section className="rounded-3xl border border-green-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-bold uppercase text-green-700">
          Application received
        </p>
        <h1 className="mt-3 text-3xl font-black text-[#142456]">
          Your application has been submitted successfully!
        </h1>
        <p className="mt-4 text-slate-600">
          Thank you, {success.applicantName}. Retain your application ID for
          future communication.
        </p>
        <dl className="mx-auto mt-6 max-w-lg space-y-3 rounded-xl bg-green-50 p-5 text-left">
          <div>
            <dt className="text-xs text-slate-500">Application ID</dt>
            <dd className="font-bold">{success.applicationId}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Position</dt>
            <dd className="font-bold">{success.jobTitle}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Submitted</dt>
            <dd className="font-bold">
              {formatSchoolDateTime(success.submittedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Status</dt>
            <dd className="font-bold">Submitted</dd>
          </div>
        </dl>
      </section>
    );

  return (
    <form
      noValidate
      onSubmit={submit}
      onChange={(event) => {
        const target = event.target;
        if (
          (target instanceof HTMLInputElement ||
            target instanceof HTMLSelectElement ||
            target instanceof HTMLTextAreaElement) &&
          target.name &&
          target.type !== "file" &&
          target.type !== "checkbox"
        ) {
          setValues((current) => ({ ...current, [target.name]: target.value }));
          if (fieldErrors[target.name])
            setFieldErrors((current) => ({ ...current, [target.name]: "" }));
        }
      }}
      className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="mb-7">
        <p className="text-sm font-bold uppercase tracking-wider text-orange-700">
          Application form · Step {step + 1} of 4
        </p>
        <div className="mt-3 h-2 rounded-full bg-slate-100">
          <div
            className="h-2 rounded-full bg-orange-600 transition-all"
            style={{ width: `${(step + 1) * 25}%` }}
          />
        </div>
      </div>
      <FormErrorSummary
        errors={Object.entries(fieldErrors)
          .filter(([, message]) => Boolean(message))
          .map(([id, message]) => ({
            id,
            label: id.replace(/([A-Z])/g, " $1"),
            message,
          }))}
      />
      {step === 0 && (
        <PersonalInfoStep
          jobs={jobs}
          jobId={jobId}
          onJobChange={setJobId}
          errors={fieldErrors}
        />
      )}
      {step === 1 && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldLabel className="text-sm font-semibold">
              Employment type
              <Select
                id="employmentType"
                name="employmentType"
                className={inputClassName}
                aria-invalid={Boolean(fieldErrors.employmentType)}
                aria-describedby={
                  fieldErrors.employmentType
                    ? "employmentType-error"
                    : undefined
                }
              >
                <option value="">Select</option>
                {["Full-time", "Part-time", "Contract"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </Select>
              {fieldErrors.employmentType && (
                <span
                  id="employmentType-error"
                  className="mt-1 block text-sm text-red-700"
                  role="alert"
                >
                  {fieldErrors.employmentType}
                </span>
              )}
            </FieldLabel>
            {employmentFields.map(([label, name]) => (
              <FieldLabel key={name} className="text-sm font-semibold">
                {label}
                <input
                  id={name}
                  name={name}
                  className={inputClassName}
                  type="text"
                  aria-invalid={Boolean(fieldErrors[name])}
                  aria-describedby={
                    fieldErrors[name] ? `${name}-error` : undefined
                  }
                />
                {fieldErrors[name] && (
                  <span
                    id={`${name}-error`}
                    className="mt-1 block text-sm text-red-700"
                    role="alert"
                  >
                    {fieldErrors[name]}
                  </span>
                )}
              </FieldLabel>
            ))}
            <FieldLabel className="text-sm font-semibold">
              Available joining date
              <DatePicker
                id="joiningDate"
                name="joiningDate"
                type="date"
                className={inputClassName}
                aria-invalid={Boolean(fieldErrors.joiningDate)}
                aria-describedby={
                  fieldErrors.joiningDate ? "joiningDate-error" : undefined
                }
              />
              {fieldErrors.joiningDate && (
                <span
                  id="joiningDate-error"
                  className="mt-1 block text-sm text-red-700"
                  role="alert"
                >
                  {fieldErrors.joiningDate}
                </span>
              )}
            </FieldLabel>
          </div>
          <EducationStep
            count={educationCount}
            onAdd={() => setEducationCount((value) => value + 1)}
            errors={fieldErrors}
          />
          <ExperienceStep
            count={employmentCount}
            onAdd={() => setEmploymentCount((value) => value + 1)}
            errors={fieldErrors}
          />
        </div>
      )}
      {step === 2 && (
        <PositionSpecificStep
          job={jobs.find((job) => job.id === jobId)}
          errors={fieldErrors}
        />
      )}
      {step === 3 && (
        <div className="space-y-5">
          <ApplicationReview
            job={jobs.find((job) => job.id === jobId)}
            values={values}
          />
          <DocumentUploadStep
            setToken={setToken}
            requirements={
              jobs.find((job) => job.id === jobId)?.requiredDocuments
            }
            errors={fieldErrors}
          />
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <div className="mt-7 flex justify-between gap-3">
        {step > 0 ? (
          <Button
            type="button"
            variant="custom"
            onClick={() => setStep(step - 1)}
            className="rounded-xl border px-5 py-3 font-bold"
          >
            Previous
          </Button>
        ) : (
          <span />
        )}
        <Button
          loading={busy}
          disabled={
            step === 3 &&
            Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) &&
            !token
          }
          type="submit"
          variant="custom"
          className="rounded-xl bg-orange-600 px-5 py-3 font-bold text-white disabled:opacity-50"
        >
          {busy
            ? "Submitting…"
            : step === 3
              ? "Submit Application"
              : step === 2
                ? "Review & Continue"
                : "Continue"}
        </Button>
      </div>
    </form>
  );
}
