"use client";

import { Button } from "@/components/shared/ui/Button";

import { useEffect, useState } from "react";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut,
  updatePassword,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { formatSchoolDate } from "@/lib/format/date";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import { changePasswordSchema } from "@/lib/validation/fields";
import { zodFieldErrors } from "@/lib/validation/api-errors";

type Session = {
  id: string;
  device: string;
  createdAt: string;
  expiresAt: string;
  current: boolean;
};

function dateLabel(value: string) {
  return (
    formatSchoolDate(value, {
      dateStyle: "medium",
      timeStyle: "short",
    }) || "Date unavailable"
  );
}

export function ActiveAdminSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/sessions", {
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Sessions could not be loaded.");
      setSessions(result.sessions);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Sessions could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);

  async function revokeAll() {
    if (
      // eslint-disable-next-line no-alert -- confirm before invalidating every active session.
      !window.confirm(
        "Sign out this account on every device? You will need to sign in again.",
      )
    )
      return;
    setWorking(true);
    setError("");
    try {
      const response = await fetch("/api/admin/sessions", { method: "DELETE" });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Sessions could not be revoked.");
      await signOut(getFirebaseAuth()).catch(() => undefined);
      window.location.assign("/admin/login");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Sessions could not be revoked.",
      );
      setWorking(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="m-0 text-base font-bold text-[#142456]">
            Active sessions &amp; devices
          </h3>
          <p className="mb-0 mt-1 text-sm text-slate-600">
            Review browser sessions and sign out everywhere if a device is
            unfamiliar.
          </p>
        </div>
        <Button
          variant="custom"
          type="button"
          disabled={working || loading || !sessions.length}
          onClick={() => void revokeAll()}
          className="min-h-10 rounded-lg border border-red-200 px-3 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
        >
          {working ? "Signing out…" : "Sign out everywhere"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="mb-0 mt-4 text-sm text-slate-500">
          Loading sessions…
        </p>
      ) : sessions.length ? (
        <ul className="mb-0 mt-4 space-y-2 p-0">
          {sessions.map((session) => (
            <li
              key={session.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-3"
            >
              <span>
                <strong className="block text-sm text-[#142456]">
                  {session.device}
                  {session.current ? " · This device" : ""}
                </strong>
                <span className="text-xs text-slate-600">
                  Signed in {dateLabel(session.createdAt)} · Expires{" "}
                  {dateLabel(session.expiresAt)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-0 mt-4 text-sm text-slate-500">
          No device details are available for this session. Sign in again to
          register this browser.
        </p>
      )}
    </section>
  );
}

export function ChangeAdminPassword({ email }: { email: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
    });
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first) document.getElementById(first)?.focus();
      return;
    }
    setFieldErrors({});
    const user = getFirebaseAuth().currentUser;
    if (!user || !email) {
      setError("Sign in again before changing your password.");
      return;
    }
    setSaving(true);
    try {
      const credential = EmailAuthProvider.credential(
        email,
        parsed.data.currentPassword,
      );
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, parsed.data.newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setNotice(
        "Password updated. Use the new password next time you sign in.",
      );
    } catch (cause) {
      const code =
        cause && typeof cause === "object" && "code" in cause
          ? String(cause.code)
          : "";
      setError(
        code === "auth/wrong-password" || code === "auth/invalid-credential"
          ? "The current password is incorrect."
          : code === "auth/requires-recent-login"
            ? "Please sign in again, then retry."
            : cause instanceof Error
              ? cause.message
              : "Password could not be changed.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="m-0 text-base font-bold text-[#142456]">
        Change password
      </h3>
      <p className="mt-1 text-sm text-slate-600">
        Confirm your current password before saving a new one.
      </p>
      <form noValidate onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <FormErrorSummary
          errors={Object.entries(fieldErrors).map(([id, message]) => ({
            id,
            label:
              id === "currentPassword" ? "Current password" : "New password",
            message,
          }))}
        />
        <FormField
          label="Current password"
          htmlFor="currentPassword"
          required
          error={fieldErrors.currentPassword}
          labelClassName="text-sm font-semibold"
        >
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField
          label="New password"
          htmlFor="newPassword"
          required
          error={fieldErrors.newPassword}
          labelClassName="text-sm font-semibold"
        >
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className={inputClassName}
          />
        </FormField>
        <Button
          variant="custom"
          type="submit"
          disabled={saving}
          className="min-h-10 w-fit rounded-lg bg-orange-600 px-4 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-50"
        >
          {saving ? "Updating…" : "Update password"}
        </Button>
      </form>
      {error && (
        <p role="alert" className="mb-0 mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mb-0 mt-3 text-sm text-green-700">
          {notice}
        </p>
      )}
    </section>
  );
}
