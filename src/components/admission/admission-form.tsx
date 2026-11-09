"use client";

import { Turnstile } from "@marsidev/react-turnstile";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  admissionEnquirySchema,
  type AdmissionEnquiryInput,
  type AdmissionEnquiryOutput
} from "@/lib/admission-schema";

type ApiResponse = {
  message?: string;
  error?: string;
};

const fieldClass =
  "mt-2 w-full rounded-xl border border-border-default bg-white px-4 py-3 text-base text-text-primary outline-none transition-colors duration-300 placeholder:text-text-muted hover:border-border-strong focus:border-brand-action focus:ring-2 focus:ring-brand-sky/40";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm font-normal leading-5 mt-2 text-status-danger" role="alert">{message}</p>;
}

export function AdmissionForm() {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<AdmissionEnquiryInput, unknown, AdmissionEnquiryOutput>({
    resolver: zodResolver(admissionEnquirySchema),
    defaultValues: {
      parentName: "",
      phone: "",
      email: "",
      childName: "",
      dateOfBirth: "",
      classApplyingFor: "",
      previousSchool: "",
      address: "",
      message: "",
      consent: false,
      website: ""
    }
  });

  async function onSubmit(values: AdmissionEnquiryOutput) {
    if (!turnstileToken) {
      setFormError("Complete the security check before submitting your enquiry.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const response = await fetch("/api/forms/admission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, turnstileToken })
      });
      const result = (await response.json()) as ApiResponse;

      if (!response.ok) {
        setFormError(result.error ?? "Your enquiry could not be submitted. Please try again.");
        return;
      }

      setSuccess(true);
      reset();
      setTurnstileToken(null);
    } catch {
      setFormError("We could not connect to the school server. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function retry() {
    setFormError(null);
    setTurnstileToken(null);
    setWidgetKey((current) => current + 1);
  }

  if (success) {
    return (
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8" aria-live="polite">
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-status-success-bg text-status-success" aria-hidden="true">
          <span className="text-2xl">✓</span>
        </div>
        <h2 className="text-2xl font-semibold leading-8">Enquiry received</h2>
        <p className="text-base font-normal leading-6 mt-3 text-text-secondary">
          Enquiry received. Our admission team will contact you.
        </p>
        <p className="text-base font-normal leading-6 mt-4 text-text-secondary">
          You can also call the school at{" "}
          <a className="font-semibold text-brand-deep underline underline-offset-4" href="tel:+919125884343">
            +91 91258 84343
          </a>.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-6 hover:opacity-90"
          onClick={() => {
            setSuccess(false);
            setWidgetKey((current) => current + 1);
          }}
        >
          Send another enquiry
        </button>
      </section>
    );
  }

  return (
    <form
      className="space-y-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-8"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div>
        <h2 className="text-2xl font-semibold leading-8">Parent or guardian details</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium leading-5 text-text-primary">Parent or guardian name *</span>
            <input {...register("parentName")} autoComplete="name" className={fieldClass} placeholder="Enter full name" />
            <FieldError message={errors.parentName?.message} />
          </label>
          <label className="block">
            <span className="text-sm font-medium leading-5 text-text-primary">Phone number *</span>
            <input {...register("phone")} type="tel" inputMode="tel" autoComplete="tel" className={fieldClass} placeholder="10 digit mobile number" />
            <FieldError message={errors.phone?.message} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium leading-5 text-text-primary">Email address <span className="font-normal text-text-muted">(optional)</span></span>
            <input {...register("email")} type="email" autoComplete="email" className={fieldClass} placeholder="name@example.com" />
            <FieldError message={errors.email?.message} />
          </label>
        </div>
      </div>

      <div className="border-t border-border-default pt-6">
        <h2 className="text-2xl font-semibold leading-8">Child details</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium leading-5 text-text-primary">Child’s name *</span>
            <input {...register("childName")} autoComplete="off" className={fieldClass} placeholder="Enter child's full name" />
            <FieldError message={errors.childName?.message} />
          </label>
          <label className="block">
            <span className="text-sm font-medium leading-5 text-text-primary">Date of birth *</span>
            <input {...register("dateOfBirth")} type="date" className={fieldClass} />
            <FieldError message={errors.dateOfBirth?.message} />
          </label>
          <label className="block">
            <span className="text-sm font-medium leading-5 text-text-primary">Class applying for *</span>
            <input {...register("classApplyingFor")} className={fieldClass} placeholder="Enter class" />
            <FieldError message={errors.classApplyingFor?.message} />
          </label>
          <label className="block">
            <span className="text-sm font-medium leading-5 text-text-primary">Previous school <span className="font-normal text-text-muted">(optional)</span></span>
            <input {...register("previousSchool")} className={fieldClass} placeholder="Enter previous school" />
            <FieldError message={errors.previousSchool?.message} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium leading-5 text-text-primary">Address <span className="font-normal text-text-muted">(optional)</span></span>
            <textarea {...register("address")} rows={2} autoComplete="street-address" className={fieldClass} placeholder="Enter your address" />
            <FieldError message={errors.address?.message} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium leading-5 text-text-primary">Message <span className="font-normal text-text-muted">(optional)</span></span>
            <textarea {...register("message")} rows={3} className={fieldClass} placeholder="Share any questions for the admission team" />
            <FieldError message={errors.message?.message} />
          </label>
        </div>
      </div>

      <div className="border-t border-border-default pt-6">
        <label className="flex items-start gap-3">
          <input {...register("consent")} type="checkbox" className="mt-1 size-4 accent-brand-deep" />
          <span className="text-sm font-normal leading-5 text-text-secondary">
            I agree that the school may use the information provided to respond to this admission enquiry. I have read the{" "}
            <a href="/privacy-policy" className="font-semibold text-brand-deep underline underline-offset-4">Privacy policy</a>.
          </span>
        </label>
        <FieldError message={errors.consent?.message} />
      </div>

      <div className="space-y-3">
        <Turnstile
          key={widgetKey}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
          options={{ size: "compact" }}
          onSuccess={(token) => {
            setTurnstileToken(token);
            setFormError(null);
          }}
          onExpire={() => setTurnstileToken(null)}
          onError={() => {
            setTurnstileToken(null);
            setFormError("The security check could not load. Refresh the check and try again.");
          }}
        />
        <input
          {...register("website")}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[10000px] h-px w-px overflow-hidden"
        />
        {formError && (
          <div className="rounded-xl bg-status-danger-bg p-4 text-status-danger" role="alert">
            <p className="text-sm font-normal leading-5">{formError}</p>
            <button type="button" onClick={retry} className="text-sm font-semibold leading-5 mt-2 underline underline-offset-4">
              Try again
            </button>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={!turnstileToken || isSubmitting}
        className="btn btn-primary w-full hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {isSubmitting ? "Sending enquiry…" : "Send admission enquiry"}
      </button>
      <p className="text-sm font-normal leading-5 text-text-muted">Fields marked with * are required.</p>
    </form>
  );
}
