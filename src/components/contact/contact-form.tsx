"use client";

import { Turnstile } from "@marsidev/react-turnstile";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  complaintSchema,
  generalEnquirySchema,
  type ComplaintInput,
  type ComplaintOutput,
  type GeneralEnquiryInput,
  type GeneralEnquiryOutput
} from "@/lib/contact-form-schemas";

type FormType = "enquiry" | "parent-complaint" | "student-complaint";

type ContactFormProps = {
  type: FormType;
  title: string;
  description: string;
};

type ApiResponse = { error?: string; message?: string };

const inputClass =
  "mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-base text-[#101828] outline-none transition-colors duration-300 placeholder:text-[#98A2B3] hover:border-black/30 focus:border-[#172B4D] focus:ring-2 focus:ring-[#172B4D]/15";

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm font-normal leading-5 mt-2 text-red-700" role="alert">{message}</p> : null;
}

export function ContactForm({ type, title, description }: ContactFormProps) {
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEnquiry = type === "enquiry";
  const schema = isEnquiry ? generalEnquirySchema : complaintSchema;

  const form = useForm<GeneralEnquiryInput | ComplaintInput, unknown, GeneralEnquiryOutput | ComplaintOutput>({
    resolver: zodResolver(schema),
    defaultValues: isEnquiry
      ? { name: "", phone: "", email: "", subject: "", message: "", website: "" }
      : { name: "", phone: "", email: "", category: "", message: "", website: "" }
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = form;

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
        body: JSON.stringify({ ...values, turnstileToken: token })
      });
      const result = (await response.json()) as ApiResponse;

      if (!response.ok) {
        setFormError(result.error ?? "Your message could not be submitted. Please try again.");
        return;
      }

      setSuccess(true);
      reset();
      setToken(null);
    } catch {
      setFormError("We could not connect to the school server. Check your connection and try again.");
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
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8" aria-live="polite">
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700" aria-hidden="true">
          <span className="text-2xl">✓</span>
        </div>
        <h2 className="text-2xl font-semibold leading-8">Message received</h2>
        <p className="text-base font-normal leading-6 mt-3 text-[#475467]">Your message has been received. The school office will review it.</p>
        <p className="text-base font-normal leading-6 mt-3 text-[#475467]">
          For urgent questions, call <a className="font-semibold text-[#172B4D] underline underline-offset-4" href="tel:+919336950476">+91 9336950476</a>.
        </p>
        <button type="button" onClick={() => { setSuccess(false); setWidgetKey((current) => current + 1); }} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] mt-6 bg-[#172B4D] text-white">
          Send another message
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-8">
      <div>
        <h2 className="text-2xl font-semibold leading-8">{title}</h2>
        <p className="text-sm font-normal leading-5 mt-2 text-[#667085]">{description}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium leading-5 text-[#344054]">Name {!isEnquiry && <span className="font-normal text-[#667085]">(optional)</span>}{isEnquiry && " *"}</span>
          <input {...register("name")} autoComplete="name" className={inputClass} placeholder="Enter your name" />
          <FieldError message={errors.name?.message} />
        </label>

        <label className="block">
          <span className="text-sm font-medium leading-5 text-[#344054]">Phone {!isEnquiry && <span className="font-normal text-[#667085]">(phone or email required)</span>}{isEnquiry && " *"}</span>
          <input {...register("phone")} type="tel" inputMode="tel" autoComplete="tel" className={inputClass} placeholder="10 digit mobile number" />
          <FieldError message={errors.phone?.message} />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-sm font-medium leading-5 text-[#344054]">Email address <span className="font-normal text-[#667085]">(optional)</span></span>
          <input {...register("email")} type="email" autoComplete="email" className={inputClass} placeholder="name@example.com" />
          <FieldError message={errors.email?.message} />
        </label>

        {isEnquiry ? (
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium leading-5 text-[#344054]">Subject *</span>
            <input {...register("subject")} className={inputClass} placeholder="What would you like to ask about?" />
            <FieldError message={errors.subject?.message} />
          </label>
        ) : (
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium leading-5 text-[#344054]">Category *</span>
            <select {...register("category")} className={inputClass} defaultValue="">
              <option value="" disabled>Select a category</option>
              <option value="Academic">Academic</option>
              <option value="Communication">Communication</option>
              <option value="Facilities">Facilities</option>
              <option value="Student support">Student support</option>
              <option value="Other">Other</option>
            </select>
            <FieldError message={errors.category?.message} />
          </label>
        )}

        <label className="block sm:col-span-2">
          <span className="text-sm font-medium leading-5 text-[#344054]">Message *</span>
          <textarea {...register("message")} rows={5} className={inputClass} placeholder="Write your message" />
          <FieldError message={errors.message?.message} />
        </label>
      </div>

      <p className="text-sm font-normal leading-5 rounded-xl bg-[#F2F4F7] p-4 text-[#475467]">
        Messages sent through this form go to the school office for review.
      </p>

      <div className="space-y-3">
        <Turnstile
          key={widgetKey}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
          onSuccess={(nextToken) => { setToken(nextToken); setFormError(null); }}
          onExpire={() => setToken(null)}
          onError={() => { setToken(null); setFormError("The security check could not load. Refresh the check and try again."); }}
        />
        <input {...register("website")} type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
        {formError && (
          <div className="rounded-xl bg-red-50 p-4 text-red-800" role="alert">
            <p className="text-sm font-normal leading-5">{formError}</p>
            <button type="button" onClick={retry} className="text-sm font-semibold leading-5 mt-2 underline underline-offset-4">Try again</button>
          </div>
        )}
      </div>

      <button type="submit" disabled={!token || isSubmitting} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] w-full bg-[#172B4D] text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
        {isSubmitting ? "Sending message…" : "Send message"}
      </button>
    </form>
  );
}
