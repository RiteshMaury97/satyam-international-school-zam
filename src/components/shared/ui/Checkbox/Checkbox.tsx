"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Check } from "lucide-react";
import { forwardRef, type ChangeEvent, type ComponentProps } from "react";

type CheckboxProps = Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "onChange"> & {
  /** Input-compatible callback retained for existing forms and controllers. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { className = "", onChange, onCheckedChange, inputRef, name, value, ...props },
  ref,
) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      name={name}
      value={value}
      inputRef={inputRef ?? ref}
      onCheckedChange={(checked, details) => {
        onCheckedChange?.(checked, details);
        onChange?.({ target: { checked, name, value: value ?? "on" }, currentTarget: { checked, name, value: value ?? "on" } } as ChangeEvent<HTMLInputElement>);
      }}
      className={`inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-slate-400 bg-white text-white outline-none transition-colors hover:border-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 data-[checked]:border-orange-600 data-[checked]:bg-orange-600 data-[indeterminate]:border-orange-600 data-[indeterminate]:bg-orange-600 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 aria-invalid:border-red-600 aria-invalid:ring-2 aria-invalid:ring-red-200 ${className}`.trim()}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
});
