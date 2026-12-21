"use client";

import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { getAdmissionSession } from "@/lib/admission-session";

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

  const message = `ADMISSIONS OPEN ${session} | NURSERY TO CLASS IX & XI | ENROL YOUR CHILD TODAY AT SATYAM INTERNATIONAL SCHOOL | FOR MORE DETAILS, PLEASE CONTACT THE SCHOOL OFFICE!`;

  return (
    <div
      aria-label={message}
      className="group overflow-hidden border-b border-[#f68a31]/50 bg-[#101d43] py-2.5 text-white"
      role="status"
    >
      <div className="admissions-ticker-track flex w-max items-center whitespace-nowrap motion-reduce:animate-none group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
        <span className="px-6 text-sm font-extrabold tracking-wide sm:text-base">
          <GraduationCap size={18} className="mr-2 inline-block align-text-bottom" aria-hidden="true" />
          <GraduationCap size={18} className="mr-2 inline-block align-text-bottom" aria-hidden="true" />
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
