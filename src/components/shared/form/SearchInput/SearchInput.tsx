"use client";

import type { KeyboardEventHandler, ReactNode } from "react";
import { controlClassName } from "../FormField";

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
          data-has-icon={icon ? "true" : undefined}
          aria-label={label}
          maxLength={100}
          value={value}
          onChange={(event) => onChange(event.target.value.slice(0, 100))}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className={`${controlClassName} ${icon ? "pl-10" : ""}`}
        />
      </label>
    </div>
  );
}
