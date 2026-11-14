"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type VisitorStats = {
  pageViews: number;
  allPageViews: number;
  pageUniqueVisitors: number;
  uniqueVisitors: number;
  chromeVisitors: number;
};

function formatted(value: number | undefined): string {
  if (typeof value !== "number") return "—";
  if (value <= 99999) return new Intl.NumberFormat("en-IN").format(value);
  return value >= 1000000
    ? `${(value / 1000000).toFixed(1).replace(/\.0$/, "")}M`
    : `${(value / 100000).toFixed(1).replace(/\.0$/, "")}L`;
}

const metrics = [
  ["This page", "pageViews", "views"],
  ["Page unique today", "pageUniqueVisitors", "estimated"],
  ["Unique visitors today", "uniqueVisitors", "estimated"],
  ["Chrome today", "chromeVisitors", "estimated"],
  ["All pages", "allPageViews", "views"],
] as const;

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
        body: JSON.stringify({ path: pathname }), keepalive: true, cache: "no-store",
      }).then((response) => response.ok ? response.json() as Promise<VisitorStats> : null)
        .then((result) => { if (result) setStats(result); }).catch(() => undefined);
    };
    send();
    window.addEventListener("sis-cookie-consent-change", send);
    return () => window.removeEventListener("sis-cookie-consent-change", send);
  }, [pathname]);

  return (
    <dl aria-label="Website visitor statistics" aria-live="polite" className="m-0 grid min-h-[4.5rem] grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-2 md:grid-cols-5 md:gap-6">
      {metrics.map(([label, key, unit]) => (
        <div key={key}>
          <dt className="text-[10px] font-semibold uppercase tracking-[.12em] text-white/55">{label}</dt>
          <dd title={stats ? undefined : "Statistics load after analytics consent and may be temporarily unavailable."} className="mt-1 text-sm font-semibold text-white">
            <span className="tabular-nums">{formatted(stats?.[key])}</span>{" "}
            <span className="text-xs font-normal text-white/65">{unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
