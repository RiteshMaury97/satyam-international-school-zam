"use client";

import { FieldLabel } from "@/components/shared/form/Field";
import { useEffect, useState, type KeyboardEventHandler, type ReactNode, type RefObject } from "react";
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
  debounceMs?: number;
  inputRef?: RefObject<HTMLInputElement | null>;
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
  debounceMs = 300,
  inputRef,
}: SearchInputProps) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (draft === value) return;
    const timeout = window.setTimeout(() => onChange(draft), Math.max(0, debounceMs));
    return () => window.clearTimeout(timeout);
  }, [debounceMs, draft, onChange, value]);
  return (
    <div className={className}>
      <FieldLabel className="relative block">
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
          ref={inputRef}
          type="search"
          data-has-icon={icon ? "true" : undefined}
          aria-label={label}
          maxLength={100}
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, 100))}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className={`${controlClassName} ${icon ? "pl-10" : ""}`}
        />
      </FieldLabel>
    </div>
  );
}
