"use client";

import { useEffect, useState } from "react";

function getAdmissionSession() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "numeric",
  }).formatToParts(new Date());
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const startYear = month >= 11 ? year + 1 : year;
  return `${startYear}–${String(startYear + 1).slice(-2)}`;
}

export function AdmissionsTicker() {
  const [session, setSession] = useState(getAdmissionSession);

  useEffect(() => {
    const refreshSession = () => setSession(getAdmissionSession());
    const interval = window.setInterval(refreshSession, 60_000);
    window.addEventListener("focus", refreshSession);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshSession);
    };
  }, []);

  const message = `🎓 ADMISSIONS OPEN ${session} | NURSERY TO CLASS IX & XI | ENROL YOUR CHILD TODAY AT SATYAM INTERNATIONAL SCHOOL | FOR MORE DETAILS, PLEASE CONTACT THE SCHOOL OFFICE!`;

  return (
    <div
      aria-label={message}
      className="group overflow-hidden border-b border-[#f68a31]/50 bg-[#101d43] py-2.5 text-white"
      role="status"
    >
      <div className="admissions-ticker-track flex w-max items-center whitespace-nowrap motion-reduce:animate-none group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
        <span className="px-6 text-sm font-extrabold tracking-wide sm:text-base">
          {message}
        </span>
        <span
          aria-hidden="true"
          className="px-6 text-sm font-extrabold tracking-wide sm:text-base"
        >
          {message}
        </span>
      </div>
    </div>
  );
}
