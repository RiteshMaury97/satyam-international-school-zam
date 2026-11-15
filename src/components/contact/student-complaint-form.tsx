"use client";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile } from "@marsidev/react-turnstile";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FieldError } from "@/components/shared/form/FieldError";
import { inputClassName } from "@/components/shared/form/FormField";
import { readValidationFailure } from "@/lib/validation/client-errors";
import {
  studentComplaintSchema,
  type StudentComplaintInput,
  type StudentComplaintOutput,
} from "@/lib/contact-form-schemas";

const fieldClass = inputClassName;

export function StudentComplaintForm() {
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [requestError, setRequestError] = useState("");
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<StudentComplaintInput, unknown, StudentComplaintOutput>({
    resolver: zodResolver(studentComplaintSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      studentName: "",
      classSection: "",
      rollNumber: "",
      category: "",
      message: "",
      website: "",
      privacyConsent: false,
    },
  });
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
    setError,
  } = form;
  const messageLength = watch("message").length;

  function selectFile(selected: File | null) {
    setRequestError("");
    if (selected && selected.size > 5 * 1024 * 1024) {
      setFile(null);
      setRequestError("Choose a file smaller than 5 MB.");
      return;
    }
    if (
      selected &&
      !["application/pdf", "image/jpeg", "image/png"].includes(selected.type)
    ) {
      setFile(null);
      setRequestError("Only PDF, JPG and PNG files are supported.");
      return;
    }
    setFile(selected);
  }

  async function submit(values: StudentComplaintOutput) {
    if (!token) {
      setRequestError("Complete the security check before submitting.");
      return;
    }
    setSubmitting(true);
    setRequestError("");
    const formData = new FormData();
    for (const [key, value] of Object.entries(values))
      formData.append(key, String(value));
    formData.append("turnstileToken", token);
    if (file) formData.append("attachment", file, file.name);
    try {
      const response = await fetch("/api/forms/student-complaint", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setRequestError(
          failure.message ??
            "Your complaint could not be submitted. Please try again.",
        );
        for (const key of [
          "studentName",
          "classSection",
          "rollNumber",
          "category",
          "message",
        ] as const) {
          const message = failure.errors?.[key];
          if (message) setError(key, { type: "server", message });
        }
        return;
      }
      setComplete(true);
      setFile(null);
      reset();
      setToken(null);
    } catch {
      setRequestError(
        "We could not connect to the school server. Check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (complete) {
    return (
      <section
        aria-live="polite"
        className="h-full rounded-3xl border border-[#f3d8ca] bg-white p-6 shadow-sm sm:p-8"
      >
        <span
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-full bg-green-100 text-2xl font-bold text-green-700"
        >
          ✓
        </span>
        <h2 className="mt-4 text-2xl font-bold text-[#101f50]">
          Complaint received
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#4f4e67]">
          Your complaint has been sent securely to the school administration for
          review.
        </p>
        <button
          type="button"
          onClick={() => {
            setComplete(false);
            setWidgetKey((key) => key + 1);
          }}
          className="mt-5 rounded-xl bg-[#e36005] px-5 py-3 text-sm font-semibold text-white hover:bg-[#c94a00]"
        >
          Submit another complaint
        </button>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(submit, (invalid) => {
        const first = Object.keys(invalid)[0] as
          | "studentName"
          | "classSection"
          | "rollNumber"
          | "category"
          | "message"
          | undefined;
        if (!first) return;
        form.setFocus(first);
        requestAnimationFrame(() =>
          document
            .querySelector<HTMLElement>(`[name="${first}"]`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" }),
        );
      })}
      noValidate
      className="h-full space-y-4 rounded-3xl border border-[#f3d8ca] bg-white p-5 shadow-sm sm:p-7 lg:p-8"
    >
      <header className="border-b border-[#eadbd4] pb-3">
        <h2 className="text-2xl font-bold tracking-tight text-[#101f50] sm:text-3xl">
          <span
            aria-hidden="true"
            className="mr-3 inline-flex size-10 items-center justify-center rounded-xl bg-[#fff0e5] align-middle text-2xl text-[#e36005]"
          >
            ✎
          </span>
          Submit a Student Complaint
        </h2>
        <p className="mt-1 text-sm leading-5 text-[#252b4e]">
          Please provide the details of your concern. Fields marked with{" "}
          <span className="font-bold text-[#d43604]">*</span> are required.
        </p>
      </header>

      <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
        <FieldLabel className="block text-sm font-semibold text-[#101f50]">
          Student&apos;s Name *
          <input
            id="studentName"
            {...register("studentName")}
            aria-required="true"
            aria-invalid={Boolean(errors.studentName)}
            aria-describedby={
              errors.studentName ? "studentName-error" : undefined
            }
            autoComplete="name"
            className={fieldClass}
            placeholder="Enter your full name"
          />
          <FieldError
            id="studentName-error"
            message={errors.studentName?.message}
          />
        </FieldLabel>
        <FieldLabel className="block text-sm font-semibold text-[#101f50]">
          Class / Section *
          <input
            id="classSection"
            {...register("classSection")}
            aria-required="true"
            aria-invalid={Boolean(errors.classSection)}
            aria-describedby={
              errors.classSection ? "classSection-error" : undefined
            }
            className={fieldClass}
            placeholder="Enter your class / section"
          />
          <FieldError
            id="classSection-error"
            message={errors.classSection?.message}
          />
        </FieldLabel>
        <FieldLabel className="block text-sm font-semibold text-[#101f50]">
          Roll Number
          <input
            id="rollNumber"
            {...register("rollNumber")}
            aria-invalid={Boolean(errors.rollNumber)}
            aria-describedby={
              errors.rollNumber ? "rollNumber-error" : undefined
            }
            className={fieldClass}
            placeholder="Enter roll number (optional)"
          />
          <FieldError
            id="rollNumber-error"
            message={errors.rollNumber?.message}
          />
        </FieldLabel>
        <FieldLabel className="block text-sm font-semibold text-[#101f50]">
          Complaint Category *
          <Select
            id="category"
            {...register("category")}
            defaultValue=""
            className={fieldClass}
            aria-required="true"
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? "category-error" : undefined}
          >
            <option value="" disabled>
              Select complaint category
            </option>
            <option>Academic concern</option>
            <option>Bullying or peer conflict</option>
            <option>Facilities</option>
            <option>Safety concern</option>
            <option>Student support</option>
            <option>Staff concern</option>
            <option>Suggestion</option>
            <option>Other</option>
          </Select>
          <FieldError id="category-error" message={errors.category?.message} />
        </FieldLabel>
        <FieldLabel className="block text-sm font-semibold text-[#101f50] sm:col-span-2">
          Your Complaint / Concern *
          <textarea
            id="message"
            {...register("message")}
            rows={4}
            maxLength={1000}
            className={`${fieldClass} min-h-28 resize-y`}
            aria-required="true"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "message-error" : undefined}
            placeholder="Write your complaint, concern or suggestion in detail..."
          />
          <span className="mt-1 block text-right text-xs font-normal text-[#4f4e67]">
            {messageLength} / 1000
          </span>
          <FieldError id="message-error" message={errors.message?.message} />
        </FieldLabel>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:items-center">
        <FieldLabel className="block text-sm font-semibold text-[#101f50]">
          Supporting Document (if any)
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
            className="mt-2 block min-h-11 w-full rounded-lg border border-[#c8cbd7] bg-white p-2 text-sm text-[#252b4e] file:mr-3 file:rounded-md file:border file:border-[#c8cbd7] file:bg-[#f6f7fa] file:px-3 file:py-1.5"
          />
          <span className="mt-1 block text-xs font-normal text-[#4f4e67]">
            PDF, JPG or PNG · Maximum 5 MB{file ? ` · ${file.name}` : ""}
          </span>
        </FieldLabel>
        <p className="m-0 rounded-xl bg-[#fff1e7] p-4 text-sm leading-5 text-[#252b4e]">
          <span aria-hidden="true" className="mr-2 text-xl text-[#e36005]">
            ♙
          </span>
          Your information will be kept confidential and used only for school
          administration.
        </p>
      </div>

      <FieldLabel className="flex items-start gap-3 text-sm leading-5 text-text-secondary">
        <Checkbox
          {...register("privacyConsent")}
          className="mt-1"
          aria-invalid={Boolean(errors.privacyConsent)} />
        <span>
          I have read the{" "}
          <a className="font-semibold underline" href="/privacy-policy">
            Privacy Policy
          </a>
          . I agree that the school may use these details to review and respond
          to this complaint.
        </span>
        <FieldError
          id="privacy-consent-error"
          message={errors.privacyConsent?.message}
        />
      </FieldLabel>
      <div className="grid gap-4 sm:grid-cols-[1fr_1.3fr] sm:items-center">
        <Turnstile
          key={widgetKey}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
          onSuccess={(nextToken) => {
            setToken(nextToken);
            setRequestError("");
          }}
          onExpire={() => setToken(null)}
          onError={() => {
            setToken(null);
            setRequestError(
              "The security check could not load. Refresh the check and try again.",
            );
          }}
        />
        <button
          type="submit"
          disabled={!token || submitting}
          className="min-h-12 w-full rounded-xl bg-gradient-to-r from-[#d43604] via-[#e36005] to-[#f48819] px-5 font-semibold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting complaint…" : "➤  Submit Complaint"}
        </button>
      </div>
      <input
        {...register("website")}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />
      {requestError && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {requestError}
          <button
            type="button"
            onClick={() => {
              setRequestError("");
              setToken(null);
              setWidgetKey((key) => key + 1);
            }}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </p>
      )}
    </form>
  );
}
