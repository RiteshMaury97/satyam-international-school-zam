"use client";

import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { Radio } from "@base-ui/react/radio";
import { Circle } from "lucide-react";
import type { ComponentProps } from "react";

export function RadioGroup<Value = string>({
  className = "",
  ...props
}: ComponentProps<typeof RadioGroupPrimitive<Value>>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={`flex flex-col gap-2 ${className}`.trim()}
      {...props}
    />
  );
}

export function RadioGroupItem<Value = string>({
  className = "",
  ...props
}: ComponentProps<typeof Radio.Root<Value>>) {
  return (
    <Radio.Root
      data-slot="radio-group-item"
      className={`inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-400 bg-white text-orange-600 outline-none transition-colors hover:border-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 data-[checked]:border-orange-600 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 aria-invalid:border-red-600 aria-invalid:ring-2 aria-invalid:ring-red-200 ${className}`.trim()}
      {...props}
    >
      <Radio.Indicator className="flex items-center justify-center">
        <Circle
          className="size-2.5 fill-current stroke-current"
          aria-hidden="true"
        />
      </Radio.Indicator>
    </Radio.Root>
  );
}
