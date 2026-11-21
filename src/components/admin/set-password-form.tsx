"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/shared/form/Field";
import { useState } from "react";
import Link from "next/link";
export function SetPasswordForm({ code }: { code: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!code) {
      setError("This password setup link is invalid or expired.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, password }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Password could not be set.");
      setDone(true);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Password could not be set.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-6 shadow"
    >
      <h1 className="text-2xl font-bold text-[#142456]">
        Set your administrator password
      </h1>
      <p className="text-sm text-slate-600">
        Use at least 12 characters. Email verification will be required at
        sign-in.
      </p>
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
      <ToastOnMessage message={error} variant="error" />
      {done ? (
        <Link
          className="block rounded-lg bg-orange-600 p-3 text-center font-bold text-white"
          href="/admin/login"
        >
          Password saved — sign in
        </Link>
      ) : (
        <button
          disabled={busy}
          className="w-full rounded-lg bg-orange-600 p-3 font-bold text-white disabled:opacity-50"
        >
          {busy ? "Saving…" : "Set password"}
        </button>
      )}
    </form>
  );
}
