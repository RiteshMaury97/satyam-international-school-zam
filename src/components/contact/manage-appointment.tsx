"use client";
import { useEffect, useState } from "react";

type Booking = {
  referenceCode: string;
  status: string;
  authorityId: string;
  authority: { name: string; designation: string };
  topic: string;
  mode: string;
  slotStart: string;
  slotEnd: string;
};
type Slot = { start: string; end: string };
export function ManageAppointment() {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [id, setId] = useState("");
  const [token, setToken] = useState("");
  const [newTime, setNewTime] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextId = params.get("id") ?? "";
    const nextToken = params.get("token") ?? "";
    setId(nextId);
    setToken(nextToken);
    if (!nextId || !nextToken) {
      setMessage("Open the complete secure link from your email.");
      return;
    }
    void fetch(
      `/api/bookings/manage?id=${encodeURIComponent(nextId)}&token=${encodeURIComponent(nextToken)}`,
    )
      .then(async (response) => {
        const data = (await response.json()) as Booking & { error?: string };
        if (!response.ok)
          throw new Error(data.error || "This link is invalid or expired.");
        setBooking(data);
      })
      .catch((error: unknown) =>
        setMessage(
          error instanceof Error
            ? error.message
            : "This link is invalid or expired.",
        ),
      );
  }, []);
  useEffect(() => {
    if (!booking?.authorityId || !date) return;
    const controller = new AbortController();
    void fetch(`/api/bookings/availability?authorityId=${encodeURIComponent(booking.authorityId)}&date=${encodeURIComponent(date)}`, { signal: controller.signal })
      .then(async (response) => {
        const data = (await response.json()) as { slots?: Slot[] };
        setSlots(response.ok ? data.slots ?? [] : []);
        setNewTime("");
      })
      .catch((error: unknown) => {
        if (!(error instanceof Error && error.name === "AbortError")) setMessage("Available times could not load.");
      });
    return () => controller.abort();
  }, [booking?.authorityId, date]);
  async function update(action: "cancel" | "reschedule") {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/bookings/manage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          token,
          action,
          ...(action === "reschedule"
            ? { slotStart: new Date(newTime).toISOString() }
            : {}),
        }),
      });
      const data = (await response.json()) as {
        status?: string;
        error?: string;
      };
      if (!response.ok)
        throw new Error(data.error || "The appointment could not be updated.");
      setMessage(
        `Appointment ${data.status}. A confirmation email has been sent.`,
      );
      if (booking && data.status)
        setBooking({ ...booking, status: data.status });
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The appointment could not be updated.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!booking)
    return (
      <p
        role="status"
        className="rounded-2xl border border-[#f3d8ca] bg-white p-5"
      >
        {message || "Checking your secure link…"}
      </p>
    );
  return (
    <section className="rounded-2xl border border-[#f3d8ca] bg-white p-5 shadow-sm sm:p-7">
      <p className="text-sm font-bold text-[#b94c00]">
        Reference {booking.referenceCode}
      </p>
      <h2 className="mt-2 text-xl font-bold">
        {booking.authority.name} · {booking.authority.designation}
      </h2>
      <p className="mt-2">
        {booking.topic} · {booking.mode.replace("_", " ")}
      </p>
      <p className="mt-2">
        {new Date(booking.slotStart).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          dateStyle: "full",
          timeStyle: "short",
        })}{" "}
        IST
      </p>
      <p className="mt-2">
        Status: <strong>{booking.status}</strong>
      </p>
      {["pending", "confirmed", "rescheduled"].includes(booking.status) && (
        <div className="mt-5 flex flex-col gap-3">
          <label className="text-sm font-semibold">
            Choose a new date
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3"
            />
          </label>
          <fieldset>
            <legend className="text-sm font-semibold">Available times (IST)</legend>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {slots.map((slot) => <button type="button" key={slot.start} aria-pressed={newTime === slot.start} onClick={() => setNewTime(slot.start)} className={`min-h-10 rounded-lg border px-2 text-sm ${newTime === slot.start ? "border-[#e36005] bg-orange-50 font-bold" : "border-slate-300"}`}>{new Date(slot.start).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" })}</button>)}
            </div>
            {date && slots.length === 0 && <p className="mt-2 text-sm text-slate-600">No times are available for that date.</p>}
          </fieldset>
          <button
            disabled={busy || !newTime}
            onClick={() => void update("reschedule")}
            className="min-h-11 rounded-xl border border-[#e36005] px-4 font-semibold text-[#b94c00] focus-visible:ring-2 focus-visible:ring-[#e36005] disabled:opacity-50"
          >
            Reschedule
          </button>
          <button
            disabled={busy}
            onClick={() => void update("cancel")}
            className="min-h-11 rounded-xl bg-[#252b4e] px-4 font-semibold text-white focus-visible:ring-2 focus-visible:ring-[#e36005] disabled:opacity-50"
          >
            Cancel appointment
          </button>
        </div>
      )}
      {message && (
        <p role="status" className="mt-4 rounded-xl bg-[#fff4ed] p-3 text-sm">
          {message}
        </p>
      )}
    </section>
  );
}
