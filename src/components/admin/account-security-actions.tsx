"use client";

import { Button } from "@/components/shared/ui/Button";

import { useEffect, useState } from "react";
import { formatSchoolDate } from "@/lib/format/date";
import { inputClassName } from "@/components/shared/form/FormField";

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

  async function revokeOne(id: string) {
    setError("");
    try {
      const response = await fetch(
        `/api/admin/sessions?id=${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Session could not be revoked.");
      if (sessions.find((session) => session.id === id)?.current) {
        window.location.assign("/admin/login");
        return;
      }
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Session could not be revoked.",
      );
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
              <span className="min-w-0">
                <strong className="block text-sm text-[#142456]">
                  {session.device}
                  {session.current ? " · This device" : ""}
                </strong>
                <span className="text-xs text-slate-600">
                  Signed in {dateLabel(session.createdAt)} · Expires{" "}
                  {dateLabel(session.expiresAt)}
                </span>
              </span>
              {!session.current && (
                <Button
                  variant="custom"
                  type="button"
                  onClick={() => void revokeOne(session.id)}
                  className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"
                >
                  Revoke
                </Button>
              )}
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
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (newPassword.length < 12) {
      setError("Use at least 12 characters for your new password.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/password/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Password could not be changed.");
      setCurrentPassword("");
      setNewPassword("");
      setNotice("Password updated. Sign in again with your new password.");
      window.setTimeout(() => window.location.assign("/admin/login"), 900);
    } catch (cause) {
      setError(
        cause instanceof Error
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
        Confirm your current password before saving a new one for {email}.
      </p>
      <form noValidate onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Current password
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className={inputClassName}
          />
        </label>
        <label className="text-sm font-semibold">
          New password
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className={inputClassName}
          />
        </label>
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
