import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-[10px] border border-[var(--border-input)] bg-white px-4 text-[#1f2940] outline-none transition-colors placeholder:text-[#9aa8bf] focus:border-[#6a44f8] disabled:cursor-not-allowed disabled:border-[var(--border-disabled)] disabled:bg-[#f8fafc] disabled:text-[#94a3b8]",
        className,
      )}
      {...props}
    />
  ),
);

Input.displayName = "Input";
