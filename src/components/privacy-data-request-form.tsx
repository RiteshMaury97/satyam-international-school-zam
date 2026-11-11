"use client";

import { Button } from "@/components/shared/ui/Button";
import { FormField, inputClassName } from "@/components/shared/form/FormField";

import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";

export function PrivacyDataRequestForm() {
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/privacy/data-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, turnstileToken: token }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Request could not be submitted.");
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
    <form onSubmit={submit} className="mt-6 space-y-4">
      <FormField label="Your name" htmlFor="privacy-name" required labelClassName="block text-sm font-semibold text-text-primary">
        <input
          id="privacy-name"
          name="name"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          className={inputClassName}
        />
      </FormField>
      <FormField label="Email address" htmlFor="privacy-email" required labelClassName="block text-sm font-semibold text-text-primary">
        <input
          id="privacy-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className={inputClassName}
        />
      </FormField>
      <FormField label="Request type" htmlFor="privacy-request-type" required labelClassName="block text-sm font-semibold text-text-primary">
        <select
          id="privacy-request-type"
          name="requestType"
          required
          className={inputClassName}
        >
          <option value="access">Request access to my information</option>
          <option value="correction">Request a correction</option>
          <option value="deletion">Request deletion</option>
        </select>
      </FormField>
      <FormField label="Details (optional)" htmlFor="privacy-details" labelClassName="block text-sm font-semibold text-text-primary">
        <textarea
          id="privacy-details"
          name="details"
          maxLength={1000}
          rows={4}
          className={inputClassName}
        />
      </FormField>
      <label aria-hidden="true" className="hidden">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <Turnstile
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""}
        onSuccess={setToken}
        onExpire={() => setToken("")}
        onError={() => setToken("")}
      />
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <Button variant="custom"
        disabled={busy || !token}
        className="min-h-11 rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-700 disabled:opacity-50"
      >
        {busy ? "Sending…" : "Submit request"}
      </Button>
    </form>
  );
}
