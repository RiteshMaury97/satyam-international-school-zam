"use client";

import { Select } from "@/components/shared/ui/Select";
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
  return (
    <FieldLabel className={`block text-sm font-semibold ${className}`}>
      {label}
      <Select
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
        value={value}
        required={required}
        disabled={disabled || data.loading}
        multiple={multiple}
        aria-invalid={Boolean(error)}
        onChange={(event) =>
          onChange(
            multiple
              ? [...event.currentTarget.selectedOptions].map(
                  (option) => option.value,
                )
              : event.target.value,
          )
        }
      >
        {!multiple && includeAll && (
          <option value="all">
            {allLabel || `All ${label.toLocaleLowerCase()}`}
          </option>
        )}
        {!multiple && !includeAll && (
          <option value="">
            {placeholder || `Select ${label.toLocaleLowerCase()}`}
          </option>
        )}
        {data.items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
            {typeof item.code === "string" && item.code
              ? ` (${item.code})`
              : ""}
          </option>
        ))}
      </Select>
      {data.loading && (
        <span className="mt-1 block text-xs font-normal text-slate-500">
          Loading options…
        </span>
      )}
      {data.error && (
        <span
          role="alert"
          className="mt-1 block text-xs font-normal text-red-700"
        >
          {data.error}
        </span>
      )}
      {error && (
        <span
          role="alert"
          className="mt-1 block text-xs font-normal text-red-700"
        >
          {error}
        </span>
      )}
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
    </FieldLabel>
  );
}
