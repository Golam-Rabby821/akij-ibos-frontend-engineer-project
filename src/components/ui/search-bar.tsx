"use client";

import type {
  ChangeEventHandler,
  InputHTMLAttributes,
  KeyboardEventHandler,
} from "react";
import { SearchIcon } from "@/components/ui/figma-icon";
import { cn } from "@/lib/utils";

type SearchBarProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange"
> & {
  onChange?: ChangeEventHandler<HTMLInputElement>;
  onSearch?: () => void;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  wrapperClassName?: string;
};

export function SearchBar({
  className,
  wrapperClassName,
  placeholder = "Search by exam title",
  onChange,
  onSearch,
  onKeyDown,
  ...props
}: SearchBarProps) {
  return (
    <div
      className={cn(
        "h-12 rounded-[8px] bg-[linear-gradient(90.22deg,#A086F7_0.84%,#ECDBFF_15.72%,#BAA9F2_74.13%,#B199FF_100%)] p-px shadow-[2px_2px_6px_0_rgba(73,123,241,0.24)]",
        wrapperClassName,
      )}
    >
      <div className="flex h-full items-center justify-between rounded-[7px] bg-white px-3 py-2">
        <input
          type="text"
          placeholder={placeholder}
          onChange={onChange}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onSearch?.();
            }
            onKeyDown?.(event);
          }}
          className={cn(
            "h-full flex-1 bg-transparent text-[14px] leading-[150%] text-[#1f2940] outline-none placeholder:text-[#c1c7d7]",
            className,
          )}
          {...props}
        />
        <button
          type="button"
          onClick={onSearch}
          className="ml-3 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center text-[#7a54fb]"
        >
          <SearchIcon className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
