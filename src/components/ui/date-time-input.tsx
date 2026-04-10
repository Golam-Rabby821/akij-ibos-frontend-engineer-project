"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ClockIcon } from "@/components/ui/figma-icon";
import { cn } from "@/lib/utils";

type DateTimeInputProps = {
  value?: string;
  onValueChange?: (value: string) => void;
  onBlur?: () => void;
  name?: string;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
};

const weekdayLabels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function parseDateTimeValue(value?: string) {
  if (!value) {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
    };
  }

  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) {
    return parseDateTimeValue(undefined);
  }

  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  if ([year, month, day, hour, minute].some(Number.isNaN)) {
    return parseDateTimeValue(undefined);
  }

  return {
    year,
    month: month - 1,
    day,
    hour,
    minute,
  };
}

function formatDisplayValue(value?: string) {
  if (!value) {
    return "";
  }

  const parts = parseDateTimeValue(value);
  const hour12 = parts.hour % 12 === 0 ? 12 : parts.hour % 12;
  const period = parts.hour >= 12 ? "PM" : "AM";

  return `${pad(parts.month + 1)}/${pad(parts.day)}/${parts.year} ${pad(hour12)}:${pad(parts.minute)} ${period}`;
}

function toInputValue(parts: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}) {
  return `${parts.year}-${pad(parts.month + 1)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}`;
}

function buildCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const previousMonthDays = new Date(year, month, 0).getDate();
  const cells: Array<{ day: number; inMonth: boolean; key: string }> = [];

  for (let index = firstDay - 1; index >= 0; index -= 1) {
    const day = previousMonthDays - index;
    cells.push({ day, inMonth: false, key: `prev-${day}` });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, inMonth: true, key: `current-${day}` });
  }

  while (cells.length < 42) {
    const day = cells.length - (firstDay + daysInMonth) + 1;
    cells.push({ day, inMonth: false, key: `next-${day}` });
  }

  return cells;
}

