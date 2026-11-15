"use client";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import type { ReactNode } from "react";
import { controlClassName } from "../FormField";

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
    <FieldLabel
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
        <Select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${controlClassName} ${icon ? "pl-9" : ""}`}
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
        </Select>
      </span>
    </FieldLabel>
  );
}
