"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Eye,
  FileText,
  Monitor,
  SquaresFour,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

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
  ["This page", "pageViews", "views", Eye],
  ["Page visitors today", "pageUniqueVisitors", "estimated", FileText],
  ["Unique visitors today", "uniqueVisitors", "estimated", Monitor],
  ["Chrome today", "chromeVisitors", "estimated", UsersThree],
  ["All pages", "allPageViews", "views", SquaresFour],
] as const;

export function FooterAnalytics() {
  const pathname = usePathname() || "/";
  const lastPath = useRef<string | null>(null);
  const [stats, setStats] = useState<Partial<VisitorStats> | null>(null);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    setStats(null);
    const send = () => {
      if (localStorage.getItem("sis-cookie-consent-v1") !== "accepted") return;
      void fetch("/api/analytics/visit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-sis-analytics-consent": "true",
        },
        body: JSON.stringify({ path: pathname }),
        keepalive: true,
        cache: "no-store",
      })
        .then((response) =>
          response.ok
            ? (response.json() as Promise<Partial<VisitorStats>>)
            : null,
        )
        .then((result) => {
          if (result) setStats(result);
        })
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
      className="m-0 grid grid-cols-2 gap-x-2 gap-y-1 sm:grid-cols-3 lg:min-h-11 lg:grid-cols-5 lg:gap-x-0"
    >
      {metrics.map(([label, key, unit, Icon]) => (
        <div
          key={key}
          className="flex min-h-[58px] items-center gap-3 px-2 py-2 first:pl-0 sm:px-3 lg:min-h-10 lg:justify-center lg:border-l lg:border-orange-300 lg:py-0 first:lg:border-0"
        >
          <Icon
            size={25}
            weight="duotone"
            className="shrink-0 text-orange-600"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <dt className="text-[9px] font-semibold uppercase leading-3 tracking-[.05em] text-slate-600">
              {label}
            </dt>
            <dd
              title={
                key === "allPageViews"
                  ? "Total page views across all public pages and visitors."
                  : stats
                    ? undefined
                    : "Statistics load after analytics consent and may be temporarily unavailable."
              }
              className="mt-0.5 text-sm font-bold leading-4 text-[#101f43]"
            >
              <span className="tabular-nums">{formatted(stats?.[key])}</span>{" "}
              <span className="text-[10px] font-normal text-slate-600">
                {unit}
              </span>
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
