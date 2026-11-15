"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, InputHTMLAttributes } from "react";

type DatePickerProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange"
> & {
  type?: "date";
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

const toIso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const fromIso = (value?: string) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : undefined;
};

/** A popover calendar date picker that keeps the familiar ISO date input API. */
export function DatePicker({
  value,
  defaultValue,
  onChange,
  name,
  id,
  min,
  max,
  disabled,
  required,
  type: _type,
  className = "",
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "aria-required": ariaRequired,
  ...inputProps
}: DatePickerProps) {
  const initial = String(value ?? defaultValue ?? "");
  const [internalValue, setInternalValue] = useState(initial);
  const selectedValue = value === undefined ? internalValue : String(value);
  const selectedDate = fromIso(selectedValue);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => {
    const date = selectedDate ?? new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const root = useRef<HTMLDivElement>(null);
  const minDate = fromIso(min === undefined ? undefined : String(min));
  const maxDate = fromIso(max === undefined ? undefined : String(max));

  useEffect(() => {
    if (value !== undefined) setInternalValue(String(value));
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const days = useMemo(() => {
    const firstWeekday = new Date(
      month.getFullYear(),
      month.getMonth(),
      1,
    ).getDay();
    const daysInMonth = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0,
    ).getDate();
    return [
      ...Array(firstWeekday).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
  }, [month]);
  const monthTitle = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(month);

  const selectDate = (day: number) => {
    const next = toIso(new Date(month.getFullYear(), month.getMonth(), day));
    setInternalValue(next);
    if (onChange)
      onChange({
        target: { value: next },
        currentTarget: { value: next },
      } as ChangeEvent<HTMLInputElement>);
    setOpen(false);
  };

  return (
    <div ref={root} className="relative inline-block w-full">
      <input
        type="hidden"
        name={name}
        value={selectedValue}
        disabled={disabled}
      />
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={
          ariaLabel ??
          (selectedDate
            ? `Selected date ${selectedDate.toLocaleDateString()}`
            : "Choose date")
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-required={required || ariaRequired || undefined}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        onClick={() => {
          if (selectedDate)
            setMonth(
              new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
            );
          setOpen((shown) => !shown);
        }}
        className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm font-normal text-slate-800 shadow-sm outline-none transition hover:border-slate-400 focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      >
        <span className={selectedDate ? "" : "text-slate-500"}>
          {selectedDate
            ? selectedDate.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : (inputProps.placeholder ?? "Pick a date")}
        </span>
        <CalendarDays
          aria-hidden="true"
          className="size-4 shrink-0 text-slate-500"
        />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Choose a date"
          className="absolute left-0 top-full z-50 mt-2 w-[min(19rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() =>
                setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))
              }
              className="grid size-8 place-items-center rounded-md hover:bg-slate-100"
            >
              <ChevronLeft className="size-4" />
            </button>
            <strong aria-live="polite" className="text-sm text-slate-800">
              {monthTitle}
            </strong>
            <button
              type="button"
              aria-label="Next month"
              onClick={() =>
                setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
              }
              className="grid size-8 place-items-center rounded-md hover:bg-slate-100"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center text-xs font-medium text-slate-500">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <span key={day} className="py-2">
                {day}
              </span>
            ))}
            {days.map((day, index) => {
              if (day === null) return <span key={`blank-${index}`} />;
              const date = new Date(month.getFullYear(), month.getMonth(), day);
              const iso = toIso(date);
              const outsideBounds =
                (minDate && date < minDate) || (maxDate && date > maxDate);
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={Boolean(outsideBounds)}
                  aria-pressed={iso === selectedValue}
                  onClick={() => selectDate(day)}
                  className={`mx-auto grid size-9 place-items-center rounded-md text-sm hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-30 ${iso === selectedValue ? "bg-orange-600 font-semibold text-white hover:bg-orange-700" : "text-slate-800"}`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
