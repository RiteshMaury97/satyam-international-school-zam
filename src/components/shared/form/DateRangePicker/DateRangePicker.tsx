"use client";

import { FieldLabel } from "@/components/shared/form/Field";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import { FilterSelect } from "../FilterSelect/FilterSelect";

export type DateRangeValue = {
  range: "7d" | "30d" | "90d" | "custom";
  from: string;
  to: string;
};

export function DateRangePicker({
  value,
  onChange,
  className = "",
}: {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-end gap-3 ${className}`}>
      <FilterSelect
        label="Date range"
        value={value.range}
        options={[
          { value: "7d", label: "Last 7 days" },
          { value: "30d", label: "Last 30 days" },
          { value: "90d", label: "Last 90 days" },
          { value: "custom", label: "Custom range" },
        ]}
        onChange={(range) =>
          onChange({ ...value, range: range as DateRangeValue["range"] })
        }
      />
      {value.range === "custom" && (
        <>
          <FieldLabel className="text-sm font-medium text-slate-700">
            From
            <DatePicker
              aria-label="From date"
              type="date"
              value={value.from}
              onChange={(event) =>
                onChange({ ...value, from: event.target.value })
              }
              className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2"
             />
          </FieldLabel>
          <FieldLabel className="text-sm font-medium text-slate-700">
            To
            <DatePicker
              aria-label="To date"
              type="date"
              value={value.to}
              onChange={(event) =>
                onChange({ ...value, to: event.target.value })
              }
              className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2"
             />
          </FieldLabel>
        </>
      )}
    </div>
  );
}