export function DateTimeInput({
  value,
  onValueChange,
  onBlur,
  name,
  disabled = false,
  className,
  placeholder = "Select date and time",
}: DateTimeInputProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = useMemo(() => parseDateTimeValue(value), [value]);
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState<"down" | "up">("down");
  const [horizontalAlign, setHorizontalAlign] = useState<"left" | "right">("left");
  const [viewMonth, setViewMonth] = useState(() => new Date(selected.year, selected.month, 1));

  const openPicker = () => {
    if (disabled) {
      return;
    }

    if (!open && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      const estimatedPopoverHeight = 368;
      const estimatedPopoverWidth = 412;
      const gap = 12;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const spaceRight = window.innerWidth - rect.left;
      const overflowRight = rect.left + estimatedPopoverWidth > window.innerWidth - 16;

      setDirection(
        spaceBelow < estimatedPopoverHeight + gap && spaceAbove > spaceBelow ? "up" : "down",
      );
      setHorizontalAlign(
        overflowRight && spaceRight < estimatedPopoverWidth ? "right" : "left",
      );
    }

    setViewMonth(new Date(selected.year, selected.month, 1));
    setOpen((current) => !current);
  };

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        onBlur?.();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        onBlur?.();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onBlur]);

  const applyValue = (updates: Partial<typeof selected>) => {
    const next = { ...selected, ...updates };
    onValueChange?.(toInputValue(next));
  };

  const displayValue = formatDisplayValue(value);
  const calendarDays = buildCalendarDays(viewMonth.getFullYear(), viewMonth.getMonth());
  const minuteOptions = Array.from({ length: 60 }, (_, index) => index);
  const hourOptions = Array.from({ length: 12 }, (_, index) => index + 1);
  const period = selected.hour >= 12 ? "PM" : "AM";

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {name ? <input type="hidden" name={name} value={value ?? ""} /> : null}

      <button
        type="button"
        onClick={openPicker}
        disabled={disabled}
        className={cn(
          "flex h-[36px] w-full cursor-pointer items-center rounded-[9px] border border-[#dfe4ee] bg-white px-3 pr-10 text-left text-[14px] text-[#1f2940] outline-none transition-colors disabled:cursor-not-allowed disabled:border-[var(--border-disabled)] disabled:bg-[#f8fafc] disabled:text-[#94a3b8]",
          open && "border-[#6a44f8]",
        )}
      >
        <span className={displayValue ? "text-[#1f2940]" : "text-[#9aa8bf]"}>
          {displayValue || placeholder}
        </span>
      </button>

      <button
        type="button"
        onClick={openPicker}
        disabled={disabled}
        className="absolute right-3 top-1/2 flex h-4 w-4 -translate-y-1/2 cursor-pointer items-center justify-center disabled:cursor-not-allowed"
        tabIndex={-1}
        aria-hidden="true"
      >
        <ClockIcon size={16} className="h-4 w-4" />
      </button>

      {open ? (
        <div
          className={cn(
            "absolute z-30 w-[412px] max-w-[calc(100vw-32px)] rounded-[16px] border border-[#dfe4ee] bg-white p-4 shadow-[0_18px_42px_-28px_rgba(31,41,64,0.35)]",
            direction === "down" ? "top-[calc(100%+8px)]" : "bottom-[calc(100%+8px)]",
            horizontalAlign === "left" ? "left-0" : "right-0",
          )}
        >
          <div className="grid grid-cols-[1fr_156px] gap-4">
            <div className="pr-1">
              <div className="mb-2.5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setViewMonth(
                      new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1),
                    )
                  }
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] text-[#67748e] hover:bg-[#f5f7fb]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <p className="text-[14px] font-semibold text-[#33425b]">
                  {monthFormatter.format(viewMonth)}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setViewMonth(
                      new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1),
                    )
                  }
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] text-[#67748e] hover:bg-[#f5f7fb]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-[12px] bg-[#ffffff] px-1 py-1">
                <div className="grid grid-cols-7 gap-y-2 text-center">
                {weekdayLabels.map((label) => (
                  <span key={label} className="text-[12px] font-medium text-[#67748e]">
                    {label}
                  </span>
                ))}
                {calendarDays.map((cell) => {
                  const isSelected =
                    cell.inMonth &&
                    cell.day === selected.day &&
                    viewMonth.getMonth() === selected.month &&
                    viewMonth.getFullYear() === selected.year;

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      onClick={() => {
                        const baseYear = viewMonth.getFullYear();
                        const baseMonth = viewMonth.getMonth();

                        if (cell.inMonth) {
                          applyValue({ year: baseYear, month: baseMonth, day: cell.day });
                          return;
                        }

                        const direction = cell.key.startsWith("prev") ? -1 : 1;
                        const nextDate = new Date(baseYear, baseMonth + direction, cell.day);
                        setViewMonth(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
                        applyValue({
                          year: nextDate.getFullYear(),
                          month: nextDate.getMonth(),
                          day: nextDate.getDate(),
                        });
                      }}
                      className={cn(
                        "mx-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[13px] text-[#33425b] hover:bg-[#f5f7fb]",
                        !cell.inMonth && "text-[#b0b7c8]",
                        isSelected &&
                          "!bg-[#6a44f8] !text-white hover:!bg-[#6a44f8] hover:!text-white",
                      )}
                    >
                      {cell.day}
                    </button>
                  );
                })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 border-l border-[#eef1f5] pl-4">
              <ScrollList
                values={hourOptions.map(String)}
                selectedValue={String(selected.hour % 12 === 0 ? 12 : selected.hour % 12)}
                onSelect={(nextHour) => {
                  const numericHour = Number(nextHour) % 12;
                  applyValue({ hour: period === "PM" ? numericHour + 12 : numericHour });
                }}
              />
              <ScrollList
                values={minuteOptions.map((option) => pad(option))}
                selectedValue={pad(selected.minute)}
                onSelect={(nextMinute) => applyValue({ minute: Number(nextMinute) })}
              />
              <ScrollList
                values={["AM", "PM"]}
                selectedValue={period}
                onSelect={(nextPeriod) => {
                  const currentHour12 = selected.hour % 12;
                  applyValue({
                    hour: nextPeriod === "PM" ? currentHour12 + 12 : currentHour12,
                  });
                }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ScrollList({
  values,
  selectedValue,
  onSelect,
}: {
  values: string[];
  selectedValue: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="thin-scrollbar max-h-[228px] space-y-2 overflow-y-auto pr-1">
      {values.map((item) => {
        const active = item === selectedValue;

        return (
          <button
            key={item}
            type="button"
            onClick={() => onSelect(item)}
            className={cn(
              "flex h-8 w-full cursor-pointer items-center justify-center rounded-[8px] px-2 text-[13px] font-medium text-[#33425b] hover:bg-[#f5f7fb]",
              active &&
                "!bg-[#6a44f8] !text-white hover:!bg-[#6a44f8] hover:!text-white",
            )}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
