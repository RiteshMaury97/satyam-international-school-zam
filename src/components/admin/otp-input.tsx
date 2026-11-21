"use client";

import { Input } from "@/components/ui/input";
import { useRef } from "react";
export function OtpInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  function update(index: number, raw: string) {
    const digits = raw.replace(/\D/g, "");
    if (digits.length > 1) {
      const next = (value.slice(0, index) + digits).slice(0, 6);
      onChange(next);
      refs.current[Math.min(index + digits.length, 5)]?.focus();
      return;
    }
    const next = value.split("");
    next[index] = digits;
    onChange(next.join("").slice(0, 6));
    if (digits && index < 5) refs.current[index + 1]?.focus();
  }
  return (
    <div
      role="group"
      aria-label="Six-digit email verification code"
      className="flex gap-1.5 sm:gap-4"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <Input
          key={index}
          id={index === 0 ? "admin-otp" : undefined}
          ref={(node) => {
            refs.current[index] = node;
          }}
          aria-label={`Verification digit ${index + 1}`}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          pattern="[0-9]"
          maxLength={1}
          value={value[index] ?? ""}
          onChange={(event) => update(index, event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !value[index] && index > 0)
              refs.current[index - 1]?.focus();
            if (event.key === "ArrowLeft" && index > 0)
              refs.current[index - 1]?.focus();
            if (event.key === "ArrowRight" && index < 5)
              refs.current[index + 1]?.focus();
          }}
          onPaste={(event) => {
            event.preventDefault();
            update(index, event.clipboardData.getData("text"));
          }}
          className="size-11 rounded-xl border border-blue-200 bg-white/80 text-center text-lg font-bold tracking-normal focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 sm:size-[76px] sm:rounded-[1.4rem] sm:text-2xl"
        />
      ))}
    </div>
  );
}
