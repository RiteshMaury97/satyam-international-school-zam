"use client";

import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/shared/form/Field";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowClockwise,
  CalendarBlank,
  Check,
  Clock,
  FloppyDisk,
  Gear,
  Hourglass,
  Laptop,
  Lock,
  Shield,
  UsersThree,
  WarningCircle,
} from "@phosphor-icons/react";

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
  idleTimeoutMs: 1_800_000,
  absoluteTimeoutMs: 43_200_000,
  maxSessions: 3,
  otpExpiryMs: 600_000,
  failedLoginThreshold: 5,
  logRetentionDays: 365,
  googleLoginEnabled: true,
};

const fieldDefinitions = [
  {
    key: "idleTimeoutMs",
    label: "Session Timeout (minutes)",
    divisor: 60_000,
    Icon: Clock,
  },
  {
    key: "maxSessions",
    label: "Maximum Sessions Per User",
    divisor: 1,
    Icon: UsersThree,
  },
  {
    key: "failedLoginThreshold",
    label: "Maximum Login Attempts",
    divisor: 1,
    Icon: Lock,
  },
  {
    key: "otpExpiryMs",
    label: "OTP Expiry (minutes)",
    divisor: 60_000,
    Icon: Hourglass,
  },
  {
    key: "absoluteTimeoutMs",
    label: "Maximum Session Duration (hours)",
    divisor: 3_600_000,
    Icon: Laptop,
  },
  {
    key: "logRetentionDays",
    label: "Activity Log Retention (days)",
    divisor: 1,
    Icon: CalendarBlank,
  },
] as const;

