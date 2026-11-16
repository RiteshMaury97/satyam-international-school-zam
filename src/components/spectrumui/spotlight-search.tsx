"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";

export interface SpotlightSearchProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  placeholderClassName?: string;
  className?: string;
  surfaceClassName?: string;
  inputClassName?: string;
  iconContainerClassName?: string;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  inputRef?: React.Ref<HTMLInputElement>;
  inputId?: string;
  inputName?: string;
  ariaLabel?: string;
  maxLength?: number;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
}

export function SpotlightSearch({
  value,
  defaultValue = "",
  onChange,
  onSubmit,
  placeholder = "Search",
  placeholderClassName,
  className,
  surfaceClassName,
  inputClassName,
  iconContainerClassName,
  icon,
  trailing,
  inputRef,
  inputId,
  inputName,
  ariaLabel,
  maxLength,
  onKeyDown,
}: SpotlightSearchProps) {
  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const layoutId = React.useId();
  const current = value ?? innerValue;

  const update = (next: string) => {
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  return (
    <div className={cn("relative w-full", className)}>
      <label
        className={cn(
          "flex h-12 w-full items-center justify-start gap-2 overflow-hidden rounded-[30px] border border-orange-300 bg-neutral-100 px-4 text-black shadow-lg transition-shadow focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-200",
          surfaceClassName,
        )}
      >
        <motion.div
          layoutId={`spotlight-search-icon-${layoutId}`}
          className={cn("flex shrink-0 items-center justify-center", iconContainerClassName)}
        >
          {icon ?? <Search className="size-5" aria-hidden="true" />}
        </motion.div>
        <div className="relative z-[3] flex min-w-0 flex-1 items-center text-base">
          {!current && placeholder && (
            <motion.div
              layout
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute z-10 flex items-center text-gray-500",
                placeholderClassName,
              )}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  layoutId={`spotlight-placeholder-${layoutId}-${placeholder}`}
                  key={placeholder}
                  initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="m-0"
                >
                  {placeholder}
                </motion.p>
              </AnimatePresence>
            </motion.div>
          )}
          <motion.input
            ref={(node) => {
              searchRef.current = node;
              if (typeof inputRef === "function") inputRef(node);
              else if (inputRef) inputRef.current = node;
            }}
            id={inputId}
            name={inputName}
            aria-label={ariaLabel ?? placeholder}
            layout="position"
            type="search"
            value={current}
            maxLength={maxLength}
            placeholder=""
            onChange={(event) => update(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSubmit?.(current);
              if (event.key === "Escape") update("");
              onKeyDown?.(event);
            }}
            className={cn(
              "w-full min-w-0 bg-transparent text-inherit outline-none ring-0 [&::-webkit-search-cancel-button]:hidden",
              inputClassName,
            )}
          />
        </div>
        {!current && trailing}
      </label>
      {current && (
        <button
          type="button"
          aria-label="Clear search"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            update("");
            searchRef.current?.focus();
          }}
          className="absolute right-3 top-1/2 z-20 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-current/50 transition-colors hover:bg-black/5 hover:text-current"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
