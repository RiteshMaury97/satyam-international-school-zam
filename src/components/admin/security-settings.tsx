"use client";
import { useEffect, useState } from "react";
type Settings = {
  idleTimeoutMs: number;
  absoluteTimeoutMs: number;
  maxSessions: number;
  otpExpiryMs: number;
  failedLoginThreshold: number;
  logRetentionDays: number;
  googleLoginEnabled: boolean;
};
const defaults: Settings = {
  idleTimeoutMs: 1800000,
  absoluteTimeoutMs: 43200000,
  maxSessions: 3,
  otpExpiryMs: 600000,
  failedLoginThreshold: 5,
  logRetentionDays: 365,
  googleLoginEnabled: true,
};
export function SecuritySettings() {
  const [settings, setSettings] = useState(defaults);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    void fetch("/api/admin/security-settings", { cache: "no-store" })
      .then(async (r) => {
        const data = await r.json();
        if (r.ok) setSettings(data as Settings);
      })
      .catch(() => setMessage("Security settings could not be loaded."));
  }, []);
  function field(
    key: Exclude<keyof Settings, "googleLoginEnabled">,
    label: string,
    divisor = 1,
  ) {
    return (
      <label className="block text-sm font-semibold">
        {label}
        <input
          type="number"
          min={1}
          value={Math.floor(settings[key] / divisor)}
          onChange={(event) =>
            setSettings((current) => ({
              ...current,
              [key]: Number(event.target.value) * divisor,
            }))
          }
          className="mt-1 block w-full rounded-lg border p-2"
        />
      </label>
    );
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/security-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage("Security settings saved.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Security settings could not be saved.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <form
      onSubmit={save}
      className="grid gap-4 rounded-xl border bg-white p-5 sm:grid-cols-2"
    >
      {field("idleTimeoutMs", "Idle timeout (minutes)", 60000)}
      {field("absoluteTimeoutMs", "Absolute session lifetime (hours)", 3600000)}
      {field("maxSessions", "Maximum concurrent sessions")}
      {field("otpExpiryMs", "OTP expiry (minutes)", 60000)}
      {field("failedLoginThreshold", "Failed login threshold")}
      {field("logRetentionDays", "Activity retention (days)")}
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          checked={settings.googleLoginEnabled}
          onChange={(event) =>
            setSettings((current) => ({
              ...current,
              googleLoginEnabled: event.target.checked,
            }))
          }
        />{" "}
        Allow Google administrator sign-in
      </label>
      <button
        disabled={loading}
        className="w-fit rounded-lg bg-orange-600 px-4 py-2 font-bold text-white"
      >
        {loading ? "Saving…" : "Save security settings"}
      </button>
      {message && (
        <p role="status" className="sm:col-span-2">
          {message}
        </p>
      )}
    </form>
  );
}
