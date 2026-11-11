"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Analytics } from "firebase/analytics";

const CONSENT_KEY = "sis-cookie-consent-v1";

export function FirebaseAnalytics() {
  const pathname = usePathname() || "/";
  const analyticsRef = useRef<Analytics | null>(null);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let disposed = false;

    const syncConsent = async () => {
      if (localStorage.getItem(CONSENT_KEY) !== "accepted") {
        if (analyticsRef.current) {
          const { setAnalyticsCollectionEnabled } =
            await import("firebase/analytics");
          setAnalyticsCollectionEnabled(analyticsRef.current, false);
        }
        return;
      }

      const {
        isSupported,
        getAnalytics,
        setAnalyticsCollectionEnabled,
        logEvent,
      } = await import("firebase/analytics");
      if (disposed || !(await isSupported())) return;
      const { getFirebaseClientApp } = await import("@/lib/firebase-client");
      const analytics =
        analyticsRef.current ?? getAnalytics(getFirebaseClientApp());
      analyticsRef.current = analytics;
      setAnalyticsCollectionEnabled(analytics, true);
      logEvent(analytics, "page_view", {
        page_path: pathname,
        page_location: window.location.href,
        page_title: document.title,
      });
    };

    void syncConsent().catch(() => undefined);
    window.addEventListener("sis-cookie-consent-change", syncConsent);
    return () => {
      disposed = true;
      window.removeEventListener("sis-cookie-consent-change", syncConsent);
    };
  }, [pathname]);

  return null;
}
