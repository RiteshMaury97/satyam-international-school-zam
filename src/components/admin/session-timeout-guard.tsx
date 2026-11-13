"use client";
import { useCallback, useEffect, useState } from "react";
export function SessionTimeoutGuard() {
  const [expiresAt, setExpiresAt] = useState(0);
  const [warningMs, setWarningMs] = useState(120_000);
  const [now, setNow] = useState(Date.now());
  const [working, setWorking] = useState(false);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/session", { cache: "no-store" });
      // A temporary dev-server restart, network interruption, or backend
      // failure is not proof that the administrator's session has expired.
      if (response.status === 401 || response.status === 403) {
        window.location.assign("/admin/session-expired");
        return;
      }
      if (!response.ok) return;
      const result = (await response.json()) as {
        idleExpiresAt: number;
        warningMs: number;
      };
      setExpiresAt(result.idleExpiresAt);
      setWarningMs(result.warningMs);
    } catch {
      // Keep the current session UI and retry on the next poll.
    }
  }, []);
  useEffect(() => {
    void refresh();
    const poll = window.setInterval(() => void refresh(), 30_000);
    const clock = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(poll);
      window.clearInterval(clock);
    };
  }, [refresh]);
  async function staySignedIn() {
    setWorking(true);
    try {
      const response = await fetch("/api/admin/session", { method: "POST" });
      if (response.status === 401 || response.status === 403) {
        window.location.assign("/admin/session-expired");
        return;
      }
      if (!response.ok) return;
      const result = (await response.json()) as { idleExpiresAt: number };
      setExpiresAt(result.idleExpiresAt);
    } catch {
      // Allow a later attempt if the keep-alive request was interrupted.
    } finally {
      setWorking(false);
    }
  }
  async function signOut() {
    await fetch("/api/admin/session", { method: "DELETE" });
    window.location.assign("/admin/login");
  }
  if (!expiresAt || expiresAt - now > warningMs) return null;
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="session-warning-title"
      className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/50 p-4"
    >
      <section className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <h2
          id="session-warning-title"
          className="text-lg font-bold text-[#142456]"
        >
          Your session is about to expire
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          You will be signed out in about{" "}
          {Math.max(1, Math.ceil((expiresAt - now) / 60_000))} minute(s) due to
          inactivity.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button
            onClick={() => void signOut()}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Sign out
          </button>
          <button
            disabled={working}
            onClick={() => void staySignedIn()}
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
          >
            {working ? "Staying signed in…" : "Stay signed in"}
          </button>
        </div>
      </section>
    </div>
  );
}
