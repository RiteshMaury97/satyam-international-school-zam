"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { Button } from "@/components/shared/ui/Button";
import { FormField, inputClassName } from "@/components/shared/form/FormField";

import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { privacyRequestSchema } from "@/lib/contact-form-schemas";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import { readValidationFailure } from "@/lib/validation/client-errors";
import { Layers, Mail, MessageSquare, Send, UserRound } from "lucide-react";

export function PrivacyDataRequestForm() {
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [reference, setReference] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setFieldErrors({});
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());
    const parsed = privacyRequestSchema.safeParse({
      ...payload,
      turnstileToken: token,
    });
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      setBusy(false);
      const first = Object.keys(nextErrors)[0];
      if (first)
        requestAnimationFrame(() => {
          const control = formElement.elements.namedItem(first);
          if (control instanceof HTMLElement) {
            control.focus();
            control.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        });
      return;
    }
    try {
      const response = await fetch("/api/privacy/data-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setFieldErrors(failure.errors ?? {});
        setError(failure.message ?? "Request could not be submitted.");
        return;
      }
      const result = await response.json();
      setReference(result.reference);
      formElement.reset();
      setToken("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Request could not be submitted.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (reference)
    return (
      <div
        role="status"
        className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5 text-green-900"
      >
        <strong>Request received</strong>
        <p className="mb-0 mt-1 text-sm">
          Reference: {reference}. The school may contact you to verify your
          identity before taking action.
        </p>
      </div>
    );
  return (
    <form
      noValidate
      onSubmit={submit}
      className="mt-6 space-y-5 sm:mt-7 sm:space-y-6"
    >
      <p className="rounded-xl bg-orange-50 p-4 text-sm leading-6 text-slate-700">
        The school will use your contact details and request information to
        verify and respond to this privacy request. We may ask for proportionate
        proof of identity or authority. Read the{" "}
        <a className="font-semibold underline" href="/privacy-policy">
          Privacy Policy
        </a>{" "}
        for how to exercise your rights and contact the school.
      </p>
      <div className="grid grid-cols-[38px_minmax(0,1fr)] gap-3 sm:grid-cols-[48px_minmax(0,1fr)] sm:gap-4">
        <UserRound
          size={27}
          aria-hidden="true"
          className="mt-1 justify-self-center text-[#e85a00]"
        />
        <FormField
          label="Your name"
          htmlFor="privacy-name"
          error={fieldErrors.name}
          required
          labelClassName="block text-base font-bold text-[#10234f]"
        >
          <input
            id="privacy-name"
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            placeholder="Enter your full name"
            className={`${inputClassName} !min-h-[52px] !rounded-xl !border-slate-300 !px-4 !text-base focus:!border-orange-500 focus:!ring-orange-200`}
          />
        </FormField>
      </div>
      <div className="grid grid-cols-[38px_minmax(0,1fr)] gap-3 sm:grid-cols-[48px_minmax(0,1fr)] sm:gap-4">
        <Mail
          size={27}
          aria-hidden="true"
          className="mt-1 justify-self-center text-[#e85a00]"
        />
        <FormField
          label="Email address"
          htmlFor="privacy-email"
          error={fieldErrors.email}
          required
          labelClassName="block text-base font-bold text-[#10234f]"
        >
          <input
            id="privacy-email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="Enter your email address"
            className={`${inputClassName} !min-h-[52px] !rounded-xl !border-slate-300 !px-4 !text-base focus:!border-orange-500 focus:!ring-orange-200`}
          />
        </FormField>
      </div>
      <div className="grid grid-cols-[38px_minmax(0,1fr)] gap-3 sm:grid-cols-[48px_minmax(0,1fr)] sm:gap-4">
        <Layers
          size={27}
          aria-hidden="true"
          className="mt-1 justify-self-center text-[#e85a00]"
        />
        <FormField
          label="Request type"
          htmlFor="privacy-request-type"
          error={fieldErrors.requestType}
          required
          labelClassName="block text-base font-bold text-[#10234f]"
        >
          <Select
            id="privacy-request-type"
            name="requestType"
            required
            className={`${inputClassName} !min-h-[52px] !rounded-xl !border-slate-300 !px-4 !text-base focus:!border-orange-500 focus:!ring-orange-200`}
          >
            <option value="access">Request access to my information</option>
            <option value="correction">Request a correction</option>
            <option value="deletion">Request deletion</option>
          </Select>
        </FormField>
      </div>
      <div className="grid grid-cols-[38px_minmax(0,1fr)] gap-3 sm:grid-cols-[48px_minmax(0,1fr)] sm:gap-4">
        <MessageSquare
          size={27}
          aria-hidden="true"
          className="mt-1 justify-self-center text-[#e85a00]"
        />
        <FormField
          label="Details (optional)"
          htmlFor="privacy-details"
          error={fieldErrors.details}
          labelClassName="block text-base font-bold text-[#10234f]"
        >
          <textarea
            id="privacy-details"
            name="details"
            maxLength={1000}
            rows={4}
            placeholder="Provide any additional details about your request..."
            className={`${inputClassName} !min-h-32 !rounded-xl !border-slate-300 !px-4 !py-3 !text-base focus:!border-orange-500 focus:!ring-orange-200`}
          />
        </FormField>
      </div>
      <FieldLabel aria-hidden="true" className="hidden">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </FieldLabel>
      <Turnstile
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""}
        onSuccess={setToken}
        onExpire={() => setToken("")}
        onError={() => setToken("")}
      />
      <ToastOnMessage message={error} variant="error" />
      <Button
        variant="custom"
        disabled={busy || !token}
        className="ml-[50px] inline-flex min-h-14 items-center gap-3 rounded-2xl bg-[#ed570b] px-7 text-base font-extrabold text-white shadow-sm hover:bg-[#cf4b00] disabled:opacity-50 sm:ml-16 sm:px-8"
      >
        <Send size={21} aria-hidden="true" />
        {busy ? "Sending..." : "Submit request"}
      </Button>
    </form>
  );
}
