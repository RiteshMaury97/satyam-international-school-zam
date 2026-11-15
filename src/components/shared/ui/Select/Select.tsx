"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { Children, isValidElement, useMemo, useState } from "react";
import type { ChangeEvent, ReactNode, SelectHTMLAttributes } from "react";

type Option = { value: string; label: ReactNode; disabled: boolean; key: string };
const EMPTY_VALUE = "__shared_select_empty_value__";

function readOptions(children: ReactNode): Option[] {
  const result: Option[] = [];
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>(child)) continue;
    if (child.type === "option") {
      const label = child.props.children;
      const rawValue = child.props.value ?? (typeof label === "string" ? label : "");
      result.push({
        value: String(rawValue) === "" ? EMPTY_VALUE : String(rawValue),
        label,
        disabled: Boolean(child.props.disabled),
        key: child.key ?? `${result.length}`,
      });
    } else if (child.type === "optgroup") {
      result.push({
        value: `__group_${result.length}`,
        label: <span className="font-semibold text-slate-500">{(child.props as { label?: string }).label}</span>,
        disabled: true,
        key: child.key ?? `group-${result.length}`,
      });
      result.push(...readOptions(child.props.children));
    }
  }
  return result;
}

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children" | "onChange" | "value" | "defaultValue"> & {
  children?: ReactNode;
  value?: string | number | readonly string[];
  defaultValue?: string | number | readonly string[];
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
};

/** Native-select-compatible facade over the Base UI Select composition. */
export function Select({
  children,
  value,
  defaultValue,
  onChange,
  className = "",
  name,
  id,
  disabled,
  required,
  multiple,
  form,
  size: _size,
  autoComplete,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  onBlur,
  onFocus,
  onKeyDown,
  onKeyUp,
  onPointerDown,
  onMouseDown,
  onClick,
  title,
  tabIndex,
  ...dataProps
}: SelectProps) {
  const options = useMemo(() => readOptions(children), [children]);
  const initial = defaultValue ?? (multiple ? [] : options[0]?.value === EMPTY_VALUE ? "" : options[0]?.value ?? "");
  const [internalValue, setInternalValue] = useState<string | string[]>(Array.isArray(initial) ? [...initial].map(String) : String(initial));
  const controlled = value !== undefined;
  const selected = controlled ? (Array.isArray(value) ? [...value].map(String) : String(value)) : internalValue;
  const toInternal = (raw: string) => raw === "" ? EMPTY_VALUE : raw;
  const toExternal = (raw: unknown) => raw === EMPTY_VALUE || raw == null ? "" : String(raw);
  const mapCurrent = (raw: string | string[]) => Array.isArray(raw) ? raw.map(toInternal) : toInternal(raw);
  const currentValue = mapCurrent(selected);
  const itemData = options.map(({ value: optionValue, label }) => ({ value: optionValue, label }));
  const placeholder = options.find((option) => option.value === EMPTY_VALUE)?.label;

  return (
    <SelectPrimitive.Root
      items={itemData}
      value={currentValue as never}
      name={name}
      form={form}
      required={required}
      disabled={disabled}
      multiple={multiple}
      autoComplete={autoComplete}
      itemToStringValue={(item) => item === EMPTY_VALUE ? "" : String(item ?? "")}
      onValueChange={(nextValue) => {
        const next = Array.isArray(nextValue) ? nextValue.map(toExternal) : toExternal(nextValue);
        if (!controlled) setInternalValue(next);
        if (onChange) {
          const selectedValues = Array.isArray(next) ? next : [next];
          const selectedOptions = selectedValues.map((selectedValue) => ({ value: selectedValue, selected: true }));
          const target = { value: Array.isArray(next) ? next[0] ?? "" : next, name: name ?? "", selectedOptions };
          onChange({ target, currentTarget: target } as unknown as ChangeEvent<HTMLSelectElement>);
        }
      }}
    >
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        onBlur={onBlur as never}
        onFocus={onFocus as never}
        onKeyDown={onKeyDown as never}
        onKeyUp={onKeyUp as never}
        onPointerDown={onPointerDown as never}
        onMouseDown={onMouseDown as never}
        onClick={onClick as never}
        title={title}
        tabIndex={tabIndex}
        className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-800 shadow-sm outline-none transition hover:border-slate-400 focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-600 aria-invalid:ring-2 aria-invalid:ring-red-200 ${className}`.trim()}
        {...(dataProps as Record<string, unknown>)}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon><ChevronDown className="size-4 shrink-0 text-slate-500" aria-hidden="true" /></SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner className="z-[100] outline-none" sideOffset={4} alignItemWithTrigger={false}>
          <SelectPrimitive.Popup className="max-h-[var(--available-height)] min-w-[var(--anchor-width)] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
            <SelectPrimitive.ScrollUpArrow className="flex justify-center py-1 text-slate-500"><ChevronUp className="size-4" /></SelectPrimitive.ScrollUpArrow>
            <SelectPrimitive.List className="max-h-[min(20rem,var(--available-height))] overflow-y-auto p-1">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.key}
                  value={option.value}
                  disabled={option.disabled}
                  className="relative flex min-h-9 cursor-default select-none items-center rounded-md py-1.5 pl-8 pr-3 text-sm text-slate-800 outline-none data-[highlighted]:bg-orange-50 data-[highlighted]:text-orange-950 data-[disabled]:pointer-events-none data-[disabled]:opacity-40"
                >
                  <SelectPrimitive.ItemIndicator className="absolute left-2 flex items-center justify-center"><Check className="size-4" /></SelectPrimitive.ItemIndicator>
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
            <SelectPrimitive.ScrollDownArrow className="flex justify-center py-1 text-slate-500"><ChevronDown className="size-4" /></SelectPrimitive.ScrollDownArrow>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

// Compound exports for new forms that use the documented Base UI composition.
export const SelectContent = SelectPrimitive.Popup;
export const SelectGroup = SelectPrimitive.Group;
export const SelectItem = SelectPrimitive.Item;
export const SelectLabel = SelectPrimitive.GroupLabel;
export const SelectSeparator = SelectPrimitive.Separator;
export const SelectTrigger = SelectPrimitive.Trigger;
export const SelectValue = SelectPrimitive.Value;
