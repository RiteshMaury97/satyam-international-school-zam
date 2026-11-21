"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/shared/form/Field";
import { useState } from "react";
export function MandatoryPasswordChange() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Password could not be changed.");
      window.location.assign("/admin/login?passwordChanged=1");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Password could not be changed.",
      );
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-6 shadow"
    >
      <h1 className="text-2xl font-bold text-[#142456]">Set a new password</h1>
      <p className="text-sm text-slate-600">
        Choose a password with at least 12 characters. You will sign in again
        after it is saved.
      </p>
      <FieldLabel className="block text-sm font-semibold">
        New password
        <Input
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 w-full rounded-lg border p-3"
        />
      </FieldLabel>
      <FieldLabel className="block text-sm font-semibold">
        Confirm password
        <Input
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          className="mt-1 w-full rounded-lg border p-3"
        />
      </FieldLabel>
      <ToastOnMessage message={error} variant="error" />
      <button
        disabled={busy}
        className="w-full rounded-lg bg-orange-600 p-3 font-bold text-white disabled:opacity-50"
      >
        {busy ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
