"use client";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { Turnstile } from "@marsidev/react-turnstile";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { FieldError } from "@/components/shared/form/FieldError";
import { Button } from "@/components/shared/ui/Button";
import { inputClassName } from "@/components/shared/form/FormField";
import { readValidationFailure } from "@/lib/validation/client-errors";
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

const inputClass = inputClassName;
const enquiryInputClass = inputClassName;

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
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: isEnquiry
      ? {
          name: "",
          phone: "",
          email: "",
          subject: "General Enquiry",
          message: "",
          privacyConsent: false,
          website: "",
        }
      : {
          name: "",
          phone: "",
          email: "",
          category: "",
          message: "",
          privacyConsent: false,
          website: "",
        },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setError,
  } = form;
  const messageLength = String(watch("message") ?? "").length;
  const noContactMethodError =
    !isEnquiry &&
    errors.phone?.message ===
      "Enter a phone number or email address so the school can respond";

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
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setFormError(
          failure.message ??
            "Your message could not be submitted. Please try again.",
        );
        for (const key of [
          "name",
          "phone",
          "email",
          "subject",
          "category",
          "message",
        ] as const) {
          const message = failure.errors?.[key];
          if (message) setError(key, { type: "server", message });
        }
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
        <Button
          type="button"
          onClick={() => {
            setSuccess(false);
            setWidgetKey((current) => current + 1);
          }}
          className="mt-6"
        >
          Send another message
        </Button>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(submit, (invalid) => {
        const first = Object.keys(invalid)[0];
        if (!first) return;
        const fieldName = first as
          | "name"
          | "phone"
          | "email"
          | "subject"
          | "category"
          | "message";
        form.setFocus(fieldName);
        requestAnimationFrame(() =>
          document
            .querySelector<HTMLElement>(`[name="${fieldName}"]`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" }),
        );
      })}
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
        <FieldLabel className={`block ${isEnquiry ? "order-1" : ""}`}>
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
            id="name"
            {...register("name")}
            aria-required={isEnquiry || undefined}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            autoComplete="name"
            className={isEnquiry ? enquiryInputClass : inputClass}
            placeholder={isEnquiry ? "Enter your full name" : "Enter your name"}
          />
          <FieldError id="name-error" message={errors.name?.message} />
        </FieldLabel>

        <FieldLabel className={`block ${isEnquiry ? "order-3" : ""}`}>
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
            id="phone"
            {...register("phone")}
            aria-required={isEnquiry || undefined}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={
              errors.phone && !noContactMethodError ? "phone-error" : undefined
            }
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
          <FieldError
            id="phone-error"
            message={noContactMethodError ? undefined : errors.phone?.message}
          />
        </FieldLabel>

        <FieldLabel
          className={`block ${isEnquiry ? "order-2" : "sm:col-span-2"}`}
        >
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
            id="email"
            {...register("email")}
            aria-required={isEnquiry || undefined}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            type="email"
            autoComplete="email"
            className={isEnquiry ? enquiryInputClass : inputClass}
            placeholder={
              isEnquiry ? "Enter your email address" : "name@example.com"
            }
          />
          <FieldError id="email-error" message={errors.email?.message} />
          {noContactMethodError && (
            <FieldError
              id="contact-method-error"
              message={errors.phone?.message}
            />
          )}
        </FieldLabel>

        {isEnquiry ? (
          <FieldLabel className="order-4 block">
            <span className="text-sm font-semibold text-[#101f50]">
              Enquiry Type *
            </span>
            <Select
              id="subject"
              {...register("subject")}
              aria-required="true"
              aria-invalid={Boolean(
                (errors as FieldErrors<GeneralEnquiryInput>).subject,
              )}
              aria-describedby={
                (errors as FieldErrors<GeneralEnquiryInput>).subject
                  ? "subject-error"
                  : undefined
              }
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
            </Select>
            <FieldError
              id="subject-error"
              message={
                (errors as FieldErrors<GeneralEnquiryInput>).subject?.message
              }
            />
          </FieldLabel>
        ) : (
          <FieldLabel className="block sm:col-span-2">
            <span className="text-sm font-medium leading-5 text-text-primary">
              Category *
            </span>
            <Select
              id="category"
              {...register("category")}
              aria-required="true"
              aria-invalid={Boolean(
                (errors as FieldErrors<ComplaintInput>).category,
              )}
              aria-describedby={
                (errors as FieldErrors<ComplaintInput>).category
                  ? "category-error"
                  : undefined
              }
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
            </Select>
            <FieldError
              id="category-error"
              message={
                (errors as FieldErrors<ComplaintInput>).category?.message
              }
            />
          </FieldLabel>
        )}

        <FieldLabel
          className={`block sm:col-span-2 ${isEnquiry ? "order-5" : ""}`}
        >
          <span
            className={`text-sm font-semibold ${isEnquiry ? "text-[#101f50]" : "leading-5 text-text-primary"}`}
          >
            Message *
          </span>
          <textarea
            id="message"
            {...register("message")}
            aria-required="true"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "message-error" : undefined}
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
          <FieldError id="message-error" message={errors.message?.message} />
          {isEnquiry && (
            <p className="mt-1 text-right text-xs text-[#4f4e67]">
              {messageLength} / 500
            </p>
          )}
        </FieldLabel>
      </div>

      {!isEnquiry && (
        <p className="text-sm font-normal leading-5 rounded-xl bg-background-tertiary p-4 text-text-secondary">
          Messages sent through this form go to the school office for review.
        </p>
      )}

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
          . I agree that the school may use the details I provide to respond to
          this enquiry or complaint and keep the related record as described
          there.
        </span>
        <FieldError
          id="privacy-consent-error"
          message={errors.privacyConsent?.message}
        />
      </FieldLabel>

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

      <Button
        variant={isEnquiry ? "custom" : "primary"}
        type="submit"
        disabled={!token || isSubmitting}
        className={`${isEnquiry ? "min-h-12 w-full rounded-xl bg-gradient-to-r from-[#d43604] via-[#e36005] to-[#f48819] px-5 font-semibold text-white hover:brightness-95" : "w-full sm:w-auto"} disabled:cursor-not-allowed disabled:opacity-70`}
      >
        {isSubmitting
          ? "Sending enquiry…"
          : isEnquiry
            ? "➤  Submit Enquiry"
            : "Send message"}
      </Button>
    </form>
  );
}
