"use client";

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
      <label className="block text-sm font-semibold">
        Your name
        <input
          name="name"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 px-3"
        />
      </label>
      <label className="block text-sm font-semibold">
        Email address
        <input
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 px-3"
        />
      </label>
      <label className="block text-sm font-semibold">
        Request type
        <select
          name="requestType"
          required
          className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
        >
          <option value="access">Request access to my information</option>
          <option value="correction">Request a correction</option>
          <option value="deletion">Request deletion</option>
        </select>
      </label>
      <label className="block text-sm font-semibold">
        Details (optional)
        <textarea
          name="details"
          maxLength={1000}
          rows={4}
          className="mt-1 block w-full rounded-lg border border-slate-300 p-3"
        />
      </label>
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
      <button
        disabled={busy || !token}
        className="min-h-11 rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-700 disabled:opacity-50"
      >
        {busy ? "Sending…" : "Submit request"}
      </button>
    </form>
  );
}
