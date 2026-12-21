"use client";
import { Eye, EyeOff as EyeSlash } from "lucide-react";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/shared/form/Field";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/ui/DataTable/Table";
import { Button } from "@/components/shared/ui/Button";

import { useEffect, useState } from "react";
import { formatSchoolDate } from "@/lib/format/date";
import { inputClassName } from "@/components/shared/form/FormField";

type Session = {
  id: string;
  device: string;
  createdAt: string;
  expiresAt: string;
  lastActiveAt: string;
  ip: string;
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

  async function revokeAll(othersOnly = false) {
    if (
      // eslint-disable-next-line no-alert -- confirm before invalidating every active session.
      !window.confirm(
        othersOnly
          ? "Sign out this account on every other device?"
          : "Sign out this account on every device? You will need to sign in again.",
      )
    )
      return;
    setWorking(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/sessions${othersOnly ? "?others=1" : ""}`,
        { method: "DELETE" },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Sessions could not be revoked.");
      if (othersOnly) await load();
      else window.location.assign("/admin/login");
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
    <section className="w-full rounded-2xl border border-orange-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="m-0 text-lg font-extrabold text-[#142456]">
            Active Sessions &amp; Devices
          </h3>
          <p className="mb-0 mt-1 text-sm text-slate-600">
            Review browser sessions and sign out everywhere if a device is
            unfamiliar.
          </p>
        </div>
        <Button
          variant="custom"
          type="button"
          disabled={
            working || loading || !sessions.some((session) => !session.current)
          }
          onClick={() => void revokeAll(true)}
          className="min-h-10 rounded-lg border border-red-200 px-3 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
        >
          {working ? "Signing out…" : "Sign out all other sessions"}
        </Button>
      </div>
      <ToastOnMessage message={error} variant="error" />
      {loading ? (
        <p role="status" className="mb-0 mt-4 text-sm text-slate-500">
          Loading sessionsâ€¦
        </p>
      ) : sessions.length ? (
        <div className="mt-4 overflow-x-auto rounded-xl border border-orange-100">
          <Table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <TableHeader className="bg-orange-50 text-xs font-bold text-[#142456]">
              <TableRow>
                <TableHead className="px-3 py-3">Device / Browser</TableHead>
                <TableHead className="px-3 py-3">Location</TableHead>
                <TableHead className="px-3 py-3">IP Address</TableHead>
                <TableHead className="px-3 py-3">Last Active</TableHead>
                <TableHead className="px-3 py-3">Status</TableHead>
                <TableHead className="px-3 py-3">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {sessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell className="px-3 py-3 font-semibold text-[#142456]">
                    {session.device}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-slate-600">
                    Not available
                  </TableCell>
                  <TableCell className="px-3 py-3 font-mono text-xs text-slate-700">
                    {session.ip}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-slate-700">
                    {dateLabel(session.lastActiveAt)}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${session.current ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-700"}`}
                    >
                      {session.current ? "Current session" : "Active"}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-3">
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
                    {session.current && (
                      <span className="text-slate-400">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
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
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const passwordStrength =
    newPassword.length < 12 ? 0 : newPassword.length < 16 ? 1 : 2;
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (newPassword.length < 12) {
      setError("Use at least 12 characters for your new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("The new password and confirmation do not match.");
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
      setConfirmPassword("");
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
    <section className="w-full rounded-2xl border border-orange-200 bg-white p-5 sm:p-6">
      <h3 className="m-0 text-lg font-extrabold text-[#142456]">
        Change Password
      </h3>
      <p className="mt-1 text-sm text-slate-600">
        Confirm your current password before saving a new one for {email}.
      </p>
      <form
        noValidate
        onSubmit={submit}
        className="grid gap-x-5 gap-y-4 lg:grid-cols-3"
      >
        <FieldLabel className="text-sm font-semibold">
          Current password
          <span className="relative block">
            <Input
              id="currentPassword"
              type={showPasswords ? "text" : "password"}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className={`${inputClassName} pr-11`}
              required
            />
            <button
              type="button"
              aria-label={showPasswords ? "Hide password" : "Show password"}
              onClick={() => setShowPasswords((visible) => !visible)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600"
            >
              {showPasswords ? <EyeSlash size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </FieldLabel>
        <FieldLabel className="text-sm font-semibold">
          Confirm new password
          <span className="relative block">
            <Input
              id="confirmPassword"
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={`${inputClassName} pr-11`}
              required
            />
            <button
              type="button"
              aria-label={showPasswords ? "Hide password" : "Show password"}
              onClick={() => setShowPasswords((visible) => !visible)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600"
            >
              {showPasswords ? <EyeSlash size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </FieldLabel>
        <FieldLabel className="text-sm font-semibold">
          New password
          <span className="relative block">
            <Input
              id="newPassword"
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className={`${inputClassName} pr-11`}
              required
            />
            <button
              type="button"
              aria-label={showPasswords ? "Hide password" : "Show password"}
              onClick={() => setShowPasswords((visible) => !visible)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600"
            >
              {showPasswords ? <EyeSlash size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </FieldLabel>
        <div className="lg:col-span-2">
          <div
            className="flex gap-1"
            aria-label={`Password strength: ${["Not ready", "Fair", "Strong"][passwordStrength]}`}
          >
            {[0, 1, 2].map((level) => (
              <span
                key={level}
                className={`h-1.5 flex-1 rounded-full ${passwordStrength >= level && newPassword ? "bg-orange-600" : "bg-slate-200"}`}
              />
            ))}
          </div>
          <p className="mb-0 mt-1 text-xs text-slate-500">
            Use 12–128 characters. Common passwords are rejected. Passwords are
            checked against the existing school security policy.
          </p>
        </div>
        <Button
          variant="custom"
          type="submit"
          disabled={saving}
          className="min-h-10 w-fit justify-self-end rounded-lg bg-orange-600 px-4 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-50 lg:col-start-3"
        >
          {saving ? "Updatingâ€¦" : "Update password"}
        </Button>
      </form>
      <ToastOnMessage message={error} variant="error" />
      <ToastOnMessage message={notice} variant="success" />
    </section>
  );
}
