"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {  ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectOption = {
  label: string;
  value: string;
};

type SelectProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  contentClassName?: string;
  triggerContentClassName?: string;
  disabled?: boolean;
  name?: string;
  indicatorDirection?: "down" | "up";
};

export function Select({
  value,
  defaultValue,
  onValueChange,
  options,
  placeholder,
  className,
  contentClassName,
  triggerContentClassName,
  disabled = false,
  name,
  indicatorDirection = "down",
}: SelectProps) {
  const generatedId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const isControlled = value !== undefined;
  const selectedValue = isControlled ? value : internalValue;

  const selectedOption = useMemo(
    () => options.find((option) => option.value === selectedValue),
    [options, selectedValue],
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (nextValue: string) => {
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
    setOpen(false);
  };

  const IndicatorIcon = indicatorDirection === "up" ? ChevronUp : ChevronDown;

  return (
    <div ref={rootRef} className="relative">
      {name ? <input type="hidden" name={name} value={selectedValue} /> : null}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${generatedId}-listbox`}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex w-full cursor-pointer items-center rounded-[10px] border border-[var(--border-input)] bg-white px-4 text-left text-sm text-[#1f2940] outline-none transition-colors disabled:cursor-not-allowed disabled:border-[var(--border-disabled)] disabled:bg-[#f8fafc] disabled:text-[#94a3b8]",
          open ? "border-[#6a44f8]" : "",
          className,
        )}
      >
        <div
          className={cn(
            "flex w-full items-center justify-between",
            triggerContentClassName,
          )}
        >
          <span className={cn(selectedOption ? "text-[#1f2940]" : "text-[#9aa8bf]")}>
            {selectedOption?.label ?? placeholder ?? "Select"}
          </span>
          <IndicatorIcon
            className={cn(
              "h-4 w-4 shrink-0 text-[#67748e] transition-transform",
              open && "rotate-180",
            )}
          />
        </div>
      </button>

      {open ? (
        <div
          id={`${generatedId}-listbox`}
          role="listbox"
          className={cn(
            "absolute left-0 top-[calc(100%+6px)] z-30 w-full overflow-hidden rounded-[12px] border border-[#dfe4ee] bg-white p-1 shadow-[0_18px_42px_-28px_rgba(31,41,64,0.35)]",
            contentClassName,
          )}
        >
          {options.map((option) => {
            const isSelected = option.value === selectedValue;

            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(option.value)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 text-sm text-[#435168] transition hover:bg-[#f7f8fc]",
                  isSelected && "bg-[#f6f1ff] text-[#6c46f8]",
                )}
              >
                <span>{option.label}</span>
                
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
