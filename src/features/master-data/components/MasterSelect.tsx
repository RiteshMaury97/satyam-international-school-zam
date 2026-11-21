"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { useId } from "react";
import { Select } from "@/components/shared/ui/Select";
import {
  MultipleSelector,
  type Option,
} from "@/components/shared/ui/MultipleSelector";
import { FieldLabel } from "@/components/shared/form/Field";
import type { MasterType } from "@/lib/services/masterDataService";
import {
  useMasterData,
  refreshMasterData,
} from "@/features/master-data/hooks/useMasterData";
import { Button } from "@/components/shared/ui/Button";

export function MasterSelect({
  type,
  value,
  onChange,
  label,
  placeholder,
  required = false,
  disabled = false,
  multiple = false,
  includeAll = false,
  allLabel,
  error,
  adminOnly = false,
  onAddNew,
  className = "",
  source = "admin",
}: {
  type: MasterType;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  label: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  multiple?: boolean;
  includeAll?: boolean;
  allLabel?: string;
  error?: string;
  adminOnly?: boolean;
  onAddNew?: () => void | Promise<void>;
  className?: string;
  source?: "admin" | "public";
}) {
  const data = useMasterData(type, true, source);
  const id = useId();
  const options: Option[] = data.items.map((item) => ({
    value: item.id,
    label: `${item.name}${typeof item.code === "string" && item.code ? ` (${item.code})` : ""}`,
  }));

  return (
    <div className={`block text-sm font-semibold ${className}`}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {multiple ? (
        <MultipleSelector
          value={options.filter((option) =>
            (Array.isArray(value) ? value : value ? [value] : []).includes(
              option.value,
            ),
          )}
          defaultOptions={options}
          disabled={disabled || data.loading}
          onChange={(selected) =>
            onChange(selected.map((option) => option.value))
          }
          placeholder={placeholder || `Select ${label.toLocaleLowerCase()}`}
          className="mt-1 bg-white"
          inputProps={{
            id,
            "aria-label": label,
            "aria-required": required || undefined,
            "aria-invalid": Boolean(error),
          }}
          emptyIndicator={
            <p className="py-2 text-center text-sm text-text-muted">
              No matching options.
            </p>
          }
        />
      ) : (
        <Select
          id={id}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
          value={value}
          required={required}
          disabled={disabled || data.loading}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        >
          {!includeAll && (
            <option value="">
              {placeholder || `Select ${label.toLocaleLowerCase()}`}
            </option>
          )}
          {includeAll && (
            <option value="all">
              {allLabel || `All ${label.toLocaleLowerCase()}`}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      )}
      {data.loading && (
        <span className="mt-1 block text-xs font-normal text-slate-500">
          Loading options…
        </span>
      )}
      <ToastOnMessage message={data.error} variant="error" />
      <ToastOnMessage message={error} variant="error" />
      {adminOnly && onAddNew && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-1 px-0"
          onClick={async () => {
            await onAddNew();
            await refreshMasterData(type, source);
          }}
        >
          + Add new
        </Button>
      )}
    </div>
  );
}
