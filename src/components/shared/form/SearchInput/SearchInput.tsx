"use client";

import { useEffect, useState, type KeyboardEventHandler, type ReactNode, type RefObject } from "react";
import { SpotlightSearch } from "@/components/spectrumui/spotlight-search";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
  surfaceClassName?: string;
  inputClassName?: string;
  iconContainerClassName?: string;
  placeholderClassName?: string;
  icon?: ReactNode;
  visibleLabel?: boolean;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  onSubmit?: (value: string) => void;
  debounceMs?: number;
  inputRef?: RefObject<HTMLInputElement | null>;
  name?: string;
  id?: string;
  maxLength?: number;
};

export function SearchInput({
  value,
  onChange,
  label,
  placeholder,
  className = "",
  surfaceClassName,
  inputClassName,
  iconContainerClassName,
  placeholderClassName,
  visibleLabel = false,
  onKeyDown,
  onSubmit,
  debounceMs = 300,
  inputRef,
  name,
  id,
  maxLength = 100,
  icon,
}: SearchInputProps) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (debounceMs <= 0) return;
    if (draft === value) return;
    const timeout = window.setTimeout(() => onChange(draft), Math.max(0, debounceMs));
    return () => window.clearTimeout(timeout);
  }, [debounceMs, draft, onChange, value]);

  return (
    <div className={className}>
      {visibleLabel && <span className="mb-2 block text-sm font-semibold text-text-secondary">{label}</span>}
      <SpotlightSearch
        ariaLabel={label}
        inputId={id}
        inputName={name}
        surfaceClassName={surfaceClassName}
        inputRef={inputRef}
        inputClassName={inputClassName}
        iconContainerClassName={iconContainerClassName}
        placeholderClassName={placeholderClassName}
        icon={icon}
        maxLength={maxLength}
        value={draft}
        onChange={(next) => {
          const nextValue = next.slice(0, maxLength);
          setDraft(nextValue);
          if (debounceMs <= 0) onChange(nextValue);
        }}
        onSubmit={onSubmit}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
      />
    </div>
  );
}
