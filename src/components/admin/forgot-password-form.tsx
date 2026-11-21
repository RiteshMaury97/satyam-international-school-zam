"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/shared/form/Field";
import { useState } from "react";
import { OtpInput } from "@/components/admin/otp-input";
import { Turnstile } from "@marsidev/react-turnstile";
export function ForgotPasswordForm() {
  const [identifier, setIdentifier] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [step, setStep] = useState<"username" | "otp" | "password">("username");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function requestCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), captchaToken }),
      });
      if (!response.ok)
        throw new Error("A reset request could not be processed.");
      setMessage(
        "If the account is eligible, a verification code has been sent to its registered email.",
      );
      setStep("otp");
      setCaptchaToken("");
      setCaptchaKey((key) => key + 1);
    } catch (cause) {
      setCaptchaToken("");
      setCaptchaKey((key) => key + 1);
      setError(
        cause instanceof Error
          ? cause.message
          : "A reset request could not be processed.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/verify-reset-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error || "Verification code is invalid or expired.",
        );
      setStep("password");
      setMessage("Email verified. Choose a new password.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Verification failed.");
    } finally {
      setBusy(false);
    }
  }
  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Password could not be reset.");
      setMessage("Password reset. Sign in using your new password.");
      window.setTimeout(() => window.location.assign("/admin/login"), 1000);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Password could not be reset.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="w-full max-w-md rounded-2xl border bg-white p-6 shadow">
      <h1 className="text-2xl font-bold text-[#142456]">
        Reset administrator password
      </h1>
      <ToastOnMessage message={message} variant="success" />
      <ToastOnMessage message={error} variant="error" />
      {step === "username" && (
        <form onSubmit={requestCode} className="mt-5 space-y-4">
          <FieldLabel className="block text-sm font-semibold">
            Username or email
            <Input
              required
              type="text"
              autoComplete="username"
              placeholder="Enter username or email"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              className="mt-1 w-full rounded-lg border p-3"
            />
          </FieldLabel>
          {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? (
            <Turnstile
              key={captchaKey}
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              onSuccess={setCaptchaToken}
              onExpire={() => setCaptchaToken("")}
              onError={() => setCaptchaToken("")}
            />
          ) : (
            <ToastOnMessage
              message="The security check is not configured."
              title="Security check unavailable"
              description="Refresh later or contact the school administrator for help."
            />
          )}
          <button
            disabled={busy || !captchaToken}
            className="w-full rounded-lg bg-orange-600 p-3 font-bold text-white"
          >
            {busy ? "Please wait…" : "Continue"}
          </button>
        </form>
      )}
      {step === "otp" && (
        <form onSubmit={verifyCode} className="mt-5 space-y-4">
          <p className="text-sm text-slate-600">
            Enter the six-digit email code. If there is an eligible account, it
            was sent to the registered address.
          </p>
          <OtpInput value={code} onChange={setCode} />
          <button
            disabled={busy || code.length !== 6}
            className="w-full rounded-lg bg-orange-600 p-3 font-bold text-white"
          >
            {busy ? "Verifying…" : "Verify code"}
          </button>
        </form>
      )}
      {step === "password" && (
        <form onSubmit={resetPassword} className="mt-5 space-y-4">
          <FieldLabel className="block text-sm font-semibold">
            New password
            <Input
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border p-3"
            />
          </FieldLabel>
          <FieldLabel className="block text-sm font-semibold">
            Confirm password
            <Input
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className="mt-1 w-full rounded-lg border p-3"
            />
          </FieldLabel>
          <button
            disabled={busy}
            className="w-full rounded-lg bg-orange-600 p-3 font-bold text-white"
          >
            {busy ? "Resetting…" : "Reset password"}
          </button>
        </form>
      )}
    </section>
  );
}
