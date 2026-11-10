"use client";

import { Turnstile } from "@marsidev/react-turnstile";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import {
  complaintSchema,
  generalEnquirySchema,
  type ComplaintInput,
  type ComplaintOutput,
  type GeneralEnquiryInput,
  type GeneralEnquiryOutput,
} from "@/lib/contact-form-schemas";

type FormType = "enquiry" | "parent-complaint" | "student-complaint";

type ContactFormProps = {
  type: FormType;
  title: string;
  description: string;
};

type ApiResponse = { error?: string; message?: string };

const inputClass =
  "mt-2 w-full rounded-xl border border-border-default bg-white px-4 py-3 text-base text-text-primary outline-none transition-colors duration-300 placeholder:text-text-muted hover:border-border-strong focus:border-brand-action focus:ring-2 focus:ring-brand-sky/40";
const enquiryInputClass =
  "mt-2 min-h-11 w-full rounded-lg border border-[#c8cbd7] bg-white px-4 py-2.5 text-sm text-[#252b4e] outline-none transition placeholder:text-[#777487] focus:border-[#e36005] focus:ring-2 focus:ring-[#e3600533]";

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p
      className="text-sm font-normal leading-5 mt-2 text-status-danger"
      role="alert"
    >
      {message}
    </p>
  ) : null;
}

