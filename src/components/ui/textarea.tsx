import { forwardRef } from "react";
import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  resize?: "none" | "vertical";
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, resize = "vertical", ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "min-h-28 w-full rounded-[10px] border border-[var(--border-input)] bg-white px-3 py-2.5 text-sm text-[#1f2940] outline-none transition-colors placeholder:text-[#9aa8bf] focus:border-[#6a44f8] disabled:cursor-not-allowed disabled:border-[var(--border-disabled)] disabled:bg-[#f8fafc] disabled:text-[#94a3b8]",
        resize === "none" ? "resize-none" : "resize-y",
        className,
      )}
      {...props}
    />
  ),
);

Textarea.displayName = "Textarea";
