"use client";

import type { ReactNode } from "react";

type FilterOption = { value: string; label: string } | string;
type FilterSelectProps = {
  label: string;
  value: string;
  options: readonly FilterOption[];
  onChange: (value: string) => void;
  className?: string;
  icon?: ReactNode;
  srOnly?: boolean;
  allLabel?: string;
};

export function FilterSelect({
  label,
  value,
  options,
  onChange,
  className = "",
  icon,
  srOnly = false,
  allLabel,
}: FilterSelectProps) {
  return (
    <label
      className={`block text-sm font-medium text-text-secondary ${className}`}
    >
      <span className={srOnly ? "sr-only" : ""}>{label}</span>
      <span className="relative mt-1 block">
        {icon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          >
            {icon}
          </span>
        )}
        <select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`w-full rounded-lg border border-border-default bg-white px-3 py-2 text-sm text-text-primary outline-none focus:border-brand-action focus:ring-2 focus:ring-brand-sky/40 ${icon ? "pl-9" : ""}`}
        >
          <option value="all">{allLabel ?? `All ${label.toLowerCase()}`}</option>
          {options.map((item) => {
            const option =
              typeof item === "string" ? { value: item, label: item } : item;
            return (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            );
          })}
        </select>
      </span>
    </label>
  );
}