function Panel({
  icon,
  title,
  description,
  children,
  className = "",
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)] ${className}`}
    >
      <header className="flex items-center gap-3 bg-gradient-to-r from-orange-50 to-white px-4 py-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-600">
          {icon}
        </span>
        <span>
          <h2 className="text-lg font-bold leading-tight text-[#101d49]">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-sm text-slate-600">{description}</p>
          )}
        </span>
      </header>
      {children}
    </section>
  );
}

export function SecuritySettings() {
  const [settings, setSettings] = useState(defaults);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void fetch("/api/admin/security-settings", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (response.ok) setSettings({ ...defaults, ...(data as Settings) });
        else setMessage(data.error || "Security settings could not be loaded.");
      })
      .catch(() => setMessage("Security settings could not be loaded."));
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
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
      if (!response.ok)
        throw new Error(data.error || "Settings could not be saved.");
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
    <div className="space-y-5 pb-6">
      <div className="flex items-start gap-4 px-1">
        <span className="mt-1 h-12 w-2 shrink-0 rounded-full bg-orange-600" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#101d49]">
            Security Settings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Configure authentication, session, access and security policies for
            the school system.
          </p>
        </div>
      </div>

      <form
        onSubmit={save}
        className="grid items-start gap-4 xl:grid-cols-[1.55fr_1fr]"
      >
        <Panel
          icon={<Shield size={27} weight="bold" />}
          title="Security Configuration"
          description="Update core security parameters and access policies."
          className="xl:row-span-2"
        >
          <div className="space-y-1 px-4 pb-4">
            <div className="grid gap-x-6 gap-y-4 pt-2 sm:grid-cols-2">
              {fieldDefinitions.map(({ key, label, divisor, Icon }) => (
                <FieldLabel
                  key={key}
                  className="block text-sm font-semibold text-[#101d49]"
                >
                  {label} <span className="text-orange-600">*</span>
                  <span className="mt-1.5 flex h-10 overflow-hidden rounded-lg border border-slate-300 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100">
                    <span className="grid w-11 shrink-0 place-items-center border-r border-slate-200 bg-slate-50 text-slate-600">
                      <Icon size={18} />
                    </span>
                    <Input
                      type="number"
                      min={1}
                      value={Math.floor(settings[key] / divisor)}
                      onChange={(event) =>
                        setSettings((current) => ({
                          ...current,
                          [key]: Number(event.target.value) * divisor,
                        }))
                      }
                      className="min-w-0 flex-1 bg-white px-3 text-sm font-medium outline-none"
                    />
                  </span>
                </FieldLabel>
              ))}
            </div>

            <div className="mt-4 border-t border-slate-100">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600">
                  <Lock size={21} weight="bold" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-bold text-[#101d49]">
                    Google Administrator Sign-In
                  </span>
                  <span className="text-xs text-slate-600">
                    Allow administrators to sign in with their Google account.
                  </span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.googleLoginEnabled}
                  aria-label="Google Administrator Sign-In"
                  onClick={() =>
                    setSettings((current) => ({
                      ...current,
                      googleLoginEnabled: !current.googleLoginEnabled,
                    }))
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${settings.googleLoginEnabled ? "bg-green-600" : "bg-slate-300"}`}
                >
                  <span
                    className={`absolute top-1 size-5 rounded-full bg-white shadow transition ${settings.googleLoginEnabled ? "left-6" : "left-1"}`}
                  />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setSettings(defaults);
                  setMessage("");
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-bold text-[#101d49] hover:bg-slate-50"
              >
                <ArrowClockwise size={18} /> Reset to Default
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-orange-600 to-orange-500 px-5 text-sm font-bold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
              >
                <FloppyDisk size={19} weight="bold" />
                {loading ? "Saving…" : "Save Security Settings"}
              </button>
            </div>
            <ToastOnMessage message={message} variant="success" />
          </div>
        </Panel>

        <Panel
          icon={<Gear size={25} weight="bold" />}
          title="Security Policy Summary"
          description="Current authentication and session rules."
        >
          <div className="space-y-2 px-4 pb-4 pt-1">
            {[
              `Administrator sessions expire after ${Math.floor(settings.idleTimeoutMs / 60_000)} minutes of inactivity.`,
              `A session can last up to ${Math.floor(settings.absoluteTimeoutMs / 3_600_000)} hours.`,
              `Each user can have up to ${settings.maxSessions} active sessions.`,
              `One-time passcodes expire after ${Math.floor(settings.otpExpiryMs / 60_000)} minutes.`,
              `Login is temporarily blocked after ${settings.failedLoginThreshold} failed attempts.`,
              `Activity logs are retained for ${settings.logRetentionDays} days.`,
            ].map((item) => (
              <div
                key={item}
                className="flex gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-slate-800"
              >
                <Check
                  size={18}
                  weight="bold"
                  className="mt-0.5 shrink-0 text-green-600"
                />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          icon={<UsersThree size={25} weight="bold" />}
          title="Sign-In & Access"
          description="Authentication options controlled by this configuration."
        >
          <div className="divide-y divide-slate-100 px-4 pb-2">
            <div className="flex items-center gap-3 py-3">
              <span className="grid size-10 place-items-center rounded-xl bg-orange-50 text-orange-600">
                <Shield size={20} />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-bold">
                  Administrator session controls
                </span>
                <span className="text-xs text-slate-600">
                  Idle timeout and concurrent session limits are active.
                </span>
              </span>
              <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-800">
                Active
              </span>
            </div>
            <div className="flex items-center gap-3 py-3">
              <span className="grid size-10 place-items-center rounded-xl bg-orange-50 text-orange-600">
                <WarningCircle size={20} />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-bold">
                  Failed login protection
                </span>
                <span className="text-xs text-slate-600">
                  Threshold: {settings.failedLoginThreshold} attempts.
                </span>
              </span>
              <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-800">
                Active
              </span>
            </div>
            <div className="flex items-center gap-3 py-3">
              <span className="grid size-10 place-items-center rounded-xl bg-orange-50 text-orange-600">
                <Laptop size={20} />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-bold">Google sign-in</span>
                <span className="text-xs text-slate-600">
                  Administrator access through Google accounts.
                </span>
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${settings.googleLoginEnabled ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}`}
              >
                {settings.googleLoginEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          </div>
        </Panel>
      </form>
    </div>
  );
}
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";
