"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type VisitorStats = {
  pageViews: number;
  pageUniqueVisitors: number;
  uniqueVisitors: number;
  chromeVisitors: number;
};

function formatted(value: number | undefined): string {
  return typeof value === "number"
    ? new Intl.NumberFormat("en-IN").format(value)
    : "—";
}

export function VisitorCounter() {
  const pathname = usePathname() || "/";
  const lastPath = useRef<string | null>(null);
  const [stats, setStats] = useState<VisitorStats | null>(null);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    setStats(null);

    const send = () => {
      if (localStorage.getItem("sis-cookie-consent-v1") !== "accepted") return;
      void fetch("/api/analytics/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-sis-analytics-consent": "true" },
        body: JSON.stringify({ path: pathname }),
        keepalive: true,
        cache: "no-store",
      })
        .then((response) => response.ok ? response.json() as Promise<VisitorStats> : null)
        .then((result) => { if (result) setStats(result); })
        .catch(() => undefined);
    };
    send();
    window.addEventListener("sis-cookie-consent-change", send);
    return () => window.removeEventListener("sis-cookie-consent-change", send);
  }, [pathname]);

  return (
    <dl
      aria-label="Website visitor statistics"
      aria-live="polite"
      className="m-0 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-4 sm:gap-6"
    >
      <div>
        <dt className="text-[10px] font-semibold uppercase tracking-[.12em] text-white/45">
          This page
        </dt>
        <dd className="mt-1 text-sm font-semibold text-white">
          {formatted(stats?.pageViews)}{" "}
          <span className="text-xs font-normal text-white/55">views</span>
        </dd>
      </div>
      <div>
        <dt className="text-[10px] font-semibold uppercase tracking-[.12em] text-white/45">
          Page unique today
        </dt>
        <dd className="mt-1 text-sm font-semibold text-white">
          {formatted(stats?.pageUniqueVisitors)}{" "}
          <span className="text-xs font-normal text-white/55">estimated</span>
        </dd>
      </div>
      <div>
        <dt className="text-[10px] font-semibold uppercase tracking-[.12em] text-white/45">
          Unique visitors today
        </dt>
        <dd className="mt-1 text-sm font-semibold text-white">
          {formatted(stats?.uniqueVisitors)}{" "}
          <span className="text-xs font-normal text-white/55">estimated</span>
        </dd>
      </div>
      <div>
        <dt className="text-[10px] font-semibold uppercase tracking-[.12em] text-white/45">
          Chrome today
        </dt>
        <dd className="mt-1 text-sm font-semibold text-white">
          {formatted(stats?.chromeVisitors)}{" "}
          <span className="text-xs font-normal text-white/55">estimated</span>
        </dd>
      </div>
    </dl>
  );
}
