"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const CONSENT_KEY = "sis-cookie-consent-v1";

export function CookieConsentBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [consent, setConsent] = useState<"accepted" | "rejected" | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_KEY);
    const choice = stored === "accepted" || stored === "rejected" ? stored : null;
    setConsent(choice);
    setVisible(choice === null);
    setLoaded(true);
  }, []);

  function choose(value: "accepted" | "rejected") {
    localStorage.setItem(CONSENT_KEY, value);
    setConsent(value);
    setVisible(false);
    window.dispatchEvent(new Event("sis-cookie-consent-change"));
  }

  if (pathname.startsWith("/admin")) return null;
  if (!visible) {
    if (!loaded || consent === "accepted") return null;
    return <button type="button" onClick={() => setVisible(true)} className="fixed bottom-3 right-3 z-[90] rounded-full border border-orange-200 bg-white px-3 py-2 text-xs font-bold text-orange-900 shadow-md sm:bottom-5 sm:right-5">Cookie settings</button>;
  }
  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-2xl border border-orange-200 bg-white p-5 text-[#142456] shadow-[0_14px_50px_-18px_rgba(20,36,86,.4)] sm:inset-x-6 sm:bottom-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="m-0 text-base font-bold">Your privacy choices</h2>
          <p className="mb-0 mt-1 max-w-xl text-sm leading-5 text-slate-600">
            We use essential storage to keep this choice. If you allow
            analytics, we use Google Analytics and our visitor counter to
            understand which pages are useful.
            Read our{" "}
            <Link
              href="/cookie-policy"
              className="font-semibold text-orange-700 underline"
            >
              cookie policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose("rejected")}
            className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold hover:bg-slate-50"
          >
            Reject analytics
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="min-h-10 rounded-lg bg-orange-600 px-3 text-sm font-bold text-white hover:bg-orange-700"
          >
            Allow analytics
          </button>
        </div>
      </div>
    </aside>
  );
}
