"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const CONSENT_KEY = "sis-cookie-consent-v1";
const CONTAINER_ID = "GTM-P6FRKWWK";

declare global {
  interface Window {
    dataLayer?: Array<unknown[] | Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

export function GoogleTagManager() {
  const pathname = usePathname() || "/";
  const loaded = useRef(false);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    const loadAfterConsent = () => {
      const accepted = localStorage.getItem(CONSENT_KEY) === "accepted";
      if (!accepted) {
        if (loaded.current) {
          window.gtag?.("consent", "update", {
            analytics_storage: "denied",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied",
          });
        }
        return;
      }

      window.dataLayer = window.dataLayer || [];
      window.gtag = (...args: unknown[]) => window.dataLayer?.push(args);
      if (loaded.current) {
        window.gtag("consent", "update", {
          analytics_storage: "granted",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        });
        return;
      }

      loaded.current = true;
      window.gtag("consent", "default", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      window.gtag("consent", "update", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      window.gtag("js", new Date());
      window.dataLayer.push({
        "gtm.start": Date.now(),
        event: "gtm.js",
      });

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${CONTAINER_ID}`;
      document.head.appendChild(script);
    };

    loadAfterConsent();
    window.addEventListener("sis-cookie-consent-change", loadAfterConsent);
    return () => {
      window.removeEventListener("sis-cookie-consent-change", loadAfterConsent);
    };
  }, [pathname]);

  return null;
}
