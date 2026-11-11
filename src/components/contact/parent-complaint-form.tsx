"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile } from "@marsidev/react-turnstile";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FieldError } from "@/components/shared/form/FieldError";
import {
  parentComplaintSchema,
  type ParentComplaintInput,
  type ParentComplaintOutput,
} from "@/lib/contact-form-schemas";

type ApiResponse = { error?: string; message?: string };

const fieldClass =
  "mt-2 min-h-11 w-full rounded-lg border border-[#c8cbd7] bg-white px-4 py-2.5 text-sm text-[#252b4e] outline-none transition placeholder:text-[#777487] focus:border-[#e36005] focus:ring-2 focus:ring-[#e3600533]";

export function ParentComplaintForm() {
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [requestError, setRequestError] = useState("");
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<ParentComplaintInput, unknown, ParentComplaintOutput>({
    resolver: zodResolver(parentComplaintSchema),
    defaultValues: {
      parentName: "",
      phone: "",
      studentName: "",
      classSection: "",
      category: "",
      incidentDate: "",
      message: "",
      website: "",
    },
  });
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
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
      const result = (await response.json()) as ApiResponse;
      if (!response.ok) {
        setRequestError(
          result.error ??
            "Your complaint could not be submitted. Please try again.",
        );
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
      onSubmit={handleSubmit(submit)}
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
        <label className="block text-sm font-semibold text-[#101f50]">
          Parent&apos;s Name *
          <input
            {...register("parentName")}
            autoComplete="name"
            className={fieldClass}
            placeholder="Enter parent or guardian name"
          />
          <FieldError message={errors.parentName?.message} className="mt-1 text-xs text-red-700" />
        </label>
        <label className="block text-sm font-semibold text-[#101f50]">
          Mobile Number *
          <input
            {...register("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={fieldClass}
            placeholder="Enter 10-digit mobile number"
          />
          <FieldError message={errors.phone?.message} className="mt-1 text-xs text-red-700" />
        </label>
        <label className="block text-sm font-semibold text-[#101f50]">
          Student&apos;s Name *
          <input
            {...register("studentName")}
            className={fieldClass}
            placeholder="Enter student's name"
          />
          <FieldError message={errors.studentName?.message} className="mt-1 text-xs text-red-700" />
        </label>
        <label className="block text-sm font-semibold text-[#101f50]">
          Class / Section *
          <input
            {...register("classSection")}
            className={fieldClass}
            placeholder="e.g. Class 8 - A"
          />
          <FieldError message={errors.classSection?.message} className="mt-1 text-xs text-red-700" />
        </label>
        <label className="block text-sm font-semibold text-[#101f50]">
          Complaint Category *
          <select
            {...register("category")}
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
          </select>
          <FieldError message={errors.category?.message} className="mt-1 text-xs text-red-700" />
        </label>
        <label className="block text-sm font-semibold text-[#101f50]">
          Date of Incident (if any)
          <input
            {...register("incidentDate")}
            type="date"
            className={fieldClass}
          />
          <FieldError message={errors.incidentDate?.message} className="mt-1 text-xs text-red-700" />
        </label>
        <label className="block text-sm font-semibold text-[#101f50] sm:col-span-2">
          Your Complaint / Concern *
          <textarea
            {...register("message")}
            rows={4}
            maxLength={1000}
            className={`${fieldClass} min-h-24 resize-y`}
            placeholder="Write your complaint or concern in detail..."
          />
          <span className="mt-1 block text-right text-xs font-normal text-[#4f4e67]">
            {messageLength} / 1000
          </span>
          <FieldError message={errors.message?.message} className="mt-1 text-xs text-red-700" />
        </label>
      </div>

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
