"use client";

import { Turnstile } from "@marsidev/react-turnstile";
import { useEffect, useMemo, useState } from "react";

type Authority = {
  id: string;
  displayName: string;
  designation: string;
  department: string;
  topics: string[];
};
type Slot = { start: string; end: string };
type BookingHoliday = {
  title: string;
  startDate: string;
  endDate: string;
};
type Confirmation = {
  referenceCode: string;
  status: string;
  authority: { name: string; designation: string };
  slotStart: string;
  slotEnd: string;
};
const steps = ["Purpose", "Who to meet", "Date and time", "Your details"];
const purposes = [
  "Admission Enquiry",
  "Fee Structure & Payment",
  "Academic Performance",
  "Parent-Teacher Meeting",
  "Student Progress & Behaviour",
  "Examination & Results",
  "Transport Facilities",
  "School Facilities & Infrastructure",
  "Certificate & Documents",
  "General Enquiry",
  "Complaint or Feedback",
  "Other",
];
const inputClass =
  "mt-1 min-h-11 w-full rounded-xl border border-[#d7c9c1] bg-white px-3 py-2 text-base text-[#142456] outline-none focus-visible:ring-2 focus-visible:ring-[#e36005]";

export function AppointmentBooking() {
  const [step, setStep] = useState(0);
  const [authorities, setAuthorities] = useState<Authority[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [authoritiesLoaded, setAuthoritiesLoaded] = useState(false);
  const [authorityId, setAuthorityId] = useState("");
  const [purpose, setPurpose] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [calendarHoliday, setCalendarHoliday] = useState<BookingHoliday | null>(
    null,
  );
  const [slotStart, setSlotStart] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    relationship: "parent",
    studentName: "",
    classLevel: "",
    studentRegistrationNumber: "",
    preferredStaff: "",
    topic: "",
    purposeDetails: "",
    message: "",
    additionalInfo: "",
    flexible: false,
    mode: "in_person",
    privacyConsent: false,
  });
  const selectedAuthority = authorities.find((item) => item.id === authorityId);
  const departmentAuthorities = authorities.filter((item) => item.department === form.topic);
  const minDate = useMemo(
    () =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
    [],
  );

  useEffect(() => {
    void fetch("/api/bookings/authorities")
      .then(async (response) => {
        if (!response.ok) throw new Error("options");
        const data = (await response.json()) as { authorities: Authority[]; departments?: string[] };
        setAuthorities(data.authorities);
        setDepartments(data.departments ?? []);
        setAuthoritiesLoaded(true);
      })
      .catch(() => {
        setAuthoritiesLoaded(true);
        setError("Appointment options could not load. Please try again later.");
      });
  }, []);

  useEffect(() => {
    if (!authorityId || !date) {
      setSlots([]);
      setCalendarHoliday(null);
      setSlotStart("");
      return;
    }
    setSlots([]);
    setCalendarHoliday(null);
    setSlotStart("");
    const controller = new AbortController();
    void fetch(
      `/api/bookings/availability?authorityId=${encodeURIComponent(authorityId)}&date=${encodeURIComponent(date)}`,
      { signal: controller.signal },
    )
      .then(async (response) => {
        const data = (await response.json()) as {
          slots?: Slot[];
          holiday?: BookingHoliday | null;
          error?: string;
        };
        if (!response.ok)
          throw new Error(data.error || "Times could not load.");
        setSlots(data.slots ?? []);
        setCalendarHoliday(data.holiday ?? null);
        setSlotStart("");
      })
      .catch((reason: unknown) => {
        if (!(reason instanceof Error && reason.name === "AbortError"))
          setError(
            reason instanceof Error ? reason.message : "Times could not load.",
          );
      });
    return () => controller.abort();
  }, [authorityId, date]);

  function setField(name: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [name]: value }));
  }
  function validStep() {
    if (step === 0) return Boolean(purpose && (purpose !== "Other" || form.purposeDetails.trim().length >= 3));
    if (step === 1) return Boolean(form.topic && authorityId);
    if (step === 2) return Boolean(slotStart);
    return Boolean(
      form.fullName.trim() &&
      form.phone.trim() &&
      form.email.trim() &&
      form.topic.trim() &&
      form.privacyConsent &&
      turnstileToken,
    );
  }
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          authorityId,
          purpose,
          slotStart,
          turnstileToken,
          website: "",
        }),
      });
      const data = (await response.json()) as Confirmation & { error?: string };
      if (!response.ok)
        throw new Error(
          data.error || "Your appointment could not be requested.",
        );
      setConfirmation(data);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Your appointment could not be requested.",
      );
    } finally {
      setBusy(false);
    }
  }
  const labelClass = "block text-sm font-semibold text-[#142456]";

  if (confirmation)
    return (
      <section
        aria-live="polite"
        className="rounded-3xl border border-green-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <p className="text-sm font-bold uppercase tracking-wide text-green-700">
          Request received
        </p>
        <h2 className="mt-2 text-2xl font-bold">
          {confirmation.status === "confirmed"
            ? "Your appointment is confirmed"
            : "Your request is awaiting approval"}
        </h2>
        <p className="mt-3">
          Reference code: <strong>{confirmation.referenceCode}</strong>
        </p>
        <p className="mt-2">
          {confirmation.authority.name}, {confirmation.authority.designation} ·{" "}
          {new Date(confirmation.slotStart).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            dateStyle: "full",
            timeStyle: "short",
          })}{" "}
          IST
        </p>
        <p className="mt-3 text-sm leading-6">
          We have emailed you a secure link to view, cancel or reschedule this
          request.
        </p>
      </section>
    );

  return (
    <div className="rounded-3xl border border-[#f3d8ca] bg-white p-5 shadow-sm sm:p-8">
      <ol
        aria-label="Booking steps"
        className="mb-7 grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {steps.map((title, index) => (
          <li
            key={title}
            aria-current={step === index ? "step" : undefined}
            className={`rounded-xl px-3 py-2 text-center text-xs font-semibold sm:text-sm ${step === index ? "bg-[#252b4e] text-white" : "bg-[#fff4ed] text-[#6c5367]"}`}
          >
            <span className="mr-1">{index + 1}.</span>
            {title}
          </li>
        ))}
      </ol>
      <h2 className="text-2xl font-bold">
        {
          [
            "Purpose",
            "Who would you like to meet?",
            "Choose your preferred appointment",
            "Your contact information",
          ][step]
        }
      </h2>
      <div className="mt-5 space-y-4">
        {step === 0 && (
          <div className="space-y-4">
            <label className={labelClass}>
              What would you like to discuss?
              <select
                className={inputClass}
                value={purpose}
                onChange={(event) => {
                  setPurpose(event.target.value);
                  if (event.target.value !== "Other") setField("purposeDetails", "");
                }}
              >
                <option value="">Choose a purpose</option>
                {purposes.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            {purpose === "Other" && (
              <label className={labelClass}>
                Please describe the issue or topic
                <textarea
                  className={inputClass}
                  rows={4}
                  maxLength={500}
                  required
                  value={form.purposeDetails}
                  onChange={(event) => setField("purposeDetails", event.target.value)}
                  placeholder="Tell us briefly what you would like help with"
                />
              </label>
            )}
          </div>
        )}
        {step === 1 && (
          <>
            <label className={labelClass}>
              Which department or staff member would you like to meet?
              <select
                className={inputClass}
                value={form.topic}
                onChange={(event) => {
                  setField("topic", event.target.value);
                  setAuthorityId("");
                  setDate("");
                  setSlotStart("");
                }}
              >
                <option value="">Choose a department</option>
                {departments.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Do you have a preferred staff member? (Optional)
              <input
                className={inputClass}
                maxLength={120}
                value={form.preferredStaff}
                onChange={(event) =>
                  setField("preferredStaff", event.target.value)
                }
                placeholder="Enter a name, if you have one"
              />
            </label>
            <p className="text-sm font-semibold text-[#142456]">
              Choose the appointment host for available times
            </p>
            {!authoritiesLoaded ? (
              <p
                role="status"
                className="rounded-xl bg-[#fff7f2] p-4 text-sm text-slate-700"
              >
                Loading available appointment hosts…
              </p>
            ) : authorities.length === 0 ? (
              <p
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
              >
                No appointment hosts are currently available, so dates and times
                cannot be offered. Please contact the school office to request
                an appointment. The booking administrator can enable a host and
                configure their email and available hours in the bookings
                dashboard.
              </p>
            ) : form.topic && departmentAuthorities.length === 0 ? (
              <p role="status" className="rounded-xl bg-[#fff7f2] p-4 text-sm text-slate-700">
                No appointment host is currently available in this department. Please contact the school office.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {departmentAuthorities.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      setAuthorityId(item.id);
                    }}
                    aria-pressed={authorityId === item.id}
                    className={`rounded-2xl border p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#e36005] ${authorityId === item.id ? "border-[#e36005] bg-[#fff5ef]" : "border-[#eadbd3]"}`}
                  >
                    <strong className="block">{item.displayName}</strong>
                    {item.department.trim().toLowerCase() !== "class teacher" && (
                      <>
                        <span className="text-sm text-slate-600">
                          {item.designation}
                        </span>
                        <span className="mt-2 block text-sm">
                          {item.topics.join(" · ")}
                        </span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {step === 2 && (
          <>
            <label className={labelClass}>
              Which date would you prefer for your visit?
              <input
                type="date"
                min={minDate}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className={inputClass}
              />
            </label>
            {calendarHoliday && (
              <p
                role="status"
                className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
              >
                <strong>School holiday: {calendarHoliday.title}.</strong> This
                date is blocked for appointments. Please choose another date.
              </p>
            )}
            <fieldset>
              <legend className={labelClass}>
                What time would you prefer? (India Standard Time)
              </legend>
              {slots.length ? (
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {slots.map((slot) => (
                    <button
                      type="button"
                      key={slot.start}
                      aria-pressed={slotStart === slot.start}
                      onClick={() => setSlotStart(slot.start)}
                      className={`min-h-11 rounded-xl border px-3 focus-visible:ring-2 focus-visible:ring-[#e36005] ${slotStart === slot.start ? "border-[#e36005] bg-[#fff0e4] font-bold" : "border-[#d7c9c1]"}`}
                    >
                      {new Date(slot.start).toLocaleTimeString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-600">
                  Choose a date to see available times. If no times appear, try
                  another date.
                </p>
              )}
            </fieldset>
            <label className={labelClass}>
              Meeting type
              <select
                className={inputClass}
                value={form.mode}
                onChange={(e) => setField("mode", e.target.value)}
              >
                <option value="in_person">In person</option>
                <option value="online">Online meeting</option>
              </select>
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-[#e36005]"
                checked={form.flexible}
                onChange={(e) => setField("flexible", e.target.checked)}
              />
              Is your appointment flexible if your preferred slot is
              unavailable?
            </label>
          </>
        )}
        {step === 3 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Full name
                <input
                  autoComplete="name"
                  className={inputClass}
                  value={form.fullName}
                  onChange={(e) => setField("fullName", e.target.value)}
                  required
                />
              </label>
              <label className={labelClass}>
                Mobile Number
                <input
                  autoComplete="tel"
                  inputMode="tel"
                  className={inputClass}
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                  required
                />
              </label>
              <label className={labelClass}>
                Email
                <input
                  autoComplete="email"
                  type="email"
                  className={inputClass}
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                  required
                />
              </label>
              <label className={labelClass}>
                Are you a parent, student, guardian, or visitor?
                <select
                  className={inputClass}
                  value={form.relationship}
                  onChange={(e) => setField("relationship", e.target.value)}
                >
                  <option value="parent">Parent</option>
                  <option value="student">Student</option>
                  <option value="guardian">Guardian</option>
                  <option value="visitor">Visitor</option>
                </select>
              </label>
            </div>
            {["parent", "guardian", "student"].includes(form.relationship) && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Student&apos;s Name (if applicable)
                  <input
                    className={inputClass}
                    value={form.studentName}
                    onChange={(e) => setField("studentName", e.target.value)}
                  />
                </label>
                <label className={labelClass}>
                  Student&apos;s Class / Grade (if applicable)
                  <input
                    className={inputClass}
                    value={form.classLevel}
                    onChange={(e) => setField("classLevel", e.target.value)}
                  />
                </label>
              </div>
            )}
            {["parent", "guardian", "student"].includes(form.relationship) && (
              <label className={labelClass}>
                Student&apos;s Admission / Registration Number (Optional)
                <input
                  className={inputClass}
                  maxLength={60}
                  value={form.studentRegistrationNumber}
                  onChange={(e) =>
                    setField("studentRegistrationNumber", e.target.value)
                  }
                />
              </label>
            )}
            <label className={labelClass}>
              Briefly describe what you would like to discuss.
              <textarea
                className={inputClass}
                maxLength={1200}
                value={form.message}
                onChange={(e) => setField("message", e.target.value)}
                rows={3}
              />
            </label>
            <label className={labelClass}>
              Any additional information or special requests? (Optional)
              <textarea
                className={`${inputClass} min-h-24`}
                maxLength={1200}
                value={form.additionalInfo}
                onChange={(e) => setField("additionalInfo", e.target.value)}
              />
            </label>
            <section className="rounded-xl bg-[#fff7f2] p-4 text-sm">
              <h3 className="font-bold">Review appointment details</h3>
              <p className="mt-2">
                {purpose} · {form.topic} ·{" "}
                {form.mode === "online" ? "Online" : "In person"}
              </p>
              <p>
                {selectedAuthority?.displayName} · {date} ·{" "}
                {slotStart
                  ? new Date(slotStart).toLocaleTimeString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : ""}{" "}
                IST
              </p>
              <p className="mt-2">
                Submitting a request does not guarantee confirmation. All
                appointments are subject to availability and school approval.
              </p>
            </section>
            <label className="flex items-start gap-3 text-sm leading-5">
              <input
                type="checkbox"
                className="mt-1 size-4 accent-[#e36005]"
                checked={form.privacyConsent}
                onChange={(e) => setField("privacyConsent", e.target.checked)}
              />
              <span>
                I agree to the school&apos;s appointment policy and that the
                school may use these details to arrange this appointment as
                described in the{" "}
                <a
                  href="/privacy-policy"
                  className="font-semibold text-[#b94c00] underline"
                >
                  Privacy Policy
                </a>
                .
              </span>
            </label>
            <Turnstile
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
              onSuccess={setTurnstileToken}
              onExpire={() => setTurnstileToken("")}
              onError={() => {
                setTurnstileToken("");
                setError(
                  "The security check could not load. Refresh the page and try again.",
                );
              }}
            />
          </>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <button
          type="button"
          disabled={step === 0 || busy}
          onClick={() => setStep((current) => current - 1)}
          className="min-h-11 rounded-xl border border-[#d7c9c1] px-5 font-semibold focus-visible:ring-2 focus-visible:ring-[#e36005] disabled:opacity-50"
        >
          Back
        </button>
        {step < 3 ? (
          <button
            type="button"
            disabled={!validStep()}
            onClick={() => {
              setError("");
              setStep((current) => current + 1);
            }}
            className="min-h-11 rounded-xl bg-[#e36005] px-5 font-semibold text-white focus-visible:ring-2 focus-visible:ring-[#142456] disabled:opacity-50"
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            disabled={!validStep() || busy}
            onClick={() => void submit()}
            className="min-h-11 rounded-xl bg-[#e36005] px-5 font-semibold text-white focus-visible:ring-2 focus-visible:ring-[#142456] disabled:opacity-50"
          >
            {busy ? "Sending…" : "Submit appointment request"}
          </button>
        )}
      </div>
      <p className="mt-4 text-xs text-slate-600">
        {selectedAuthority
          ? `Meeting with ${selectedAuthority.displayName}. `
          : ""}
        Times are shown in IST.
      </p>
    </div>
  );
}
