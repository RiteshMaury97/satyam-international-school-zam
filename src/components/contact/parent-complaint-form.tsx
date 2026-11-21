"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile } from "@marsidev/react-turnstile";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FieldError } from "@/components/shared/form/FieldError";
import { inputClassName } from "@/components/shared/form/FormField";
import { readValidationFailure } from "@/lib/validation/client-errors";
import {
  parentComplaintSchema,
  type ParentComplaintInput,
  type ParentComplaintOutput,
} from "@/lib/contact-form-schemas";

const fieldClass = inputClassName;

export function ParentComplaintForm() {
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [requestError, setRequestError] = useState("");
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<ParentComplaintInput, unknown, ParentComplaintOutput>({
    resolver: zodResolver(parentComplaintSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      parentName: "",
      phone: "",
      studentName: "",
      classSection: "",
      category: "",
      incidentDate: "",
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

  async function submit(values: ParentComplaintOutput) {
    if (!token) {
      setRequestError("Complete the security check before submitting.");
      return;
    }
    setSubmitting(true);
    setRequestError("");
    try {
      const response = await fetch("/api/forms/parent-complaint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, turnstileToken: token }),
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setRequestError(
          failure.message ??
            "Your complaint could not be submitted. Please try again.",
        );
        for (const key of [
          "parentName",
          "phone",
          "studentName",
          "classSection",
          "category",
          "incidentDate",
          "message",
        ] as const) {
          const message = failure.errors?.[key];
          if (message) setError(key, { type: "server", message });
        }
        return;
      }
      setComplete(true);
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
          Your complaint has been securely sent to the school office for review.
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
          | "parentName"
          | "phone"
          | "studentName"
          | "classSection"
          | "category"
          | "incidentDate"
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
            ▱
          </span>
          Submit a Parent Complaint
        </h2>
        <p className="mt-1 text-sm leading-5 text-[#252b4e]">
          Please provide the necessary details so that we can understand and
          address your concern effectively.
        </p>
      </header>

      <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
        <FieldLabel className="block text-sm font-semibold text-[#101f50]">
          Parent&apos;s Name *
          <input
            id="parentName"
            {...register("parentName")}
            aria-required="true"
            aria-invalid={Boolean(errors.parentName)}
            aria-describedby={
              errors.parentName ? "parentName-error" : undefined
            }
            autoComplete="name"
            className={fieldClass}
            placeholder="Enter parent or guardian name"
          />
          <FieldError
            id="parentName-error"
            message={errors.parentName?.message}
          />
        </FieldLabel>
        <FieldLabel className="block text-sm font-semibold text-[#101f50]">
          Mobile Number *
          <input
            id="phone"
            {...register("phone")}
            aria-required="true"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={fieldClass}
            placeholder="Enter 10-digit mobile number"
          />
          <FieldError id="phone-error" message={errors.phone?.message} />
        </FieldLabel>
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
            className={fieldClass}
            placeholder="Enter student's name"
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
            placeholder="e.g. Class 8 - A"
          />
          <FieldError
            id="classSection-error"
            message={errors.classSection?.message}
          />
        </FieldLabel>
        <FieldLabel className="block text-sm font-semibold text-[#101f50]">
          Complaint Category *
          <Select
            id="category"
            {...register("category")}
            aria-required="true"
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? "category-error" : undefined}
            defaultValue=""
            className={fieldClass}
          >
            <option value="" disabled>
              Select complaint category
            </option>
            <option>Academic concern</option>
            <option>Communication</option>
            <option>Facilities</option>
            <option>Student support</option>
            <option>Safety concern</option>
            <option>Staff concern</option>
            <option>Other</option>
          </Select>
          <FieldError id="category-error" message={errors.category?.message} />
        </FieldLabel>
        <FieldLabel className="block text-sm font-semibold text-[#101f50]">
          Date of Incident (if any)
          <DatePicker
            id="incidentDate"
            {...register("incidentDate")}
            type="date"
            aria-invalid={Boolean(errors.incidentDate)}
            aria-describedby={
              errors.incidentDate ? "incidentDate-error" : undefined
            }
            className={fieldClass}
          />
          <FieldError
            id="incidentDate-error"
            message={errors.incidentDate?.message}
          />
        </FieldLabel>
        <FieldLabel className="block text-sm font-semibold text-[#101f50] sm:col-span-2">
          Your Complaint / Concern *
          <textarea
            id="message"
            {...register("message")}
            aria-required="true"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "message-error" : undefined}
            rows={4}
            maxLength={1000}
            className={`${fieldClass} min-h-24 resize-y`}
            placeholder="Write your complaint or concern in detail..."
          />
          <span className="mt-1 block text-right text-xs font-normal text-[#4f4e67]">
            {messageLength} / 1000
          </span>
          <FieldError id="message-error" message={errors.message?.message} />
        </FieldLabel>
      </div>

      <FieldLabel className="flex items-start gap-3 text-sm leading-5 text-text-secondary">
        <Checkbox
          {...register("privacyConsent")}
          className="mt-1"
          aria-invalid={Boolean(errors.privacyConsent)}
        />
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
      <div className="grid gap-4 sm:grid-cols-2 sm:items-center">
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
        <p className="m-0 rounded-xl bg-[#fff1e7] p-4 text-sm leading-5 text-[#252b4e]">
          <span aria-hidden="true" className="mr-2 text-xl text-[#e36005]">
            ⓘ
          </span>
          Your complaint will be kept confidential and shared only with the
          concerned school authorities.
        </p>
      </div>
      <input
        {...register("website")}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />
      <ToastOnMessage
        message={requestError}
        title="Security check failed"
        description="Retry the security check, then submit your request again."
        actionLabel="Retry security check"
        onAction={() => {
          setRequestError("");
          setToken(null);
          setWidgetKey((key) => key + 1);
        }}
      />
      <button
        type="submit"
        disabled={!token || submitting}
        className="min-h-12 w-full rounded-xl bg-gradient-to-r from-[#d43604] via-[#e36005] to-[#f48819] px-5 font-semibold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Submitting complaint…" : "➤  Submit Complaint"}
      </button>
    </form>
  );
}