export function ContactForm({ type, title, description }: ContactFormProps) {
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEnquiry = type === "enquiry";
  const schema = isEnquiry ? generalEnquirySchema : complaintSchema;

  const form = useForm<
    GeneralEnquiryInput | ComplaintInput,
    unknown,
    GeneralEnquiryOutput | ComplaintOutput
  >({
    resolver: zodResolver(schema),
    defaultValues: isEnquiry
      ? {
          name: "",
          phone: "",
          email: "",
          subject: "General Enquiry",
          message: "",
          website: "",
        }
      : {
          name: "",
          phone: "",
          email: "",
          category: "",
          message: "",
          website: "",
        },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = form;
  const messageLength = String(watch("message") ?? "").length;

  async function submit(values: GeneralEnquiryOutput | ComplaintOutput) {
    if (!token) {
      setFormError("Complete the security check before submitting.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const response = await fetch(`/api/forms/${type}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, turnstileToken: token }),
      });
      const result = (await response.json()) as ApiResponse;

      if (!response.ok) {
        setFormError(
          result.error ??
            "Your message could not be submitted. Please try again.",
        );
        return;
      }

      setSuccess(true);
      reset();
      setToken(null);
    } catch {
      setFormError(
        "We could not connect to the school server. Check your connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function retry() {
    setFormError(null);
    setToken(null);
    setWidgetKey((current) => current + 1);
  }

  if (success) {
    return (
      <section
        className={`rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8 ${isEnquiry ? "h-full rounded-3xl border border-[#f3d8ca]" : ""}`}
        aria-live="polite"
      >
        <div
          className="mb-4 flex size-12 items-center justify-center rounded-full bg-status-success-bg text-status-success"
          aria-hidden="true"
        >
          <span className="text-2xl">✓</span>
        </div>
        <h2 className="text-2xl font-semibold leading-8">Message received</h2>
        <p className="text-base font-normal leading-6 mt-3 text-text-secondary">
          Your message has been received. The school office will review it.
        </p>
        <p className="text-base font-normal leading-6 mt-3 text-text-secondary">
          For urgent questions, call{" "}
          <a
            className="font-semibold text-brand-deep underline underline-offset-4"
            href="tel:+919125884343"
          >
            +91 91258 84343
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => {
            setSuccess(false);
            setWidgetKey((current) => current + 1);
          }}
          className="btn btn-primary mt-6"
        >
          Send another message
        </button>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className={`space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-8 ${isEnquiry ? "h-full rounded-3xl border border-[#f3d8ca]" : ""}`}
    >
      <div>
        <h2
          className={`${isEnquiry ? "text-3xl font-bold tracking-tight text-[#101f50]" : "text-2xl font-semibold leading-8"}`}
        >
          {isEnquiry && (
            <span
              aria-hidden="true"
              className="mr-3 inline-flex size-10 items-center justify-center rounded-full bg-[#fff0e5] align-middle text-xl text-[#e36005]"
            >
              ✉
            </span>
          )}
          {title}
        </h2>
        <p
          className={`${isEnquiry ? "mt-2 text-sm text-[#4f4e67]" : "text-sm font-normal leading-5 mt-2 text-text-muted"}`}
        >
          {description}
        </p>
        {isEnquiry && (
          <p className="mt-3 border-b border-[#eadbd4] pb-4 text-sm text-[#252b4e]">
            Required fields are marked with{" "}
            <span className="font-bold text-[#d43604]">*</span>.
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={`block ${isEnquiry ? "order-1" : ""}`}>
          <span
            className={`text-sm font-semibold ${isEnquiry ? "text-[#101f50]" : "leading-5 text-text-primary"}`}
          >
            {isEnquiry ? "Full Name" : "Name"}{" "}
            {!isEnquiry && (
              <span className="font-normal text-text-muted">(optional)</span>
            )}
            {isEnquiry && " *"}
          </span>
          <input
            {...register("name")}
            autoComplete="name"
            className={isEnquiry ? enquiryInputClass : inputClass}
            placeholder={isEnquiry ? "Enter your full name" : "Enter your name"}
          />
          <FieldError message={errors.name?.message} />
        </label>

        <label className={`block ${isEnquiry ? "order-3" : ""}`}>
          <span
            className={`text-sm font-semibold ${isEnquiry ? "text-[#101f50]" : "leading-5 text-text-primary"}`}
          >
            {isEnquiry ? "Mobile Number" : "Phone"}{" "}
            {!isEnquiry && (
              <span className="font-normal text-text-muted">
                (phone or email required)
              </span>
            )}
            {isEnquiry && " *"}
          </span>
          <input
            {...register("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={isEnquiry ? enquiryInputClass : inputClass}
            placeholder={
              isEnquiry
                ? "Enter 10-digit mobile number"
                : "10 digit mobile number"
            }
          />
          <FieldError message={errors.phone?.message} />
        </label>

        <label className={`block ${isEnquiry ? "order-2" : "sm:col-span-2"}`}>
          <span
            className={`text-sm font-semibold ${isEnquiry ? "text-[#101f50]" : "leading-5 text-text-primary"}`}
          >
            Email address{" "}
            {!isEnquiry && (
              <span className="font-normal text-text-muted">(optional)</span>
            )}
            {isEnquiry && " *"}
          </span>
          <input
            {...register("email")}
            type="email"
            autoComplete="email"
            className={isEnquiry ? enquiryInputClass : inputClass}
            placeholder={
              isEnquiry ? "Enter your email address" : "name@example.com"
            }
          />
          <FieldError message={errors.email?.message} />
        </label>

        {isEnquiry ? (
          <label className="order-4 block">
            <span className="text-sm font-semibold text-[#101f50]">
              Enquiry Type *
            </span>
            <select
              {...register("subject")}
              className={enquiryInputClass}
              defaultValue=""
            >
              <option value="" disabled>
                Select enquiry type
              </option>
              <option>Admissions</option>
              <option>Academics</option>
              <option>Facilities</option>
              <option>General Enquiry</option>
            </select>
            <FieldError
              message={
                (errors as FieldErrors<GeneralEnquiryInput>).subject?.message
              }
            />
          </label>
        ) : (
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium leading-5 text-text-primary">
              Category *
            </span>
            <select
              {...register("category")}
              className={inputClass}
              defaultValue=""
            >
              <option value="" disabled>
                Select a category
              </option>
              <option value="Academic">Academic</option>
              <option value="Communication">Communication</option>
              <option value="Facilities">Facilities</option>
              <option value="Student support">Student support</option>
              <option value="Other">Other</option>
            </select>
            <FieldError
              message={
                (errors as FieldErrors<ComplaintInput>).category?.message
              }
            />
          </label>
        )}

        <label className={`block sm:col-span-2 ${isEnquiry ? "order-5" : ""}`}>
          <span
            className={`text-sm font-semibold ${isEnquiry ? "text-[#101f50]" : "leading-5 text-text-primary"}`}
          >
            Message *
          </span>
          <textarea
            {...register("message")}
            rows={isEnquiry ? 4 : 5}
            maxLength={isEnquiry ? 500 : 1500}
            className={
              isEnquiry ? `${enquiryInputClass} min-h-28 resize-y` : inputClass
            }
            placeholder={
              isEnquiry
                ? "Write your enquiry, question or requirements..."
                : "Write your message"
            }
          />
          <FieldError message={errors.message?.message} />
          {isEnquiry && (
            <p className="mt-1 text-right text-xs text-[#4f4e67]">
              {messageLength} / 500
            </p>
          )}
        </label>
      </div>

      {!isEnquiry && (
        <p className="text-sm font-normal leading-5 rounded-xl bg-background-tertiary p-4 text-text-secondary">
          Messages sent through this form go to the school office for review.
        </p>
      )}

      <div
        className={isEnquiry ? "grid gap-4 sm:grid-cols-2 sm:items-center" : ""}
      >
        <Turnstile
          key={widgetKey}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
          onSuccess={(nextToken) => {
            setToken(nextToken);
            setFormError(null);
          }}
          onExpire={() => setToken(null)}
          onError={() => {
            setToken(null);
            setFormError(
              "The security check could not load. Refresh the check and try again.",
            );
          }}
        />
        {isEnquiry && (
          <p className="m-0 rounded-xl bg-[#fff1e7] p-4 text-sm leading-5 text-[#252b4e]">
            <span aria-hidden="true" className="mr-2 text-xl text-[#e36005]">
              ♢
            </span>
            Your information is safe with us. We will use it only to respond to
            your enquiry.
          </p>
        )}
      </div>
      <input
        {...register("website")}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />
      {formError && (
        <div
          className="rounded-xl bg-status-danger-bg p-4 text-status-danger"
          role="alert"
        >
          <p className="text-sm font-normal leading-5">{formError}</p>
          <button
            type="button"
            onClick={retry}
            className="text-sm font-semibold leading-5 mt-2 underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      <button
        type="submit"
        disabled={!token || isSubmitting}
        className={`${isEnquiry ? "min-h-12 w-full rounded-xl bg-gradient-to-r from-[#d43604] via-[#e36005] to-[#f48819] px-5 font-semibold text-white hover:brightness-95" : "btn btn-primary w-full sm:w-auto"} disabled:cursor-not-allowed disabled:opacity-70`}
      >
        {isSubmitting
          ? "Sending enquiry…"
          : isEnquiry
            ? "➤  Submit Enquiry"
            : "Send message"}
      </button>
    </form>
  );
}
