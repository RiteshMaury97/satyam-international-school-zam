"use client";

import type { KeyboardEventHandler, ReactNode } from "react";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
  icon?: ReactNode;
  visibleLabel?: boolean;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
};

export function SearchInput({
  value,
  onChange,
  label,
  placeholder,
  className = "",
  icon,
  visibleLabel = false,
  onKeyDown,
}: SearchInputProps) {
  return (
    <div className={className}>
      <label className="relative block">
        <span className={visibleLabel ? "mb-2 block text-sm font-semibold text-text-secondary" : "sr-only"}>{label}</span>
        {icon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          >
            {icon}
          </span>
        )}
        <input
          type="search"
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className={`w-full rounded-lg border border-border-default bg-white px-3 py-2 text-sm text-text-primary outline-none focus:border-brand-action focus:ring-2 focus:ring-brand-sky/40 ${icon ? "pl-10" : ""}`}
        />
      </label>
    </div>
  );
}
